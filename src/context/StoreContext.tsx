import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  CategoryItem,
  MenuSection,
  MenuItem,
  CartItem,
  Order,
  OrderStatus,
} from '../data/menuData';
import {
  requestOrderNotificationPermission,
  triggerOrderReadyAlert,
  unlockOrderAudio,
} from '../utils/orderAlerts';

interface StoreContextValue {
  cafeId: string;
  cafeName: string;
  setCafeContext: (cafeId: string) => void;
  sessionId: string;
  categories: CategoryItem[];
  sections: MenuSection[];
  taxRate: number;
  menuLoading: boolean;
  cart: CartItem[];
  cartCount: number;
  addToCart: (item: CartItem) => void;
  updateCartItem: (index: number, updated: CartItem) => void;
  updateCartQty: (index: number, delta: number) => void;
  removeCartItem: (index: number) => void;
  clearCart: () => void;
  customerOrders: Order[];
  lastOrder: Order | null;
  readyAlertOrder: Order | null;
  dismissReadyAlert: () => void;
  placeOrder: () => Promise<{ order?: Order; error?: string }>;
  refreshCustomerOrders: () => Promise<void>;
  // Admin
  adminToken: string | null;
  adminEmail: string | null;
  adminOrders: Order[];
  sheetsWebhookUrl: string;
  saveSheetsWebhookUrl: (url: string) => Promise<{ ok: boolean; error?: string }>;
  newOrderAlertCount: number;
  clearNewOrderAlert: () => void;
  adminLogin: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  adminLogout: () => Promise<void>;
  verifyOrderCode: (
    code: string
  ) => Promise<{ order?: Order; confirmedNow?: boolean; error?: string }>;
  clearAllOrders: () => Promise<{ ok: boolean; error?: string }>;
  updateOrderStatus: (
    orderId: string,
    status: OrderStatus,
    cancelReason?: string
  ) => Promise<{ ok: boolean; error?: string }>;
  updateOrderPayment: (
    orderId: string,
    paymentStatus: 'Pending' | 'Paid',
    paymentMethod?: string
  ) => Promise<{ ok: boolean; error?: string }>;
  updateMenuItem: (
    itemId: string,
    patch: Partial<
      Pick<
        MenuItem,
        'available' | 'price' | 'name' | 'desc' | 'bestseller' | 'parcelEligible' | 'parcelCharge'
      >
    >
  ) => Promise<{ ok: boolean; error?: string }>;
  addMenuItem: (payload: {
    sectionId: string;
    name: string;
    price: number;
    desc?: string;
    veg?: boolean;
    bestseller?: boolean;
    parcelEligible?: boolean;
    parcelCharge?: number;
    img?: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  deleteMenuItem: (itemId: string) => Promise<{ ok: boolean; error?: string }>;
  findMenuItemById: (itemId: string) => MenuItem | undefined;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

function getOrCreateSessionId(): string {
  try {
    let sid = localStorage.getItem('bb_session_id');
    if (!sid) {
      sid =
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : `sess-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
      localStorage.setItem('bb_session_id', sid);
    }
    return sid;
  } catch {
    return `sess-${Date.now()}`;
  }
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw) as T;
  } catch {
    // ignore
  }
  return fallback;
}

function writeJson<T>(key: string, val: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {
    // ignore
  }
}

function cartItemSignature(item: CartItem): string {
  const opts = [...(item.selectedOptions || [])].sort().join('|');
  const note = (item.note || '').trim().toLowerCase();
  return `${item.id}::${item.orderType || 'Dine-In'}::${opts}::${note}`;
}

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [sessionId] = useState<string>(() => getOrCreateSessionId());
  const [cafeId, setCafeId] = useState<string>(() => {
    try {
      return localStorage.getItem('bb_cafe') || 'brew-bite';
    } catch {
      return 'brew-bite';
    }
  });
  const [cafeName, setCafeName] = useState<string>('BREW & BITE');

  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [sections, setSections] = useState<MenuSection[]>([]);
  const [taxRate, setTaxRate] = useState<number>(0.05);
  const [menuLoading, setMenuLoading] = useState<boolean>(true);

  const cartStorageKey = `bb_cart_${cafeId}`;
  const [cart, setCart] = useState<CartItem[]>(() => readJson<CartItem[]>(cartStorageKey, []));

  const [customerOrders, setCustomerOrders] = useState<Order[]>([]);
  const [lastOrder, setLastOrder] = useState<Order | null>(() =>
    readJson<Order | null>('bb_last_order', null)
  );
  const [readyAlertOrder, setReadyAlertOrder] = useState<Order | null>(null);

  const [adminToken, setAdminToken] = useState<string | null>(() => {
    try {
      return localStorage.getItem('bb_admin_token');
    } catch {
      return null;
    }
  });
  const [adminEmail, setAdminEmail] = useState<string | null>(null);
  const [adminOrders, setAdminOrders] = useState<Order[]>([]);
  const [sheetsWebhookUrl, setSheetsWebhookUrl] = useState<string>('');
  const [newOrderAlertCount, setNewOrderAlertCount] = useState<number>(0);

  useEffect(() => {
    setCart(readJson<CartItem[]>(`bb_cart_${cafeId}`, []));
  }, [cafeId]);

  const setCafeContext = useCallback((nextCafe: string) => {
    setCafeId(nextCafe);
    try {
      localStorage.setItem('bb_cafe', nextCafe);
    } catch {
      // ignore
    }
    fetch(`/api/cafe/${encodeURIComponent(nextCafe)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.cafeName) setCafeName(data.cafeName);
      })
      .catch(() => {});
  }, []);

  const fetchMenu = useCallback(async () => {
    try {
      const res = await fetch('/api/menu');
      if (!res.ok) return;
      const data = await res.json();
      setCategories(data.categories || []);
      setSections(data.sections || []);
      if (data.settings?.taxRate !== undefined) {
        setTaxRate(data.settings.taxRate);
      }
    } finally {
      setMenuLoading(false);
    }
  }, []);

  const refreshCustomerOrders = useCallback(async () => {
    try {
      const res = await fetch(
        `/api/orders?sessionId=${encodeURIComponent(sessionId)}&cafeId=${encodeURIComponent(cafeId)}`
      );
      if (!res.ok) return;
      const data = await res.json();
      const list: Order[] = data.orders || [];
      setCustomerOrders((prev) => {
        for (const order of list) {
          const prevOrder = prev.find((o) => o.id === order.id);
          if (prevOrder && prevOrder.status !== 'Ready' && order.status === 'Ready') {
            setReadyAlertOrder(order);
            triggerOrderReadyAlert(order.id);
          }
        }
        return list;
      });
      if (list.length > 0) {
        setLastOrder((prev) => {
          const match = prev ? list.find((o) => o.id === prev.id) : null;
          const chosen = match || list[0];
          writeJson('bb_last_order', chosen);
          return chosen;
        });
      } else {
        setLastOrder(null);
        localStorage.removeItem('bb_last_order');
      }
    } catch {
      // ignore
    }
  }, [sessionId, cafeId]);

  const fetchAdminOrders = useCallback(async (token: string) => {
    try {
      const [ordRes, sheetRes] = await Promise.all([
        fetch('/api/admin/orders', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/admin/settings/sheets', { headers: { Authorization: `Bearer ${token}` } }),
      ]);
      if (ordRes.status === 401) {
        setAdminToken(null);
        setAdminEmail(null);
        localStorage.removeItem('bb_admin_token');
        return;
      }
      if (ordRes.ok) {
        const data = await ordRes.json();
        setAdminOrders(data.orders || []);
      }
      if (sheetRes.ok) {
        const sData = await sheetRes.json();
        setSheetsWebhookUrl(sData.webhookUrl || '');
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    fetchMenu();
    refreshCustomerOrders();
  }, [fetchMenu, refreshCustomerOrders]);

  useEffect(() => {
    if (!adminToken) return;
    fetch('/api/admin/me', {
      headers: { Authorization: `Bearer ${adminToken}` },
    })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((data) => {
        setAdminEmail(data.email || 'staff');
        fetchAdminOrders(adminToken);
      })
      .catch(() => {
        setAdminToken(null);
        setAdminEmail(null);
        localStorage.removeItem('bb_admin_token');
      });
  }, [adminToken, fetchAdminOrders]);

  useEffect(() => {
    const es = new EventSource('/api/events');

    es.addEventListener('order_created', (ev) => {
      try {
        const order: Order = JSON.parse((ev as MessageEvent).data);
        if (order.sessionId === sessionId) {
          setCustomerOrders((prev) => [order, ...prev.filter((o) => o.id !== order.id)]);
          setLastOrder(order);
          writeJson('bb_last_order', order);
        }
        setAdminOrders((prev) => [order, ...prev.filter((o) => o.id !== order.id)]);
        setNewOrderAlertCount((c) => c + 1);
      } catch {
        // ignore
      }
    });

    es.addEventListener('order_updated', (ev) => {
      try {
        const order: Order = JSON.parse((ev as MessageEvent).data);
        setCustomerOrders((prev) => {
          const prevOrder = prev.find((o) => o.id === order.id);
          if (
            order.sessionId === sessionId &&
            order.status === 'Ready' &&
            prevOrder?.status !== 'Ready'
          ) {
            setReadyAlertOrder(order);
            triggerOrderReadyAlert(order.id);
          }
          return prev.map((o) => (o.id === order.id ? order : o));
        });
        setLastOrder((prev) => {
          if (prev && prev.id === order.id) {
            writeJson('bb_last_order', order);
            return order;
          }
          return prev;
        });
        setAdminOrders((prev) => prev.map((o) => (o.id === order.id ? order : o)));
      } catch {
        // ignore
      }
    });

    es.addEventListener('orders_cleared', () => {
      setCustomerOrders([]);
      setAdminOrders([]);
      setLastOrder(null);
      setNewOrderAlertCount(0);
      localStorage.removeItem('bb_last_order');
    });

    es.addEventListener('menu_updated', (ev) => {
      try {
        const data = JSON.parse((ev as MessageEvent).data);
        if (data.categories) setCategories(data.categories);
        if (data.sections) setSections(data.sections);
      } catch {
        // ignore
      }
    });

    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        refreshCustomerOrders();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    const pollTimer = window.setInterval(() => {
      refreshCustomerOrders();
    }, 5000);

    return () => {
      es.close();
      document.removeEventListener('visibilitychange', onVisibility);
      window.clearInterval(pollTimer);
    };
  }, [sessionId, refreshCustomerOrders]);

  const addToCart = useCallback(
    (item: CartItem) => {
      setCart((prev) => {
        const sig = cartItemSignature(item);
        const existingIdx = prev.findIndex((c) => cartItemSignature(c) === sig);
        let next: CartItem[];
        if (existingIdx !== -1) {
          next = prev.map((c, idx) =>
            idx === existingIdx ? { ...c, qty: c.qty + item.qty } : c
          );
        } else {
          next = [...prev, item];
        }
        writeJson(cartStorageKey, next);
        return next;
      });
    },
    [cartStorageKey]
  );

  const updateCartItem = useCallback(
    (index: number, updated: CartItem) => {
      setCart((prev) => {
        const next = [...prev];
        if (!next[index]) return prev;
        next[index] = updated;
        writeJson(cartStorageKey, next);
        return next;
      });
    },
    [cartStorageKey]
  );

  const updateCartQty = useCallback(
    (index: number, delta: number) => {
      setCart((prev) => {
        const next = [...prev];
        const target = next[index];
        if (!target) return prev;
        if (target.qty + delta <= 0) {
          next.splice(index, 1);
        } else {
          next[index] = { ...target, qty: target.qty + delta };
        }
        writeJson(cartStorageKey, next);
        return next;
      });
    },
    [cartStorageKey]
  );

  const removeCartItem = useCallback(
    (index: number) => {
      setCart((prev) => {
        const next = prev.filter((_, i) => i !== index);
        writeJson(cartStorageKey, next);
        return next;
      });
    },
    [cartStorageKey]
  );

  const clearCart = useCallback(() => {
    setCart([]);
    writeJson(cartStorageKey, []);
  }, [cartStorageKey]);

  const placeOrder = useCallback(async (): Promise<{ order?: Order; error?: string }> => {
    if (cart.length === 0) return { error: 'Your cart is empty.' };
    // Unlock audio and ask permission for "Order Ready" notifications right on user tap
    unlockOrderAudio();
    requestOrderNotificationPermission();
    const idempotencyKey = `${sessionId}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cafeId,
          sessionId,
          idempotencyKey,
          items: cart.map((c) => ({
            id: c.id,
            name: c.name,
            qty: c.qty,
            orderType: c.orderType || 'Dine-In',
            selectedOptions: c.selectedOptions,
            note: c.note,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        return { error: data.error || 'Could not place order. Please try again.' };
      }

      const created: Order = data.order;
      setLastOrder(created);
      writeJson('bb_last_order', created);
      setCustomerOrders((prev) => [created, ...prev.filter((o) => o.id !== created.id)]);
      clearCart();
      return { order: created };
    } catch {
      return { error: 'Network error while placing order. Please check your connection and retry.' };
    }
  }, [cart, cafeId, sessionId, clearCart]);

  const adminLogin = useCallback(
    async (email: string, password: string): Promise<{ ok: boolean; error?: string }> => {
      try {
        const res = await fetch('/api/admin/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });
        const data = await res.json();
        if (!res.ok) return { ok: false, error: data.error || 'Invalid credentials.' };
        setAdminToken(data.token);
        setAdminEmail(data.email);
        localStorage.setItem('bb_admin_token', data.token);
        await fetchAdminOrders(data.token);
        return { ok: true };
      } catch {
        return { ok: false, error: 'Unable to reach server.' };
      }
    },
    [fetchAdminOrders]
  );

  const adminLogout = useCallback(async () => {
    if (adminToken) {
      try {
        await fetch('/api/admin/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${adminToken}` },
        });
      } catch {
        // ignore
      }
    }
    setAdminToken(null);
    setAdminEmail(null);
    setAdminOrders([]);
    localStorage.removeItem('bb_admin_token');
  }, [adminToken]);

  const verifyOrderCode = useCallback(
    async (code: string) => {
      if (!adminToken) return { error: 'Not authenticated.' };
      try {
        const res = await fetch('/api/admin/orders/verify-code', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${adminToken}`,
          },
          body: JSON.stringify({ code }),
        });
        const data = await res.json();
        if (!res.ok) return { error: data.error || 'Verification failed.', order: data.order };
        if (data.order) {
          setAdminOrders((prev) =>
            prev.map((o) => (o.id === data.order.id ? data.order : o))
          );
        }
        return { order: data.order, confirmedNow: data.confirmedNow };
      } catch {
        return { error: 'Network error while verifying order code.' };
      }
    },
    [adminToken]
  );

  const clearAllOrders = useCallback(async () => {
    if (!adminToken) return { ok: false, error: 'Not authenticated.' };
    try {
      const res = await fetch('/api/admin/orders/clear', {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (!res.ok) return { ok: false, error: 'Failed to clear orders.' };
      setAdminOrders([]);
      setCustomerOrders([]);
      setLastOrder(null);
      localStorage.removeItem('bb_last_order');
      return { ok: true };
    } catch {
      return { ok: false, error: 'Network error.' };
    }
  }, [adminToken]);

  const saveSheetsWebhookUrl = useCallback(
    async (url: string) => {
      if (!adminToken) return { ok: false, error: 'Not authenticated.' };
      try {
        const res = await fetch('/api/admin/settings/sheets', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${adminToken}`,
          },
          body: JSON.stringify({ webhookUrl: url }),
        });
        const data = await res.json();
        if (!res.ok) return { ok: false, error: data.error || 'Failed to save URL.' };
        setSheetsWebhookUrl(data.webhookUrl || '');
        return { ok: true };
      } catch {
        return { ok: false, error: 'Network error.' };
      }
    },
    [adminToken]
  );

  const updateOrderStatus = useCallback(
    async (orderId: string, status: OrderStatus, cancelReason?: string) => {
      if (!adminToken) return { ok: false, error: 'Not authenticated.' };
      try {
        const res = await fetch(`/api/admin/orders/${encodeURIComponent(orderId)}/status`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${adminToken}`,
          },
          body: JSON.stringify({ status, cancelReason }),
        });
        const data = await res.json();
        if (!res.ok) return { ok: false, error: data.error || 'Failed to update status.' };
        setAdminOrders((prev) => prev.map((o) => (o.id === orderId ? data.order : o)));
        return { ok: true };
      } catch {
        return { ok: false, error: 'Network error.' };
      }
    },
    [adminToken]
  );

  const updateOrderPayment = useCallback(
    async (
      orderId: string,
      paymentStatus: 'Pending' | 'Paid',
      paymentMethod = 'Counter'
    ) => {
      if (!adminToken) return { ok: false, error: 'Not authenticated.' };
      try {
        const res = await fetch(`/api/admin/orders/${encodeURIComponent(orderId)}/payment`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${adminToken}`,
          },
          body: JSON.stringify({ paymentStatus, paymentMethod }),
        });
        const data = await res.json();
        if (!res.ok) return { ok: false, error: data.error || 'Failed to update payment.' };
        setAdminOrders((prev) => prev.map((o) => (o.id === orderId ? data.order : o)));
        return { ok: true };
      } catch {
        return { ok: false, error: 'Network error.' };
      }
    },
    [adminToken]
  );

  const updateMenuItem = useCallback(
    async (
      itemId: string,
      patch: Partial<
        Pick<
          MenuItem,
          'available' | 'price' | 'name' | 'desc' | 'bestseller' | 'parcelEligible' | 'parcelCharge'
        >
      >
    ) => {
      if (!adminToken) return { ok: false, error: 'Not authenticated.' };
      try {
        const res = await fetch(`/api/admin/menu/items/${encodeURIComponent(itemId)}`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${adminToken}`,
          },
          body: JSON.stringify(patch),
        });
        const data = await res.json();
        if (!res.ok) return { ok: false, error: data.error || 'Update failed.' };
        await fetchMenu();
        return { ok: true };
      } catch {
        return { ok: false, error: 'Network error.' };
      }
    },
    [adminToken, fetchMenu]
  );

  const addMenuItem = useCallback(
    async (payload: {
      sectionId: string;
      name: string;
      price: number;
      desc?: string;
      veg?: boolean;
      bestseller?: boolean;
      parcelEligible?: boolean;
      parcelCharge?: number;
      img?: string;
    }) => {
      if (!adminToken) return { ok: false, error: 'Not authenticated.' };
      try {
        const res = await fetch('/api/admin/menu/items', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${adminToken}`,
          },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) return { ok: false, error: data.error || 'Failed to add item.' };
        await fetchMenu();
        return { ok: true };
      } catch {
        return { ok: false, error: 'Network error.' };
      }
    },
    [adminToken, fetchMenu]
  );

  const deleteMenuItem = useCallback(
    async (itemId: string) => {
      if (!adminToken) return { ok: false, error: 'Not authenticated.' };
      try {
        const res = await fetch(`/api/admin/menu/items/${encodeURIComponent(itemId)}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${adminToken}` },
        });
        if (!res.ok) return { ok: false, error: 'Failed to delete item.' };
        await fetchMenu();
        return { ok: true };
      } catch {
        return { ok: false, error: 'Network error.' };
      }
    },
    [adminToken, fetchMenu]
  );

  const findMenuItemById = useCallback(
    (itemId: string): MenuItem | undefined => {
      for (const sec of sections) {
        const found = sec.items.find((i) => i.id === itemId);
        if (found) return found;
      }
      return undefined;
    },
    [sections]
  );

  const cartCount = cart.reduce((s, i) => s + (i.qty || 1), 0);

  return (
    <StoreContext.Provider
      value={{
        cafeId,
        cafeName,
        setCafeContext,
        sessionId,
        categories,
        sections,
        taxRate,
        menuLoading,
        cart,
        cartCount,
        addToCart,
        updateCartItem,
        updateCartQty,
        removeCartItem,
        clearCart,
        customerOrders,
        lastOrder,
        readyAlertOrder,
        dismissReadyAlert: () => setReadyAlertOrder(null),
        placeOrder,
        refreshCustomerOrders,
        adminToken,
        adminEmail,
        adminOrders,
        sheetsWebhookUrl,
        saveSheetsWebhookUrl,
        newOrderAlertCount,
        clearNewOrderAlert: () => setNewOrderAlertCount(0),
        adminLogin,
        adminLogout,
        verifyOrderCode,
        clearAllOrders,
        updateOrderStatus,
        updateOrderPayment,
        updateMenuItem,
        addMenuItem,
        deleteMenuItem,
        findMenuItemById,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
