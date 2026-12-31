import React from 'react';
import { Link } from 'react-router-dom';
import { OrderStatus } from '../data/menuData';
import { useStore } from '../context/StoreContext';
import { BottomNav } from '../components/BottomNav';

function statusBadgeClass(st: OrderStatus): string {
  if (st === 'New Order') return 'bg-orange-container text-on-orange-container';
  if (st === 'Accepted') return 'bg-light-secondary-container text-light-on-secondary-container';
  if (st === 'Preparing') return 'bg-warning-container text-on-warning-container';
  if (st === 'Ready') return 'bg-success-container text-on-success-container';
  if (st === 'Cancelled') return 'bg-light-error-container text-light-on-error-container';
  return 'bg-light-surface-container text-light-on-surface-variant';
}

export const OrderHistory: React.FC = () => {
  const { cafeName, customerOrders, refreshCustomerOrders } = useStore();

  return (
    <div className="min-h-screen max-w-3xl mx-auto flex flex-col pb-24">
      <header className="sticky top-0 z-30 bg-light-surface/95 backdrop-blur-sm border-b border-light-outline-variant/50 px-page-margin py-3 flex items-center justify-between gap-gutter-sm">
        <div className="flex items-center gap-gutter-sm min-w-0">
          <Link
            to="/menu"
            aria-label="Back to Menu"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container text-light-on-surface hover:bg-light-surface-container-high shrink-0"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              arrow_back
            </span>
          </Link>
          <div>
            <h1 className="font-headline text-headline-md text-light-on-surface">
              Your Orders
            </h1>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              {cafeName} &bull; Order History
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={refreshCustomerOrders}
          className="px-3.5 py-1.5 rounded-full bg-light-surface-container text-light-on-surface font-body text-label-md hover:bg-light-surface-container-high"
        >
          Refresh
        </button>
      </header>

      <main className="flex-1 px-page-margin pt-4 flex flex-col gap-gutter-md">
        {customerOrders.length === 0 ? (
          <section className="my-auto py-12 px-6 rounded-xl bg-light-surface-container-low border border-light-outline-variant/40 text-center flex flex-col items-center gap-gutter-md">
            <div className="w-16 h-16 rounded-full bg-light-surface-container flex items-center justify-center text-light-primary">
              <span className="material-symbols-outlined text-display-lg" aria-hidden="true">
                receipt_long
              </span>
            </div>
            <div>
              <h2 className="font-headline text-headline-md text-light-on-surface">
                No orders yet
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant mt-1 max-w-xs mx-auto">
                Your placed orders and live kitchen status updates will appear here.
              </p>
            </div>
            <Link
              to="/menu"
              className="px-6 py-3 rounded-full bg-light-primary text-light-on-primary font-body text-label-lg shadow-sm"
            >
              Explore Menu
            </Link>
          </section>
        ) : (
          customerOrders.map((order) => {
            const displayStatus = order.status === 'New Order' ? 'Order Received' : order.status;
            const dateLabel = order.timestamps?.createdAt
              ? new Date(order.timestamps.createdAt).toLocaleDateString()
              : 'Today';

            return (
              <Link
                key={order.id}
                to={`/order-success/${encodeURIComponent(order.id)}`}
                className="rounded-lg bg-light-surface-container-lowest p-gutter-lg shadow-sm border border-light-outline-variant/40 hover:shadow-md transition-shadow flex flex-col gap-gutter-sm"
              >
                <div className="flex items-start justify-between gap-gutter-sm">
                  <div>
                    <div className="flex items-center gap-gutter-sm flex-wrap">
                      <span className="font-mono text-title-md text-light-primary tabular-nums">
                        {order.id}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full font-body text-label-sm ${statusBadgeClass(
                          order.status
                        )}`}
                      >
                        {displayStatus}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full font-body text-label-sm ${
                          order.paymentStatus === 'Paid'
                            ? 'bg-success-container text-on-success-container'
                            : 'bg-warning-container text-on-warning-container'
                        }`}
                      >
                        {order.paymentStatus === 'Paid'
                          ? `Paid (${order.paymentMethod || 'Counter'})`
                          : 'Payment Pending'}
                      </span>
                    </div>
                    <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
                      {dateLabel} &bull; {order.time}
                      {order.expiresAt
                        ? ` • Valid until ${new Date(order.expiresAt).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}`
                        : ''}
                    </p>
                  </div>
                  <span className="font-mono text-title-md text-light-on-surface tabular-nums">
                    ₹{order.total}
                  </span>
                </div>

                <p className="font-body text-body-sm text-light-on-surface-variant line-clamp-2">
                  {(order.items || [])
                    .map((it) => `${it.name} × ${it.qty}`)
                    .join(', ')}
                </p>

                <div className="flex items-center justify-end text-orange font-body text-label-md">
                  <span>Track Live Status &rarr;</span>
                </div>
              </Link>
            );
          })
        )}
      </main>

      <BottomNav active="orders" />
    </div>
  );
};
