import express from 'express';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { INITIAL_CAFES, INITIAL_CATEGORIES, INITIAL_SECTIONS } from './seedData.js';
import {
  syncOrderToSheet,
  logAdminActivity,
  setSheetsWebhookUrl,
  getSheetsWebhookUrl,
} from './sheetsSync.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_PATH = path.join(__dirname, 'db.json');

const STAFF_EMAIL = process.env.STAFF_EMAIL || 'kitchen@brewandbite.cafe';
const STAFF_PASSWORD = process.env.STAFF_PASSWORD || 'brewandbite123';

const VALID_TRANSITIONS = {
  'New Order': ['Accepted', 'Cancelled'],
  Accepted: ['Preparing', 'Cancelled'],
  Preparing: ['Ready', 'Cancelled'],
  Ready: ['Completed'],
  Completed: [],
  Cancelled: [],
};

function createInitialDb() {
  return {
    cafes: INITIAL_CAFES,
    settings: { taxRate: 0.05 },
    categories: INITIAL_CATEGORIES,
    sections: INITIAL_SECTIONS,
    orders: [],
    nextOrderSeq: 1,
    idempotencyKeys: {},
  };
}

function loadDb() {
  try {
    if (fs.existsSync(DB_PATH)) {
      const raw = fs.readFileSync(DB_PATH, 'utf8');
      return JSON.parse(raw);
    }
  } catch (err) {
    console.error('Failed to read db.json, reinitializing:', err);
  }
  const initial = createInitialDb();
  saveDb(initial);
  return initial;
}

function saveDb(data) {
  const tmpPath = `${DB_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpPath, DB_PATH);
}

let db = loadDb();
if (db.settings?.sheetsWebhookUrl) {
  setSheetsWebhookUrl(db.settings.sheetsWebhookUrl);
}
if (!db.settings) db.settings = { taxRate: 0.05 };
if (!db.settings.sessionSecret) {
  db.settings.sessionSecret = crypto.randomBytes(32).toString('hex');
  saveDb(db);
}
const SESSION_SECRET = process.env.SESSION_SECRET || db.settings.sessionSecret;

// SSE clients
const sseClients = new Set();

function broadcastEvent(type, payload) {
  const msg = `event: ${type}\ndata: ${JSON.stringify(payload)}\n\n`;
  for (const res of sseClients) {
    try {
      res.write(msg);
    } catch {
      sseClients.delete(res);
    }
  }
}

// Persistent stateless HMAC admin tokens (survive server restarts)
function issueToken(email) {
  const payload = Buffer.from(
    JSON.stringify({ email, exp: Date.now() + 7 * 24 * 60 * 60 * 1000 })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('hex');
  return `${payload}.${sig}`;
}

function verifyToken(token) {
  if (!token || !token.includes('.')) return null;
  const [payload, sig] = token.split('.');
  const expected = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('hex');
  if (sig !== expected) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!data.exp || Date.now() > data.exp) return null;
    return data;
  } catch {
    return null;
  }
}

function requireAdmin(req, res, next) {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
  const verified = verifyToken(token);
  if (!verified) {
    return res.status(401).json({ error: 'Unauthorized: Please sign in as staff.' });
  }
  req.adminUser = verified.email;
  next();
}

function buildCategoriesWithCounts() {
  return db.categories.map((cat) => {
    const count = (cat.sectionIds || []).reduce((sum, secId) => {
      const sec = db.sections.find((s) => s.id === secId);
      return sum + (sec ? sec.items.length : 0);
    }, 0);
    return { ...cat, items: count };
  });
}

function findMenuItem(itemId) {
  for (const sec of db.sections) {
    const found = sec.items.find((i) => i.id === itemId);
    if (found) return found;
  }
  return null;
}

const app = express();
app.use(express.json());

// SSE endpoint for real-time updates across all devices (mobile <-> PC)
app.get('/api/events', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();
  res.write(`event: connected\ndata: ${JSON.stringify({ ok: true })}\n\n`);
  sseClients.add(res);
  req.on('close', () => {
    sseClients.delete(res);
  });
});

function generateOrderCode() {
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const randLetter = () => letters[crypto.randomInt(0, letters.length)];
  for (let attempt = 0; attempt < 100; attempt++) {
    const digits = String(crypto.randomInt(0, 1000)).padStart(3, '0');
    const code = `${randLetter()}${randLetter()}${digits}${randLetter()}`;
    if (!db.orders.some((o) => o.id === code)) {
      return code;
    }
  }
  return `BB${String(Date.now()).slice(-3)}Z`;
}

// Validate cafe QR entry
app.get('/api/cafe/:cafeId', (req, res) => {
  const cafe = db.cafes[req.params.cafeId];
  if (!cafe) {
    return res.status(404).json({ valid: false, error: 'Cafe not found.' });
  }
  res.json({
    valid: true,
    cafeId: cafe.id,
    cafeName: cafe.name,
    tagline: cafe.tagline,
  });
});

// Central menu endpoint (categories with dynamically computed item counts + sections + settings)
app.get('/api/menu', (req, res) => {
  res.json({
    categories: buildCategoriesWithCounts(),
    sections: db.sections,
    settings: db.settings,
  });
});

// Customer orders by session
app.get('/api/orders', (req, res) => {
  const { sessionId, cafeId } = req.query;
  let list = db.orders;
  if (cafeId) list = list.filter((o) => o.cafeId === cafeId);
  if (sessionId) {
    list = list.filter((o) => o.sessionId === sessionId);
  }
  res.json({ orders: list });
});

app.get('/api/orders/:id', (req, res) => {
  const order = db.orders.find((o) => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found.' });
  res.json({ order });
});

// Atomic, server-verified order creation
app.post('/api/orders', (req, res) => {
  const { cafeId = 'brew-bite', sessionId = '', items = [], idempotencyKey } = req.body || {};

  if (idempotencyKey && db.idempotencyKeys[idempotencyKey]) {
    const existing = db.orders.find((o) => o.id === db.idempotencyKeys[idempotencyKey]);
    if (existing) return res.status(200).json({ order: existing, deduplicated: true });
  }

  const cafe = db.cafes[cafeId];
  if (!cafe) {
    return res.status(400).json({ error: 'Invalid cafe.' });
  }

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Cart is empty.' });
  }

  const verifiedItems = [];
  let subtotal = 0;
  let customTotal = 0;
  let parcelTotal = 0;

  for (const cartItem of items) {
    const product = findMenuItem(cartItem.id);
    if (!product) {
      return res.status(400).json({ error: `Item "${cartItem.name || cartItem.id}" no longer exists.` });
    }
    if (!product.available) {
      return res.status(409).json({ error: `"${product.name}" is currently sold out.` });
    }
    const qty = Math.max(1, Math.min(50, parseInt(cartItem.qty, 10) || 1));

    const requestedType = cartItem.orderType === 'Parcel' ? 'Parcel' : 'Dine-In';
    if (requestedType === 'Parcel' && !product.parcelEligible) {
      return res.status(400).json({
        error: `"${product.name}" is Dine-In only and cannot be ordered as Parcel.`,
      });
    }
    const parcelFee = requestedType === 'Parcel' ? (product.parcelCharge || 0) : 0;

    // Recompute customization prices and validate required groups on server
    const selectedLabels = Array.isArray(cartItem.selectedOptions)
      ? cartItem.selectedOptions
      : [];
    const customsList = [];
    let unitExtra = 0;

    for (const group of product.groups || []) {
      const groupOptLabels = group.options.map((o) => o.label);
      const chosenInGroup = selectedLabels.filter((lbl) => groupOptLabels.includes(lbl));
      if (group.required && chosenInGroup.length === 0) {
        return res.status(400).json({
          error: `Please select required option "${group.label}" for ${product.name}.`,
        });
      }
      for (const opt of group.options) {
        if (chosenInGroup.includes(opt.label)) {
          unitExtra += opt.price;
          customsList.push(opt.price > 0 ? `${opt.label} (+₹${opt.price})` : opt.label);
        }
      }
    }

    if (cartItem.note && String(cartItem.note).trim()) {
      customsList.push(`Note: ${String(cartItem.note).trim()}`);
    }

    subtotal += product.price * qty;
    customTotal += unitExtra * qty;
    parcelTotal += parcelFee * qty;

    verifiedItems.push({
      id: product.id,
      name: product.name,
      qty,
      price: product.price,
      unitExtra,
      orderType: requestedType,
      parcelFee,
      customs: customsList,
      note: cartItem.note ? String(cartItem.note).trim() : '',
    });
  }

  const taxRate = db.settings.taxRate ?? 0.05;
  const tax = Math.round((subtotal + customTotal + parcelTotal) * taxRate);
  const total = subtotal + customTotal + parcelTotal + tax;

  const orderId = generateOrderCode();
  const now = Date.now();
  const nowIso = new Date(now).toISOString();
  const expiresAtIso = new Date(now + 12 * 60 * 60 * 1000).toISOString();

  const newOrder = {
    id: orderId,
    cafeId,
    sessionId,
    time: new Date(now).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    expiresAt: expiresAtIso,
    status: 'New Order',
    paymentStatus: 'Pending',
    paymentMethod: 'Counter',
    subtotal,
    customTotal,
    parcelTotal,
    tax,
    total,
    items: verifiedItems,
    timestamps: {
      createdAt: nowIso,
    },
  };

  db.orders.unshift(newOrder);
  if (idempotencyKey) {
    db.idempotencyKeys[idempotencyKey] = orderId;
  }
  saveDb(db);

  broadcastEvent('order_created', newOrder);
  syncOrderToSheet(newOrder);
  logAdminActivity({
    adminUser: 'customer',
    action: 'ORDER_CREATED',
    target: orderId,
    details: `${verifiedItems.length} item(s), Total INR ${total}`,
  });
  res.status(201).json({ order: newOrder });
});

// Admin Google Sheets Webhook Settings (protected)
app.get('/api/admin/settings/sheets', requireAdmin, (req, res) => {
  res.json({ webhookUrl: getSheetsWebhookUrl() });
});

app.post('/api/admin/settings/sheets', requireAdmin, async (req, res) => {
  const { webhookUrl = '' } = req.body || {};
  db.settings = db.settings || { taxRate: 0.05 };
  db.settings.sheetsWebhookUrl = String(webhookUrl).trim();
  setSheetsWebhookUrl(db.settings.sheetsWebhookUrl);
  saveDb(db);

  if (db.settings.sheetsWebhookUrl) {
    await logAdminActivity({
      adminUser: STAFF_EMAIL,
      action: 'SHEETS_CONNECTED',
      target: 'Google Sheet',
      details: 'Live Google Sheets webhook connected & verified',
    });
  }
  res.json({ ok: true, webhookUrl: db.settings.sheetsWebhookUrl });
});

// Admin Auth
app.post('/api/admin/login', (req, res) => {
  const { email, password } = req.body || {};
  if (email === STAFF_EMAIL && password === STAFF_PASSWORD) {
    const token = issueToken(email);
    logAdminActivity({
      adminUser: email,
      action: 'ADMIN_LOGIN',
      target: 'Portal',
      details: 'Staff signed in',
    });
    return res.json({ token, email });
  }
  return res.status(401).json({ error: 'Invalid staff email or password.' });
});

app.get('/api/admin/me', requireAdmin, (req, res) => {
  res.json({ ok: true, email: STAFF_EMAIL });
});

app.post('/api/admin/logout', (req, res) => {
  res.json({ ok: true });
});

// Admin Verify & Confirm Order by Code or Scanned QR (protected)
app.post('/api/admin/orders/verify-code', requireAdmin, (req, res) => {
  const rawCode = String(req.body?.code || '').trim().toUpperCase();
  if (!rawCode) {
    return res.status(400).json({ error: 'Please enter or scan an order code.' });
  }
  const order = db.orders.find((o) => o.id.toUpperCase() === rawCode);
  if (!order) {
    return res.status(404).json({ error: `Order code "${rawCode}" not found.` });
  }
  if (order.expiresAt && Date.now() > new Date(order.expiresAt).getTime()) {
    return res.status(410).json({
      error: `Order code "${order.id}" has expired (12-hour validity window ended).`,
      order,
    });
  }
  if (order.status === 'Cancelled') {
    return res.status(409).json({
      error: `Order "${order.id}" was cancelled.`,
      order,
    });
  }

  let confirmedNow = false;
  if (order.status === 'New Order') {
    order.status = 'Accepted';
    order.timestamps = order.timestamps || {};
    order.timestamps.acceptedAt = new Date().toISOString();
    saveDb(db);
    broadcastEvent('order_updated', order);
    syncOrderToSheet(order);
    confirmedNow = true;
  }

  logAdminActivity({
    adminUser: STAFF_EMAIL,
    action: 'ORDER_VERIFIED',
    target: order.id,
    details: confirmedNow ? 'Verified & confirmed (Accepted)' : `Verified (Status: ${order.status})`,
  });

  res.json({ order, confirmedNow });
});

// Admin Clear All Orders (protected)
app.post('/api/admin/orders/clear', requireAdmin, (req, res) => {
  const count = db.orders.length;
  db.orders = [];
  db.idempotencyKeys = {};
  saveDb(db);
  broadcastEvent('orders_cleared', { ok: true });
  logAdminActivity({
    adminUser: STAFF_EMAIL,
    action: 'ORDERS_CLEARED',
    target: 'All Orders',
    details: `Cleared ${count} order(s) from active queue`,
  });
  res.json({ ok: true });
});

// Admin Orders (protected)
app.get('/api/admin/orders', requireAdmin, (req, res) => {
  res.json({ orders: db.orders });
});

app.patch('/api/admin/orders/:id/status', requireAdmin, (req, res) => {
  const { status, cancelReason } = req.body || {};
  const order = db.orders.find((o) => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found.' });

  const allowed = VALID_TRANSITIONS[order.status] || [];
  if (!allowed.includes(status)) {
    return res.status(400).json({
      error: `Invalid transition from "${order.status}" to "${status}". Allowed: ${allowed.join(', ') || 'none'}.`,
    });
  }

  order.status = status;
  order.timestamps = order.timestamps || {};
  const nowIso = new Date().toISOString();
  if (status === 'Accepted') order.timestamps.acceptedAt = nowIso;
  if (status === 'Preparing') order.timestamps.preparingAt = nowIso;
  if (status === 'Ready') order.timestamps.readyAt = nowIso;
  if (status === 'Completed') order.timestamps.completedAt = nowIso;
  if (status === 'Cancelled') {
    order.timestamps.cancelledAt = nowIso;
    order.cancelReason = cancelReason || 'Cancelled by staff';
  }

  saveDb(db);
  broadcastEvent('order_updated', order);
  syncOrderToSheet(order);
  logAdminActivity({
    adminUser: STAFF_EMAIL,
    action: 'ORDER_STATUS_CHANGED',
    target: order.id,
    details: `Status -> ${status}${cancelReason ? ` (${cancelReason})` : ''}`,
  });
  res.json({ order });
});

// Admin Payment Status Update (protected)
app.patch('/api/admin/orders/:id/payment', requireAdmin, (req, res) => {
  const { paymentStatus, paymentMethod = 'Counter' } = req.body || {};
  const order = db.orders.find((o) => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found.' });
  if (!['Pending', 'Paid'].includes(paymentStatus)) {
    return res.status(400).json({ error: 'paymentStatus must be Pending or Paid.' });
  }
  order.paymentStatus = paymentStatus;
  order.paymentMethod = paymentMethod;
  order.timestamps = order.timestamps || {};
  if (paymentStatus === 'Paid') {
    order.timestamps.paidAt = new Date().toISOString();
  }
  saveDb(db);
  broadcastEvent('order_updated', order);
  syncOrderToSheet(order);
  logAdminActivity({
    adminUser: STAFF_EMAIL,
    action: 'PAYMENT_UPDATED',
    target: order.id,
    details: `${paymentStatus} via ${paymentMethod} (INR ${order.total})`,
  });
  res.json({ order });
});

// Admin Menu Management (protected)
app.patch('/api/admin/menu/items/:itemId', requireAdmin, (req, res) => {
  const item = findMenuItem(req.params.itemId);
  if (!item) return res.status(404).json({ error: 'Menu item not found.' });

  const { available, price, name, desc, bestseller, parcelEligible, parcelCharge } = req.body || {};
  if (typeof available === 'boolean') item.available = available;
  if (typeof price === 'number' && price >= 0) item.price = price;
  if (typeof name === 'string' && name.trim()) item.name = name.trim();
  if (typeof desc === 'string') item.desc = desc.trim();
  if (typeof bestseller === 'boolean') item.bestseller = bestseller;
  if (typeof parcelEligible === 'boolean') {
    item.parcelEligible = parcelEligible;
    if (!parcelEligible) item.parcelCharge = 0;
  }
  if (typeof parcelCharge === 'number' && parcelCharge >= 0) {
    item.parcelCharge = parcelCharge;
  }

  saveDb(db);
  broadcastEvent('menu_updated', {
    categories: buildCategoriesWithCounts(),
    sections: db.sections,
  });
  logAdminActivity({
    adminUser: STAFF_EMAIL,
    action: 'MENU_ITEM_UPDATED',
    target: item.name,
    details: JSON.stringify(req.body || {}),
  });
  res.json({ item });
});

app.post('/api/admin/menu/items', requireAdmin, (req, res) => {
  const {
    sectionId,
    name,
    price,
    desc = '',
    veg = true,
    bestseller = false,
    parcelEligible = true,
    parcelCharge = 15,
    img = '/images/hero_cafe_spread.jpg',
  } = req.body || {};
  const sec = db.sections.find((s) => s.id === sectionId);
  if (!sec) return res.status(400).json({ error: 'Invalid section.' });
  if (!name || typeof price !== 'number' || price < 0) {
    return res.status(400).json({ error: 'Valid name and non-negative price are required.' });
  }
  const id = `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString(36)}`;
  const newItem = {
    id,
    name: name.trim(),
    price,
    veg: Boolean(veg),
    bestseller: Boolean(bestseller),
    available: true,
    parcelEligible: Boolean(parcelEligible),
    parcelCharge: parcelEligible ? Math.max(0, Number(parcelCharge) || 0) : 0,
    desc: desc.trim(),
    img,
    groups: [],
  };
  sec.items.push(newItem);
  saveDb(db);
  broadcastEvent('menu_updated', {
    categories: buildCategoriesWithCounts(),
    sections: db.sections,
  });
  logAdminActivity({
    adminUser: STAFF_EMAIL,
    action: 'MENU_ITEM_ADDED',
    target: newItem.name,
    details: `Section: ${sectionId}, Price: INR ${price}`,
  });
  res.status(201).json({ item: newItem });
});

app.delete('/api/admin/menu/items/:itemId', requireAdmin, (req, res) => {
  let deletedName = req.params.itemId;
  let deleted = false;
  for (const sec of db.sections) {
    const idx = sec.items.findIndex((i) => i.id === req.params.itemId);
    if (idx !== -1) {
      deletedName = sec.items[idx].name;
      sec.items.splice(idx, 1);
      deleted = true;
      break;
    }
  }
  if (!deleted) return res.status(404).json({ error: 'Item not found.' });
  saveDb(db);
  broadcastEvent('menu_updated', {
    categories: buildCategoriesWithCounts(),
    sections: db.sections,
  });
  logAdminActivity({
    adminUser: STAFF_EMAIL,
    action: 'MENU_ITEM_DELETED',
    target: deletedName,
    details: `Removed from menu`,
  });
  res.json({ ok: true });
});

// Serve built frontend (dist/) when deployed as a single full-stack service (e.g. Render / Railway)
const DIST_DIR = path.join(__dirname, '..', 'dist');
if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.use((req, res, next) => {
    if (req.method !== 'GET' || req.path.startsWith('/api')) return next();
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

const PORT = process.env.PORT || 3001;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Brew & Bite API server listening on http://0.0.0.0:${PORT}`);
});
