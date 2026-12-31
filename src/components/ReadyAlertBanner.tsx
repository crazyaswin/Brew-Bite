import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useStore } from '../context/StoreContext';

export const ReadyAlertBanner: React.FC = () => {
  const { readyAlertOrder, dismissReadyAlert } = useStore();
  const location = useLocation();

  if (!readyAlertOrder || location.pathname.startsWith('/admin')) {
    return null;
  }

  return (
    <div
      role="alert"
      aria-live="assertive"
      className="fixed top-3 inset-x-3 z-50 max-w-xl mx-auto rounded-xl bg-success text-on-success p-gutter-md shadow-xl border border-success-container/40 flex items-center justify-between gap-gutter-md anim-pop"
    >
      <div className="flex items-center gap-gutter-sm min-w-0">
        <div className="w-10 h-10 rounded-full bg-success-container text-on-success-container flex items-center justify-center shrink-0">
          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
            notifications_active
          </span>
        </div>
        <div className="min-w-0">
          <p className="font-title text-title-md leading-tight">
            Order <span className="font-mono">{readyAlertOrder.id}</span> is Ready!
          </p>
          <p className="font-body text-body-sm opacity-90 truncate">
            Please collect your order at the counter.
          </p>
        </div>
      </div>

      <div className="flex items-center gap-gutter-xs shrink-0">
        <Link
          to={`/order-success/${encodeURIComponent(readyAlertOrder.id)}`}
          onClick={dismissReadyAlert}
          className="px-3.5 py-1.5 rounded-full bg-on-success text-success font-body text-label-md"
        >
          View
        </Link>
        <button
          type="button"
          onClick={dismissReadyAlert}
          aria-label="Dismiss notification"
          className="w-8 h-8 rounded-full hover:bg-on-success/15 flex items-center justify-center"
        >
          <span className="material-symbols-outlined text-title-md">close</span>
        </button>
      </div>
    </div>
  );
};
