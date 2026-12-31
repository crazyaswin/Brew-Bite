import { execFile } from 'child_process';
import { promisify } from 'util';

const execFileAsync = promisify(execFile);

const SPREADSHEET_ID =
  process.env.GOOGLE_SHEET_ID || '1jGy7tUCx9Brss4FX14HhOzldeQR-RRA5zqTfBsoXNO8';

let webhookUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL || '';

export function setSheetsWebhookUrl(url) {
  webhookUrl = (url || '').trim();
}

export function getSheetsWebhookUrl() {
  return webhookUrl;
}

// Sequential queue so sheet writes never race
let queue = Promise.resolve();

function enqueue(fn) {
  queue = queue.then(fn).catch((err) => {
    console.error('[GoogleSheets Sync Error]:', err?.message || err);
  });
  return queue;
}

async function postWebhook(payload) {
  if (!webhookUrl) return false;
  const res = await fetch(webhookUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    redirect: 'follow',
  });
  if (!res.ok) {
    throw new Error(`Webhook HTTP ${res.status}`);
  }
  return true;
}

function escapeCell(val) {
  const str = String(val ?? '').replace(/\r?\n/g, ' ').replace(/\|/g, '/');
  return str.replace(/,/g, '\\,');
}

function toCsvRow(cells) {
  return cells.map(escapeCell).join(',');
}

export function syncOrderToSheet(order) {
  return enqueue(async () => {
    const itemsSummary = (order.items || [])
      .map((it) => {
        const typeTag = it.orderType === 'Parcel' ? ` [Parcel +₹${it.parcelFee || 0}]` : ' [Dine-In]';
        const cust = it.customs && it.customs.length ? ` (${it.customs.join('; ')})` : '';
        return `${it.name} x${it.qty}${typeTag}${cust}`;
      })
      .join(' | ');

    const rowArray = [
      order.id,
      order.timestamps?.createdAt || order.time || new Date().toISOString(),
      itemsSummary,
      order.subtotal ?? 0,
      (order.customTotal ?? 0) + (order.parcelTotal ?? 0),
      order.tax ?? 0,
      order.total ?? 0,
      order.status,
      order.paymentStatus || 'Pending',
      order.paymentMethod || 'Counter',
      order.expiresAt || '',
      new Date().toISOString(),
      order.cancelReason || '',
    ];

    if (webhookUrl) {
      await postWebhook({
        type: 'order',
        orderId: order.id,
        row: rowArray,
      });
      return;
    }

    if (process.env.GCLI_ACCESS_TOKEN) {
      await execFileAsync(
        'gsheets',
        ['mutate', 'append', SPREADSHEET_ID, 'Orders!A1', toCsvRow(rowArray)],
        { windowsHide: true, timeout: 20000 }
      );
    }
  });
}

export function logAdminActivity({ adminUser, action, target, details }) {
  return enqueue(async () => {
    const rowArray = [
      new Date().toISOString(),
      adminUser || 'staff',
      action,
      target || '-',
      details || '',
    ];

    if (webhookUrl) {
      await postWebhook({
        type: 'activity',
        row: rowArray,
      });
      return;
    }

    if (process.env.GCLI_ACCESS_TOKEN) {
      await execFileAsync(
        'gsheets',
        ['mutate', 'append', SPREADSHEET_ID, 'Admin_Activity!A1', toCsvRow(rowArray)],
        { windowsHide: true, timeout: 20000 }
      );
    }
  });
}
