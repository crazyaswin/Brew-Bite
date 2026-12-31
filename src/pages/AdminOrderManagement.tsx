import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Order, OrderStatus } from '../data/menuData';
import { useStore } from '../context/StoreContext';
import { QrScannerModal } from '../components/QrScannerModal';

const STATUS_FILTERS: Array<'All' | OrderStatus> = [
  'All',
  'New Order',
  'Accepted',
  'Preparing',
  'Ready',
  'Completed',
  'Cancelled',
];

const NEXT_STATUS_ACTION: Partial<
  Record<OrderStatus, { next: OrderStatus; label: string; btnClass: string }>
> = {
  'New Order': {
    next: 'Accepted',
    label: 'Accept Order',
    btnClass: 'bg-light-surface-container text-light-on-surface hover:bg-light-surface-container-high',
  },
  Accepted: {
    next: 'Preparing',
    label: 'Start Preparing',
    btnClass: 'bg-warning-container text-on-warning-container',
  },
  Preparing: {
    next: 'Ready',
    label: 'Mark Ready',
    btnClass: 'bg-success-container text-on-success-container',
  },
  Ready: {
    next: 'Completed',
    label: 'Complete',
    btnClass: 'bg-light-primary text-light-on-primary',
  },
};

function statusBadgeClass(st: OrderStatus): string {
  if (st === 'New Order') return 'bg-orange-container text-on-orange-container';
  if (st === 'Accepted') return 'bg-light-secondary-container text-light-on-secondary-container';
  if (st === 'Preparing') return 'bg-warning-container text-on-warning-container';
  if (st === 'Ready') return 'bg-success-container text-on-success-container';
  if (st === 'Cancelled') return 'bg-light-error-container text-light-on-error-container';
  return 'bg-light-surface-container text-light-on-surface-variant';
}

export const AdminOrderManagement: React.FC = () => {
  const {
    adminToken,
    adminOrders,
    sheetsWebhookUrl,
    saveSheetsWebhookUrl,
    newOrderAlertCount,
    clearNewOrderAlert,
    adminLogin,
    adminLogout,
    verifyOrderCode,
    clearAllOrders,
    updateOrderStatus,
    updateOrderPayment,
    sections,
    updateMenuItem,
    addMenuItem,
    deleteMenuItem,
  } = useStore();

  const [staffEmail, setStaffEmail] = useState('');
  const [staffPass, setStaffPass] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [activeTab, setActiveTab] = useState<'orders' | 'menu' | 'sheets'>('orders');
  const [webhookInput, setWebhookInput] = useState('');
  const [webhookSavedMsg, setWebhookSavedMsg] = useState<string | null>(null);
  const [currentFilter, setCurrentFilter] = useState<'All' | OrderStatus>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [actionError, setActionError] = useState<string | null>(null);

  // Code verification / QR scan state
  const [verifyInput, setVerifyInput] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [verifyFeedback, setVerifyFeedback] = useState<{
    ok: boolean;
    message: string;
    order?: Order;
  } | null>(null);

  const [pendingCancelId, setPendingCancelId] = useState<string | null>(null);
  const [cancelReason, setCancelReason] = useState('Item unavailable / Customer requested');
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  // Add menu item form
  const [newName, setNewName] = useState('');
  const [newPrice, setNewPrice] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newSectionId, setNewSectionId] = useState('special-items');
  const [newVeg, setNewVeg] = useState(true);
  const [newBestseller, setNewBestseller] = useState(false);
  const [newParcelEligible, setNewParcelEligible] = useState(true);
  const [newParcelCharge, setNewParcelCharge] = useState('15');
  const [addingItem, setAddingItem] = useState(false);

  // Inline menu item edit state
  const [editingMenuId, setEditingMenuId] = useState<string | null>(null);
  const [editItemPrice, setEditItemPrice] = useState('');
  const [editItemParcelEligible, setEditItemParcelEligible] = useState(true);
  const [editItemParcelCharge, setEditItemParcelCharge] = useState('0');

  const kpis = useMemo(() => {
    return {
      total: adminOrders.length,
      pending: adminOrders.filter(
        (o) => o.status === 'New Order' || o.status === 'Accepted'
      ).length,
      preparing: adminOrders.filter((o) => o.status === 'Preparing').length,
      ready: adminOrders.filter((o) => o.status === 'Ready').length,
      completed: adminOrders.filter((o) => o.status === 'Completed').length,
    };
  }, [adminOrders]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return adminOrders.filter((o) => {
      const matchStatus = currentFilter === 'All' || o.status === currentFilter;
      const matchQuery =
        !q ||
        o.id.toLowerCase().includes(q) ||
        o.items.some((it) => it.name.toLowerCase().includes(q));
      return matchStatus && matchQuery;
    });
  }, [adminOrders, currentFilter, searchQuery]);

  const handleVerifyCode = async (rawCode: string) => {
    const code = rawCode.trim().toUpperCase();
    if (!code) return;
    setVerifying(true);
    setVerifyFeedback(null);
    const res = await verifyOrderCode(code);
    setVerifying(false);
    if (res.error) {
      setVerifyFeedback({ ok: false, message: res.error, order: res.order });
      return;
    }
    if (res.order) {
      setVerifyInput('');
      setSearchQuery(res.order.id);
      setCurrentFilter('All');
      setVerifyFeedback({
        ok: true,
        message: res.confirmedNow
          ? `Order ${res.order.id} verified & confirmed (Accepted)!`
          : `Order ${res.order.id} verified — Status: ${res.order.status}`,
        order: res.order,
      });
    }
  };

  if (!adminToken) {
    return (
      <section className="min-h-screen flex items-center justify-center p-gutter-xl bg-light-surface">
        <div className="w-full max-w-md rounded-xl bg-light-surface-container-lowest p-gutter-xl shadow-md border border-light-outline-variant/50 flex flex-col gap-gutter-lg">
          <div className="flex items-center gap-gutter-md">
            <div className="w-12 h-12 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center">
              <span
                className="material-symbols-outlined text-headline-md"
                style={{ fontVariationSettings: "'FILL' 1" }}
                aria-hidden="true"
              >
                storefront
              </span>
            </div>
            <div>
              <h1 className="font-headline text-headline-md text-light-on-surface">
                BREW &amp; BITE Staff
              </h1>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Kitchen &amp; Order Management Portal
              </p>
            </div>
          </div>

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setLoggingIn(true);
              setLoginError(null);
              const res = await adminLogin(staffEmail, staffPass);
              setLoggingIn(false);
              if (!res.ok) setLoginError(res.error || 'Invalid credentials');
            }}
            className="flex flex-col gap-gutter-md"
          >
            <div>
              <label
                htmlFor="staff-email"
                className="block font-body text-label-md text-light-on-surface mb-1"
              >
                Staff Email
              </label>
              <input
                id="staff-email"
                type="email"
                value={staffEmail}
                onChange={(e) => setStaffEmail(e.target.value)}
                placeholder="Enter staff email"
                required
                className="w-full px-4 py-2.5 rounded-md border border-light-outline-variant bg-light-surface text-body-md focus:outline-none focus:border-light-primary focus-visible:ring-2 focus-visible:ring-light-primary"
              />
            </div>
            <div>
              <label
                htmlFor="staff-pass"
                className="block font-body text-label-md text-light-on-surface mb-1"
              >
                Password
              </label>
              <input
                id="staff-pass"
                type="password"
                value={staffPass}
                onChange={(e) => setStaffPass(e.target.value)}
                placeholder="Enter staff password"
                required
                className="w-full px-4 py-2.5 rounded-md border border-light-outline-variant bg-light-surface text-body-md focus:outline-none focus:border-light-primary focus-visible:ring-2 focus-visible:ring-light-primary"
              />
            </div>

            {loginError && (
              <p role="alert" className="text-body-sm text-light-error">
                {loginError}
              </p>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full mt-1 py-3 rounded-full bg-light-primary text-light-on-primary font-body text-label-lg hover:bg-light-primary-container transition-colors duration-state-change disabled:opacity-60"
            >
              {loggingIn ? 'Signing In...' : 'Sign In to Kitchen Dashboard'}
            </button>
          </form>

          <Link
            to="/menu"
            className="text-center font-body text-label-md text-light-on-surface-variant hover:text-light-on-surface"
          >
            &larr; Return to Customer Menu
          </Link>
        </div>
      </section>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-light-surface-container-lowest border-b border-light-outline-variant/60 px-6 py-3.5">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-md">
            <div className="w-10 h-10 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center">
              <span
                className="material-symbols-outlined text-title-lg"
                style={{ fontVariationSettings: "'FILL' 1" }}
                aria-hidden="true"
              >
                storefront
              </span>
            </div>
            <div>
              <h1 className="font-headline text-headline-md text-light-on-surface">
                BREW &amp; BITE &bull; Kitchen Portal
              </h1>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Kitchen &amp; Order Management
              </p>
            </div>
          </div>

          <div className="flex items-center gap-gutter-sm flex-wrap">
            {newOrderAlertCount > 0 && (
              <button
                type="button"
                onClick={() => {
                  clearNewOrderAlert();
                  setActiveTab('orders');
                  setCurrentFilter('New Order');
                }}
                className="inline-flex items-center gap-gutter-xs px-3.5 py-1.5 rounded-full bg-orange text-on-orange font-body text-label-md animate-pulse"
              >
                <span className="w-2 h-2 rounded-full bg-on-orange" />
                <span>{newOrderAlertCount} New Order</span>
              </button>
            )}

            <div className="inline-flex rounded-full bg-light-surface-container p-1">
              <button
                type="button"
                onClick={() => setActiveTab('orders')}
                className={`px-4 py-1.5 rounded-full font-body text-label-md ${
                  activeTab === 'orders'
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface-variant'
                }`}
              >
                Orders ({adminOrders.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('menu')}
                className={`px-4 py-1.5 rounded-full font-body text-label-md ${
                  activeTab === 'menu'
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface-variant'
                }`}
              >
                Menu &amp; Stock
              </button>
              <button
                type="button"
                onClick={() => {
                  setWebhookInput(sheetsWebhookUrl);
                  setActiveTab('sheets');
                }}
                className={`px-4 py-1.5 rounded-full font-body text-label-md ${
                  activeTab === 'sheets'
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface-variant'
                }`}
              >
                Sheet Sync
              </button>
            </div>

            <Link
              to="/menu"
              className="px-4 py-2 rounded-full border border-light-outline-variant bg-light-surface text-light-on-surface font-body text-label-md hover:bg-light-surface-container"
            >
              Customer Menu
            </Link>
            <button
              type="button"
              onClick={adminLogout}
              className="px-4 py-2 rounded-full bg-light-surface-container text-light-on-surface-variant font-body text-label-md hover:bg-light-surface-container-high"
            >
              Lock Portal
            </button>
          </div>
        </div>
      </header>

      {actionError && (
        <div role="alert" className="max-w-7xl w-full mx-auto px-6 pt-4">
          <div className="rounded-lg bg-light-error-container text-light-on-error-container px-4 py-2.5 flex items-center justify-between text-body-md">
            <span>{actionError}</span>
            <button type="button" onClick={() => setActionError(null)} className="font-bold">
              ✕
            </button>
          </div>
        </div>
      )}

      {activeTab === 'orders' ? (
        <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-6 flex flex-col gap-gutter-xl">
          {/* Verify / Scan Order Code Panel */}
          <section className="rounded-xl bg-light-surface-container-lowest p-gutter-lg border border-light-outline-variant/50 shadow-sm flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
              <div>
                <h2 className="font-headline text-title-lg text-light-on-surface">
                  Verify &amp; Confirm Customer Order
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Type the 6-character code (e.g. <span className="font-mono">AB123Z</span>) or scan the customer&apos;s order QR. Codes are valid for 12 hours.
                </p>
              </div>
              {adminOrders.length > 0 && (
                <button
                  type="button"
                  onClick={() => setConfirmClearOpen(true)}
                  className="px-3.5 py-1.5 rounded-full text-light-error hover:bg-light-error-container font-body text-label-md"
                >
                  Clear All Orders
                </button>
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleVerifyCode(verifyInput);
              }}
              className="flex flex-wrap items-center gap-gutter-sm"
            >
              <input
                type="text"
                value={verifyInput}
                onChange={(e) => setVerifyInput(e.target.value.toUpperCase())}
                placeholder="Enter order code (e.g. AB123Z)"
                maxLength={10}
                className="flex-1 min-w-[200px] px-4 py-2.5 rounded-full border border-light-outline-variant bg-light-surface font-mono text-body-md uppercase tracking-wider focus:outline-none focus:border-light-primary focus-visible:ring-2 focus-visible:ring-light-primary"
              />
              <button
                type="submit"
                disabled={verifying || !verifyInput.trim()}
                className="px-5 py-2.5 rounded-full bg-light-primary text-light-on-primary font-body text-label-lg hover:bg-light-primary-container disabled:opacity-50"
              >
                {verifying ? 'Verifying...' : 'Verify & Confirm'}
              </button>
              <button
                type="button"
                onClick={() => setScannerOpen(true)}
                className="inline-flex items-center gap-gutter-xs px-5 py-2.5 rounded-full bg-orange-container text-on-orange-container font-body text-label-lg hover:bg-light-secondary-container"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  qr_code_scanner
                </span>
                <span>Scan QR</span>
              </button>
            </form>

            {verifyFeedback && (
              <div
                role="status"
                className={`rounded-lg px-4 py-2.5 text-body-md flex items-center justify-between ${
                  verifyFeedback.ok
                    ? 'bg-success-container text-on-success-container'
                    : 'bg-light-error-container text-light-on-error-container'
                }`}
              >
                <span>{verifyFeedback.message}</span>
                <button
                  type="button"
                  onClick={() => setVerifyFeedback(null)}
                  className="font-bold ml-3"
                >
                  ✕
                </button>
              </div>
            )}
          </section>

          {/* KPI Summary Strip */}
          <section
            aria-label="Order metrics"
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-gutter-md"
          >
            <div className="rounded-lg bg-light-surface-container-lowest p-gutter-lg border border-light-outline-variant/40 shadow-sm">
              <p className="font-body text-label-md text-light-on-surface-variant">Total Orders</p>
              <p className="font-mono text-headline-lg text-light-on-surface tabular-nums mt-1">
                {kpis.total}
              </p>
            </div>
            <div className="rounded-lg bg-light-surface-container-lowest p-gutter-lg border border-light-outline-variant/40 shadow-sm">
              <p className="font-body text-label-md text-orange">Pending / New</p>
              <p className="font-mono text-headline-lg text-orange tabular-nums mt-1">
                {kpis.pending}
              </p>
            </div>
            <div className="rounded-lg bg-light-surface-container-lowest p-gutter-lg border border-light-outline-variant/40 shadow-sm">
              <p className="font-body text-label-md text-warning">Preparing</p>
              <p className="font-mono text-headline-lg text-warning tabular-nums mt-1">
                {kpis.preparing}
              </p>
            </div>
            <div className="rounded-lg bg-light-surface-container-lowest p-gutter-lg border border-light-outline-variant/40 shadow-sm">
              <p className="font-body text-label-md text-success">Ready</p>
              <p className="font-mono text-headline-lg text-success tabular-nums mt-1">
                {kpis.ready}
              </p>
            </div>
            <div className="rounded-lg bg-light-surface-container-lowest p-gutter-lg border border-light-outline-variant/40 shadow-sm col-span-2 sm:col-span-1">
              <p className="font-body text-label-md text-light-on-surface-variant">Completed</p>
              <p className="font-mono text-headline-lg text-light-on-surface tabular-nums mt-1">
                {kpis.completed}
              </p>
            </div>
          </section>

          {/* Search & Filter Bar */}
          <section className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
            <div className="relative w-full md:max-w-sm">
              <span
                className="material-symbols-outlined text-title-md text-light-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              >
                search
              </span>
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search order code or item..."
                className="w-full pl-10 pr-4 py-2.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-body-md text-light-on-surface focus:outline-none focus:border-light-primary focus-visible:ring-2 focus-visible:ring-light-primary"
              />
            </div>

            <div
              role="tablist"
              aria-label="Filter orders by status"
              className="flex items-center gap-gutter-sm overflow-x-auto pb-1"
            >
              {STATUS_FILTERS.map((st) => {
                const active = currentFilter === st;
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setCurrentFilter(st)}
                    className={`shrink-0 px-4 py-2 rounded-full font-body text-label-md transition-colors duration-state-change ${
                      active
                        ? 'bg-light-primary text-light-on-primary'
                        : 'bg-light-surface-container text-light-on-surface-variant hover:bg-light-surface-container-high'
                    }`}
                  >
                    {st}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Orders Grid */}
          {filteredOrders.length > 0 ? (
            <section className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg items-stretch">
              {filteredOrders.map((o) => {
                const nextAction = NEXT_STATUS_ACTION[o.status];
                const canCancel = ['New Order', 'Accepted', 'Preparing'].includes(o.status);
                const isExpired = o.expiresAt
                  ? Date.now() > new Date(o.expiresAt).getTime()
                  : false;

                return (
                  <article
                    key={o.id}
                    className="h-full rounded-lg bg-light-surface-container-lowest p-gutter-lg shadow-sm border border-light-outline-variant/50 flex flex-col justify-between gap-gutter-md"
                  >
                    <div>
                      <header className="flex items-start justify-between gap-gutter-sm pb-3 border-b border-light-outline-variant/40">
                        <div>
                          <div className="flex items-center gap-gutter-sm flex-wrap">
                            <span className="font-mono text-title-lg text-light-primary tabular-nums tracking-wider">
                              {o.id}
                            </span>
                            <span
                              className={`px-2.5 py-0.5 rounded-full font-body text-label-sm ${statusBadgeClass(
                                o.status
                              )}`}
                            >
                              {o.status}
                            </span>
                            <span
                              className={`px-2.5 py-0.5 rounded-full font-body text-label-sm ${
                                o.paymentStatus === 'Paid'
                                  ? 'bg-success-container text-on-success-container'
                                  : 'bg-warning-container text-on-warning-container'
                              }`}
                            >
                              {o.paymentStatus === 'Paid'
                                ? `Paid (${o.paymentMethod || 'Counter'})`
                                : 'Payment Pending'}
                            </span>
                            {isExpired && (
                              <span className="px-2 py-0.5 rounded-full bg-light-error-container text-light-on-error-container font-body text-label-sm">
                                Expired
                              </span>
                            )}
                          </div>
                          <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
                            Ordered at {o.time}
                            {o.expiresAt
                              ? ` • Valid until ${new Date(o.expiresAt).toLocaleTimeString([], {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}`
                              : ''}
                          </p>
                        </div>
                        <span className="font-mono text-headline-md text-light-on-surface tabular-nums">
                          ₹{o.total}
                        </span>
                      </header>

                      <div className="py-2 flex flex-col">
                        {(o.items || []).map((it, idx) => (
                          <div
                            key={`${o.id}-it-${idx}`}
                            className="py-2 border-b border-light-outline-variant/30 last:border-b-0 flex flex-col gap-1"
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-title text-title-md text-light-on-surface">
                                {it.name} &times; {it.qty}{' '}
                                {it.orderType && (
                                  <span
                                    className={`ml-1 px-2 py-0.5 rounded-full font-body text-label-sm ${
                                      it.orderType === 'Parcel'
                                        ? 'bg-orange-container text-on-orange-container'
                                        : 'bg-light-surface-container text-light-on-surface-variant'
                                    }`}
                                  >
                                    {it.orderType === 'Parcel'
                                      ? `Parcel +₹${it.parcelFee || 0}`
                                      : 'Dine-In'}
                                  </span>
                                )}
                              </span>
                              <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                                ₹{(it.price + (it.unitExtra || 0) + (it.parcelFee || 0)) * it.qty}
                              </span>
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                              {(it.customs || []).map((c, cIdx) => (
                                <span
                                  key={cIdx}
                                  className="px-2 py-0.5 rounded-full bg-light-surface-container text-light-on-surface-variant font-body text-label-sm"
                                >
                                  {c}
                                </span>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <footer className="flex flex-wrap items-center gap-gutter-sm pt-3 border-t border-light-outline-variant/40">
                      {nextAction && (
                        <button
                          type="button"
                          onClick={async () => {
                            const res = await updateOrderStatus(o.id, nextAction.next);
                            if (!res.ok) setActionError(res.error || 'Status update failed');
                          }}
                          className={`px-4 py-2 rounded-full font-body text-label-md ${nextAction.btnClass}`}
                        >
                          {nextAction.label}
                        </button>
                      )}
                      {o.paymentStatus !== 'Paid' ? (
                        <div className="flex items-center gap-1">
                          {(['UPI', 'Cash', 'Card'] as const).map((method) => (
                            <button
                              key={method}
                              type="button"
                              onClick={async () => {
                                const res = await updateOrderPayment(o.id, 'Paid', method);
                                if (!res.ok) setActionError(res.error || 'Payment update failed');
                              }}
                              className="px-2.5 py-1.5 rounded-full border border-success/40 text-success hover:bg-success-container font-body text-label-sm"
                            >
                              Mark Paid ({method})
                            </button>
                          ))}
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => updateOrderPayment(o.id, 'Pending', 'Counter')}
                          className="px-2.5 py-1.5 rounded-full border border-light-outline-variant text-light-on-surface-variant font-body text-label-sm"
                        >
                          Revert Unpaid
                        </button>
                      )}
                      {o.status === 'Cancelled' && o.cancelReason && (
                        <span className="font-body text-body-sm text-light-error">
                          Reason: {o.cancelReason}
                        </span>
                      )}
                      {canCancel && (
                        <button
                          type="button"
                          onClick={() => {
                            setPendingCancelId(o.id);
                            setCancelReason('Item unavailable / Customer requested');
                          }}
                          className="ml-auto px-3 py-1.5 rounded-full text-light-error hover:bg-light-error-container font-body text-label-md"
                        >
                          Cancel Order
                        </button>
                      )}
                    </footer>
                  </article>
                );
              })}
            </section>
          ) : (
            <div className="rounded-xl bg-light-surface-container-low p-12 text-center border border-light-outline-variant/40">
              <p className="font-title text-title-lg text-light-on-surface">
                No orders yet
              </p>
              <p className="font-body text-body-md text-light-on-surface-variant mt-1">
                New orders placed by customers will appear here automatically.
              </p>
            </div>
          )}
        </main>
      ) : activeTab === 'menu' ? (
        /* MENU & STOCK MANAGEMENT TAB */
        <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-6 flex flex-col gap-gutter-xl">
          <section className="rounded-lg bg-light-surface-container-lowest p-gutter-lg border border-light-outline-variant/50 shadow-sm">
            <h2 className="font-headline text-headline-md text-light-on-surface mb-3">
              Add New Menu Item
            </h2>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const parsedPrice = Number(newPrice);
                if (!newName.trim() || Number.isNaN(parsedPrice) || parsedPrice < 0) return;
                setAddingItem(true);
                const res = await addMenuItem({
                  sectionId: newSectionId,
                  name: newName,
                  price: parsedPrice,
                  desc: newDesc,
                  veg: newVeg,
                  bestseller: newBestseller,
                  parcelEligible: newParcelEligible,
                  parcelCharge: newParcelEligible ? Math.max(0, Number(newParcelCharge) || 0) : 0,
                });
                setAddingItem(false);
                if (!res.ok) {
                  setActionError(res.error || 'Failed to add item');
                } else {
                  setNewName('');
                  setNewPrice('');
                  setNewDesc('');
                  setNewVeg(true);
                  setNewBestseller(false);
                }
              }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-gutter-md items-end"
            >
              <div>
                <label className="block font-body text-label-sm mb-1">Section</label>
                <select
                  value={newSectionId}
                  onChange={(e) => setNewSectionId(e.target.value)}
                  className="w-full px-3 py-2 rounded-md border border-light-outline-variant bg-light-surface text-body-md"
                >
                  {sections.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-body text-label-sm mb-1">Item Name</label>
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Mango Smoothie"
                  required
                  className="w-full px-3 py-2 rounded-md border border-light-outline-variant bg-light-surface text-body-md"
                />
              </div>
              <div>
                <label className="block font-body text-label-sm mb-1">Price (₹)</label>
                <input
                  type="number"
                  min={0}
                  value={newPrice}
                  onChange={(e) => setNewPrice(e.target.value)}
                  placeholder="120"
                  required
                  className="w-full px-3 py-2 rounded-md border border-light-outline-variant bg-light-surface text-body-md"
                />
              </div>
              <div>
                <label className="block font-body text-label-sm mb-1">Description</label>
                <input
                  type="text"
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Short description"
                  className="w-full px-3 py-2 rounded-md border border-light-outline-variant bg-light-surface text-body-md"
                />
              </div>
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-3">
                  <label className="inline-flex items-center gap-1 font-body text-label-sm cursor-pointer">
                    <input
                      type="checkbox"
                      checked={newVeg}
                      onChange={(e) => setNewVeg(e.target.checked)}
                      className="rounded border-light-outline-variant"
                    />
                    <span>Veg</span>
                  </label>
                  <label className="inline-flex items-center gap-1 font-body text-label-sm cursor-pointer">
                    <input
                      type="checkbox"
                      checked={newBestseller}
                      onChange={(e) => setNewBestseller(e.target.checked)}
                      className="rounded border-light-outline-variant"
                    />
                    <span>Bestseller</span>
                  </label>
                </div>
                <label className="inline-flex items-center gap-1.5 font-body text-label-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newParcelEligible}
                    onChange={(e) => setNewParcelEligible(e.target.checked)}
                    className="rounded border-light-outline-variant"
                  />
                  <span>Allow Parcel (+₹)</span>
                </label>
                <input
                  type="number"
                  min={0}
                  disabled={!newParcelEligible}
                  value={newParcelCharge}
                  onChange={(e) => setNewParcelCharge(e.target.value)}
                  placeholder="15"
                  className="w-full px-3 py-2 rounded-md border border-light-outline-variant bg-light-surface text-body-md disabled:opacity-50"
                />
              </div>
              <button
                type="submit"
                disabled={addingItem}
                className="px-5 py-2.5 rounded-full bg-light-primary text-light-on-primary font-body text-label-lg"
              >
                {addingItem ? 'Adding...' : '+ Add Item'}
              </button>
            </form>
          </section>

          <div className="flex flex-col gap-gutter-lg">
            {sections.map((sec) => (
              <section
                key={sec.id}
                className="rounded-lg bg-light-surface-container-lowest p-gutter-lg border border-light-outline-variant/40 shadow-sm"
              >
                <h3 className="font-headline text-headline-md text-light-on-surface mb-3">
                  {sec.title} ({sec.items.length})
                </h3>
                <div className="divide-y divide-light-outline-variant/30">
                  {sec.items.map((item) => (
                    <div
                      key={item.id}
                      className="py-3 flex flex-wrap items-center justify-between gap-gutter-md"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="font-title text-title-md text-light-on-surface">
                          {item.name}
                        </p>
                        <p className="font-body text-body-sm text-light-on-surface-variant">
                          {item.desc}
                        </p>
                      </div>
                      <div className="flex items-center gap-gutter-sm flex-wrap">
                        {editingMenuId === item.id ? (
                          <div className="flex items-center gap-gutter-xs flex-wrap">
                            <input
                              type="number"
                              min={0}
                              value={editItemPrice}
                              onChange={(e) => setEditItemPrice(e.target.value)}
                              aria-label="Item price"
                              className="w-20 px-2.5 py-1 rounded-md border border-light-outline-variant text-body-sm font-mono"
                            />
                            <label className="inline-flex items-center gap-1 text-label-sm">
                              <input
                                type="checkbox"
                                checked={editItemParcelEligible}
                                onChange={(e) => setEditItemParcelEligible(e.target.checked)}
                              />
                              <span>Parcel ₹</span>
                            </label>
                            <input
                              type="number"
                              min={0}
                              disabled={!editItemParcelEligible}
                              value={editItemParcelCharge}
                              onChange={(e) => setEditItemParcelCharge(e.target.value)}
                              aria-label="Parcel charge"
                              className="w-16 px-2 py-1 rounded-md border border-light-outline-variant text-body-sm font-mono disabled:opacity-50"
                            />
                            <button
                              type="button"
                              onClick={async () => {
                                await updateMenuItem(item.id, {
                                  price: Math.max(0, Number(editItemPrice) || 0),
                                  parcelEligible: editItemParcelEligible,
                                  parcelCharge: editItemParcelEligible
                                    ? Math.max(0, Number(editItemParcelCharge) || 0)
                                    : 0,
                                });
                                setEditingMenuId(null);
                              }}
                              className="px-3 py-1 rounded-full bg-light-primary text-light-on-primary text-label-sm"
                            >
                              Save
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingMenuId(null)}
                              className="px-2.5 py-1 rounded-full border border-light-outline-variant text-label-sm"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <>
                            <span className="font-mono text-mono-md tabular-nums">₹{item.price}</span>
                            <span className="font-body text-label-sm text-light-on-surface-variant">
                              {item.parcelEligible === false
                                ? 'Dine-In Only'
                                : `Parcel +₹${item.parcelCharge || 0}`}
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingMenuId(item.id);
                                setEditItemPrice(String(item.price));
                                setEditItemParcelEligible(item.parcelEligible !== false);
                                setEditItemParcelCharge(String(item.parcelCharge || 0));
                              }}
                              className="px-3 py-1.5 rounded-full border border-light-outline-variant text-light-on-surface font-body text-label-sm"
                            >
                              Edit Price
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          onClick={() => updateMenuItem(item.id, { available: !item.available })}
                          className={`px-3.5 py-1.5 rounded-full font-body text-label-md ${
                            item.available
                              ? 'bg-success-container text-on-success-container'
                              : 'bg-light-error-container text-light-on-error-container'
                          }`}
                        >
                          {item.available ? 'Available' : 'Sold Out'}
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteMenuItem(item.id)}
                          className="px-3 py-1.5 rounded-full text-light-error hover:bg-light-error-container font-body text-label-md"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </main>
      ) : (
        /* GOOGLE SHEETS LIVE SYNC TAB */
        <main className="flex-1 max-w-4xl w-full mx-auto px-6 py-6 flex flex-col gap-gutter-lg">
          <section className="rounded-xl bg-light-surface-container-lowest p-gutter-xl border border-light-outline-variant/50 shadow-sm flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Google Sheets Live Sync
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Every order, status change, payment update, and admin activity is logged to your Google Sheet (<code>Orders</code> and <code>Admin_Activity</code> tabs).
            </p>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const res = await saveSheetsWebhookUrl(webhookInput);
                setWebhookSavedMsg(
                  res.ok
                    ? 'Webhook saved! A test row was sent to Admin_Activity.'
                    : res.error || 'Failed to save.'
                );
              }}
              className="flex flex-col sm:flex-row gap-gutter-sm"
            >
              <input
                type="url"
                value={webhookInput}
                onChange={(e) => setWebhookInput(e.target.value)}
                placeholder="https://script.google.com/macros/s/.../exec"
                className="flex-1 px-4 py-2.5 rounded-full border border-light-outline-variant bg-light-surface text-body-md"
              />
              <button
                type="submit"
                className="px-6 py-2.5 rounded-full bg-light-primary text-light-on-primary font-body text-label-lg"
              >
                Save &amp; Test Sync
              </button>
            </form>

            {webhookSavedMsg && (
              <p className="font-body text-body-sm text-success">{webhookSavedMsg}</p>
            )}

            <div className="rounded-lg bg-light-surface-container-low p-gutter-md text-body-sm flex flex-col gap-2">
              <p className="font-title text-title-md text-light-on-surface">
                1-Minute Setup in Your Google Sheet:
              </p>
              <ol className="list-decimal list-inside space-y-1 text-light-on-surface-variant">
                <li>Open your Google Sheet → <strong>Extensions → Apps Script</strong>.</li>
                <li>Paste the script below, click <strong>Deploy → New deployment → Web app</strong> (Execute as: <em>Me</em>, Who has access: <em>Anyone</em>).</li>
                <li>Copy the Web App URL and paste it above.</li>
              </ol>
              <pre className="mt-2 p-3 rounded-md bg-charcoal text-warm-cream text-xs overflow-x-auto">{`function doPost(e) {
  var data = JSON.parse(e.postData.contents);
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (data.type === 'order') {
    var sheet = ss.getSheetByName('Orders');
    var rows = sheet.getDataRange().getValues();
    var rowIndex = -1;
    for (var i = 1; i < rows.length; i++) {
      if (rows[i][0] === data.orderId) { rowIndex = i + 1; break; }
    }
    if (rowIndex > 0) {
      sheet.getRange(rowIndex, 1, 1, data.row.length).setValues([data.row]);
    } else {
      sheet.appendRow(data.row);
    }
  } else if (data.type === 'activity') {
    ss.getSheetByName('Admin_Activity').appendRow(data.row);
  }
  return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON);
}`}</pre>
            </div>
          </section>
        </main>
      )}

      {/* QR Scanner Modal */}
      {scannerOpen && (
        <QrScannerModal
          onClose={() => setScannerOpen(false)}
          onScan={(code) => {
            setScannerOpen(false);
            handleVerifyCode(code);
          }}
        />
      )}

      {/* Clear All Orders Confirmation Modal */}
      {confirmClearOpen && (
        <div
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="clear-dialog-title"
          className="fixed inset-0 z-50 bg-charcoal/50 flex items-center justify-center p-4"
        >
          <div className="w-full max-w-sm rounded-xl bg-light-surface-container-lowest text-light-on-surface p-gutter-xl shadow-xl border border-light-outline-variant/40">
            <h2
              id="clear-dialog-title"
              className="font-headline text-headline-md text-light-on-surface mb-2"
            >
              Clear all active orders?
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant mb-5">
              This will clear all {adminOrders.length} order(s) from the active kitchen queue. Your Google Sheet history will remain intact.
            </p>
            <div className="flex items-center justify-end gap-gutter-sm">
              <button
                type="button"
                onClick={() => setConfirmClearOpen(false)}
                className="px-4 py-2 rounded-full border border-light-outline-variant text-label-lg"
              >
                Keep Orders
              </button>
              <button
                type="button"
                onClick={async () => {
                  await clearAllOrders();
                  setConfirmClearOpen(false);
                }}
                className="px-5 py-2 rounded-full bg-light-error text-light-on-error text-label-lg"
              >
                Clear All
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cancel Confirmation Modal */}
      {pendingCancelId && (
        <div
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="cancel-dialog-title"
          className="fixed inset-0 z-50 bg-charcoal/50 flex items-center justify-center p-4"
        >
          <div className="w-full max-w-sm rounded-xl bg-light-surface-container-lowest text-light-on-surface p-gutter-xl shadow-xl border border-light-outline-variant/40">
            <h2
              id="cancel-dialog-title"
              className="font-headline text-headline-md text-light-on-surface mb-2"
            >
              Cancel order {pendingCancelId}?
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant mb-3">
              Provide a reason for the customer:
            </p>
            <input
              type="text"
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              className="w-full px-3.5 py-2 rounded-md border border-light-outline-variant bg-light-surface text-body-md mb-5"
            />
            <div className="flex items-center justify-end gap-gutter-sm">
              <button
                type="button"
                onClick={() => setPendingCancelId(null)}
                className="px-4 py-2 rounded-full border border-light-outline-variant text-label-lg"
              >
                Keep Order
              </button>
              <button
                type="button"
                onClick={async () => {
                  await updateOrderStatus(pendingCancelId, 'Cancelled', cancelReason);
                  setPendingCancelId(null);
                }}
                className="px-5 py-2 rounded-full bg-light-error text-light-on-error text-label-lg"
              >
                Cancel Order
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
