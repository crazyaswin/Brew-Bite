import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { useStore } from '../context/StoreContext';
import { BottomNav } from '../components/BottomNav';
import { requestOrderNotificationPermission } from '../utils/orderAlerts';

export const OrderSuccess: React.FC = () => {
  const { orderId } = useParams<{ orderId?: string }>();
  const { cafeName, lastOrder, customerOrders, refreshCustomerOrders } = useStore();
  const [notifPerm, setNotifPerm] = useState<string>(() =>
    typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'unsupported'
  );

  const order =
    (orderId ? customerOrders.find((o) => o.id === orderId) : null) ||
    (lastOrder ? customerOrders.find((o) => o.id === lastOrder.id) || lastOrder : null) ||
    customerOrders[0] ||
    null;

  if (!order) {
    return (
      <div className="min-h-screen max-w-3xl mx-auto flex flex-col pb-24">
        <header className="px-page-margin pt-4 pb-2 flex items-center justify-between">
          <div className="flex items-center gap-gutter-sm">
            <div className="w-9 h-9 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center">
              <span
                className="material-symbols-outlined text-title-md"
                style={{ fontVariationSettings: "'FILL' 1" }}
                aria-hidden="true"
              >
                local_cafe
              </span>
            </div>
            <span className="font-headline text-title-lg text-light-on-surface">
              {cafeName}
            </span>
          </div>
          <Link
            to="/admin"
            className="px-3.5 py-1.5 rounded-full bg-light-surface-container text-light-on-surface-variant font-body text-label-md hover:bg-light-surface-container-high"
          >
            Staff View
          </Link>
        </header>

        <main className="flex-1 px-page-margin flex flex-col items-center justify-center text-center gap-gutter-md">
          <div className="w-16 h-16 rounded-full bg-light-surface-container flex items-center justify-center text-light-primary">
            <span className="material-symbols-outlined text-display-lg" aria-hidden="true">
              receipt_long
            </span>
          </div>
          <h1 className="font-headline text-headline-md text-light-on-surface">
            No active order found
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant max-w-xs">
            Place an order from the menu to track it live here.
          </p>
          <Link
            to="/menu"
            className="px-6 py-3 rounded-full bg-light-primary text-light-on-primary font-body text-label-lg"
          >
            Explore Menu
          </Link>
        </main>

        <BottomNav active="orders" />
      </div>
    );
  }

  const displayStatus = order.status === 'New Order' ? 'Order Received' : order.status;
  const isCancelled = order.status === 'Cancelled';
  const isExpired = order.expiresAt ? Date.now() > new Date(order.expiresAt).getTime() : false;
  const validUntilText = order.expiresAt
    ? new Date(order.expiresAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : null;

  const isAccepted = ['Accepted', 'Preparing', 'Ready', 'Completed'].includes(order.status);
  const isPreparing = ['Preparing', 'Ready', 'Completed'].includes(order.status);
  const isReady = ['Ready', 'Completed'].includes(order.status);

  const stepCircleClass = (active: boolean) =>
    `w-8 h-8 rounded-full flex items-center justify-center ${
      active
        ? 'bg-light-primary text-light-on-primary'
        : 'bg-light-surface-container text-light-on-surface'
    }`;

  return (
    <div className="min-h-screen max-w-3xl mx-auto flex flex-col pb-24">
      <header className="px-page-margin pt-4 pb-2 flex items-center justify-between">
        <div className="flex items-center gap-gutter-sm">
          <div className="w-9 h-9 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center">
            <span
              className="material-symbols-outlined text-title-md"
              style={{ fontVariationSettings: "'FILL' 1" }}
              aria-hidden="true"
            >
              local_cafe
            </span>
          </div>
          <span className="font-headline text-title-lg text-light-on-surface">
            {cafeName}
          </span>
        </div>
        <div className="flex items-center gap-gutter-sm">
          <Link
            to="/orders"
            className="px-3.5 py-1.5 rounded-full bg-light-surface-container text-light-on-surface font-body text-label-md hover:bg-light-surface-container-high"
          >
            All Orders
          </Link>
          <Link
            to="/admin"
            className="px-3.5 py-1.5 rounded-full bg-light-surface-container text-light-on-surface-variant font-body text-label-md hover:bg-light-surface-container-high"
          >
            Staff View
          </Link>
        </div>
      </header>

      <main className="flex-1 px-page-margin pt-4 flex flex-col gap-gutter-lg">
        {/* Success Hero */}
        <section className="rounded-xl bg-light-surface-container-lowest p-gutter-xl shadow-sm border border-light-outline-variant/40 text-center flex flex-col items-center gap-gutter-md">
          <div
            className={`anim-pop w-16 h-16 rounded-full flex items-center justify-center ${
              isCancelled
                ? 'bg-light-error-container text-light-on-error-container'
                : 'bg-success-container text-on-success-container'
            }`}
          >
            <span
              className="material-symbols-outlined text-display-lg"
              style={{ fontVariationSettings: "'FILL' 1" }}
              aria-hidden="true"
            >
              {isCancelled ? 'cancel' : 'check_circle'}
            </span>
          </div>

          <div>
            <h1 className="font-headline text-headline-md text-light-on-surface text-balance">
              {isCancelled
                ? 'This order was cancelled'
                : 'Your order has been placed successfully!'}
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant mt-1">
              {isCancelled
                ? order.cancelReason || 'Please check with our staff for assistance.'
                : 'Show this code or QR to staff. Live updates appear automatically.'}
            </p>
            {!isCancelled && typeof window !== 'undefined' && !window.isSecureContext && (
              <p className="mt-2 font-body text-body-sm text-light-on-surface-variant bg-light-surface-container-low px-3 py-1.5 rounded-lg">
                Note: Mobile OS push notifications &amp; vibration require HTTPS (in-app alert &amp; chime are active).
              </p>
            )}
            {!isCancelled && typeof window !== 'undefined' && window.isSecureContext && notifPerm === 'default' && (
              <button
                type="button"
                onClick={async () => {
                  const res = await requestOrderNotificationPermission();
                  setNotifPerm(res);
                }}
                className="mt-2 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-orange-container text-on-orange-container font-body text-label-md"
              >
                <span className="material-symbols-outlined text-title-md">notifications_active</span>
                <span>Enable Order Ready Alerts</span>
              </button>
            )}
          </div>

          {/* Left: Order Code + 12h Validity | Right: Scannable QR Code */}
          <div className="w-full rounded-lg bg-light-surface-container-low border border-light-outline-variant/60 p-gutter-lg flex flex-col sm:flex-row items-center justify-between gap-gutter-md">
            <div className="flex-1 flex flex-col items-center sm:items-start text-center sm:text-left gap-1">
              <span className="font-body text-label-sm text-light-on-surface-variant uppercase tracking-wider">
                Show this Order Code to Staff
              </span>
              <span className="font-mono text-display-lg-mobile sm:text-display-lg text-light-primary tabular-nums tracking-widest">
                {order.id}
              </span>
              <div className="flex items-center gap-gutter-sm mt-1 text-body-sm text-light-on-surface-variant flex-wrap justify-center sm:justify-start">
                <span className="font-mono tabular-nums">Ordered {order.time}</span>
                {validUntilText && (
                  <>
                    <span>&bull;</span>
                    <span
                      className={`font-body font-semibold ${
                        isExpired ? 'text-light-error' : 'text-success'
                      }`}
                    >
                      {isExpired
                        ? 'Code Expired (12h limit)'
                        : `Valid 12 hrs (until ${validUntilText})`}
                    </span>
                  </>
                )}
              </div>
            </div>

            <div className="shrink-0 bg-white p-2.5 rounded-lg border border-light-outline-variant/50 shadow-sm flex flex-col items-center gap-1">
              <QRCodeSVG
                value={order.id}
                size={96}
                bgColor="#FFFFFF"
                fgColor="#31170A"
                level="M"
              />
              <span className="font-mono text-[11px] text-light-on-surface-variant">
                Scan QR
              </span>
            </div>
          </div>

          {/* Live Status Pill */}
          <div
            className={`inline-flex items-center gap-gutter-xs px-4 py-1.5 rounded-full ${
              isCancelled
                ? 'bg-light-error-container text-light-on-error-container'
                : 'bg-orange-container text-on-orange-container'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${isCancelled ? 'bg-light-error' : 'bg-orange'}`}
            />
            <span className="font-body text-label-lg">{displayStatus}</span>
          </div>
        </section>

        {/* Live Order Progress Tracker */}
        {!isCancelled && (
          <section className="rounded-lg bg-light-surface-container-lowest p-gutter-lg shadow-sm border border-light-outline-variant/40 flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <h2 className="font-title text-title-lg text-light-on-surface">Live Order Status</h2>
              <button
                type="button"
                onClick={refreshCustomerOrders}
                className="font-body text-label-md text-orange hover:underline"
              >
                Sync Now
              </button>
            </div>

            <ol className="grid grid-cols-4 gap-gutter-sm text-center">
              <li className="flex flex-col items-center gap-1">
                <span className={stepCircleClass(true)}>
                  <span className="material-symbols-outlined text-title-md">receipt</span>
                </span>
                <span className="font-body text-label-sm text-light-on-surface">Received</span>
              </li>
              <li className="flex flex-col items-center gap-1">
                <span className={stepCircleClass(isAccepted)}>
                  <span className="material-symbols-outlined text-title-md">thumb_up</span>
                </span>
                <span
                  className={`font-body text-label-sm ${
                    isAccepted ? 'text-light-on-surface' : 'text-light-on-surface-variant'
                  }`}
                >
                  Accepted
                </span>
              </li>
              <li className="flex flex-col items-center gap-1">
                <span className={stepCircleClass(isPreparing)}>
                  <span className="material-symbols-outlined text-title-md">skillet</span>
                </span>
                <span
                  className={`font-body text-label-sm ${
                    isPreparing ? 'text-light-on-surface' : 'text-light-on-surface-variant'
                  }`}
                >
                  Preparing
                </span>
              </li>
              <li className="flex flex-col items-center gap-1">
                <span className={stepCircleClass(isReady)}>
                  <span className="material-symbols-outlined text-title-md">room_service</span>
                </span>
                <span
                  className={`font-body text-label-sm ${
                    isReady ? 'text-light-on-surface' : 'text-light-on-surface-variant'
                  }`}
                >
                  Ready
                </span>
              </li>
            </ol>
          </section>
        )}

        {/* Ordered Items Summary */}
        <section className="rounded-lg bg-light-surface-container-lowest p-gutter-lg shadow-sm border border-light-outline-variant/40 flex flex-col gap-gutter-md">
          <h2 className="font-title text-title-lg text-light-on-surface">Ordered Items</h2>
          <div className="flex flex-col gap-gutter-sm">
            {(order.items || []).map((it, idx) => {
              const rowPrice =
                (it.price + (it.unitExtra || 0) + (it.parcelFee || 0)) * it.qty;
              return (
                <div
                  key={`${it.name}-${idx}`}
                  className="flex items-start justify-between gap-gutter-sm"
                >
                  <div>
                    <p className="font-title text-title-md text-light-on-surface">
                      {it.name} &times; {it.qty}{' '}
                      {it.orderType && (
                        <span className="font-body text-label-sm text-orange">
                          ({it.orderType === 'Parcel' ? `Parcel +₹${it.parcelFee || 0}` : 'Dine-In'})
                        </span>
                      )}
                    </p>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      {it.customs && it.customs.length > 0 ? it.customs.join(', ') : 'Standard'}
                    </p>
                  </div>
                  <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                    ₹{rowPrice}
                  </span>
                </div>
              );
            })}
          </div>
          {order.tax !== undefined && (
            <div className="border-t border-light-outline-variant/30 pt-2 flex items-center justify-between text-body-sm text-light-on-surface-variant">
              <span>Taxes (GST)</span>
              <span className="font-mono tabular-nums">₹{order.tax}</span>
            </div>
          )}
          <div className="border-t border-light-outline-variant/50 pt-3 flex items-center justify-between">
            <div>
              <span className="font-title text-title-md text-light-on-surface block">
                Total {order.paymentStatus === 'Paid' ? '(Paid)' : 'Payable at Counter'}
              </span>
              <span className="font-body text-body-sm text-light-on-surface-variant">
                Payment: {order.paymentStatus === 'Paid' ? `Paid via ${order.paymentMethod || 'Counter'}` : 'Pending'}
              </span>
            </div>
            <span className="font-mono text-title-lg text-light-primary tabular-nums">
              ₹{order.total}
            </span>
          </div>
        </section>

        <Link
          to="/menu"
          className="w-full inline-flex items-center justify-center gap-gutter-sm px-6 py-3.5 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-body text-label-lg hover:bg-light-surface-container"
        >
          <span>Order More Items</span>
        </Link>
      </main>

      <BottomNav active="orders" />
    </div>
  );
};
