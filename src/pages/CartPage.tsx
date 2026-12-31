import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { BottomNav } from '../components/BottomNav';
import { CustomizationModal } from '../components/CustomizationModal';

export const CartPage: React.FC = () => {
  const {
    cafeName,
    taxRate,
    cart,
    updateCartItem,
    updateCartQty,
    removeCartItem,
    placeOrder,
    findMenuItemById,
  } = useStore();
  const navigate = useNavigate();

  const [step, setStep] = useState<'cart' | 'review'>('cart');
  const [editingIdx, setEditingIdx] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const customTotal = cart.reduce((sum, item) => sum + (item.unitExtra || 0) * item.qty, 0);
  const parcelTotal = cart.reduce((sum, item) => sum + (item.parcelFee || 0) * item.qty, 0);
  const tax = Math.round((subtotal + customTotal + parcelTotal) * taxRate);
  const finalTotal = subtotal + customTotal + parcelTotal + tax;
  const taxPercentLabel = Math.round(taxRate * 100);
  const hasSoldOutItem = cart.some((item) => {
    const m = findMenuItemById(item.id);
    return m ? !m.available : false;
  });

  const handleConfirmOrder = async () => {
    if (cart.length === 0 || submitting) return;
    setSubmitting(true);
    setSubmitError(null);
    const result = await placeOrder();
    setSubmitting(false);

    if (result.error) {
      setSubmitError(result.error);
      return;
    }
    if (result.order) {
      navigate('/order-success');
    }
  };

  const editingCartItem = editingIdx !== null ? cart[editingIdx] : null;
  const editingMenuItem = editingCartItem ? findMenuItemById(editingCartItem.id) : undefined;

  return (
    <div className="min-h-screen max-w-3xl mx-auto flex flex-col pb-24">
      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-light-surface/95 backdrop-blur-sm border-b border-light-outline-variant/50 px-page-margin py-3 flex items-center justify-between gap-gutter-sm">
        <div className="flex items-center gap-gutter-sm min-w-0">
          <Link
            to="/category?cat=all"
            aria-label="Back to Menu"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container text-light-on-surface hover:bg-light-surface-container-high shrink-0"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              arrow_back
            </span>
          </Link>
          <div>
            <h1 className="font-headline text-headline-md text-light-on-surface">
              {step === 'cart' ? 'Your Cart' : 'Review Order'}
            </h1>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              {cafeName} &bull; Dine-In Order
            </p>
          </div>
        </div>

        <Link
          to="/category?cat=all"
          className="px-3.5 py-1.5 rounded-full bg-light-surface-container text-light-on-surface font-body text-label-md hover:bg-light-surface-container-high"
        >
          <span>+ Add More</span>
        </Link>
      </header>

      {/* STEP 1: CART VIEW */}
      {(step === 'cart' || cart.length === 0) && (
        <main className="flex-1 px-page-margin pt-4 flex flex-col gap-gutter-lg">
          {cart.length === 0 ? (
            <section className="my-auto py-12 px-6 rounded-xl bg-light-surface-container-low border border-light-outline-variant/40 text-center flex flex-col items-center gap-gutter-md">
              <div className="w-16 h-16 rounded-full bg-light-surface-container flex items-center justify-center text-light-primary">
                <span className="material-symbols-outlined text-display-lg" aria-hidden="true">
                  shopping_bag
                </span>
              </div>
              <div>
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  Your cart is empty
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant mt-1 max-w-xs mx-auto">
                  Looks like you haven&apos;t added any fresh juices, shakes, or bites yet.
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
            <>
              <div className="flex flex-col gap-gutter-md">
                {cart.map((item, idx) => {
                  const unitPrice = item.price + (item.unitExtra || 0) + (item.parcelFee || 0);
                  const rowTotal = unitPrice * item.qty;
                  const menuMatch = findMenuItemById(item.id);
                  const isSoldOut = menuMatch ? !menuMatch.available : false;
                  const customsText =
                    item.customs && item.customs.length > 0
                      ? item.customs.join(' • ')
                      : 'Standard preparation';

                  return (
                    <article
                      key={`${item.id}-${idx}`}
                      className={`rounded-lg bg-light-surface-container-lowest p-gutter-md shadow-sm border flex gap-gutter-md items-start ${
                        isSoldOut ? 'border-light-error/70 opacity-85' : 'border-light-outline-variant/40'
                      }`}
                    >
                      <img
                        src={item.img}
                        alt={item.name}
                        className="w-20 h-20 rounded-md object-cover shrink-0 bg-light-surface-container"
                      />
                      <div className="flex-1 min-w-0 flex flex-col gap-1">
                        <div className="flex items-start justify-between gap-gutter-sm">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <h3 className="font-title text-title-md text-light-on-surface">
                              {item.name}
                            </h3>
                            <span
                              className={`px-2 py-0.5 rounded-full font-body text-label-sm ${
                                item.orderType === 'Parcel'
                                  ? 'bg-orange-container text-on-orange-container'
                                  : 'bg-light-surface-container text-light-on-surface-variant'
                              }`}
                            >
                              {item.orderType === 'Parcel'
                                ? `Parcel (+₹${item.parcelFee || 0})`
                                : 'Dine-In'}
                            </span>
                            {isSoldOut && (
                              <span className="px-2 py-0.5 rounded-full bg-light-error-container text-light-on-error-container font-body text-label-sm">
                                Sold Out
                              </span>
                            )}
                          </div>
                          <span className="font-mono text-mono-md text-light-on-surface tabular-nums shrink-0">
                            ₹{rowTotal}
                          </span>
                        </div>
                        <p className="font-body text-body-sm text-light-on-surface-variant">
                          {customsText}
                        </p>
                        <p className="font-mono text-label-sm text-light-on-surface-variant tabular-nums">
                          ₹{unitPrice} each
                        </p>

                        <div className="flex items-center justify-between pt-2">
                          <div className="inline-flex items-center gap-gutter-sm rounded-full bg-light-surface-container border border-light-outline-variant/60 px-1.5 py-0.5">
                            <button
                              type="button"
                              onClick={() => updateCartQty(idx, -1)}
                              aria-label="Decrease quantity"
                              className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-light-surface-container-high"
                            >
                              <span className="material-symbols-outlined text-title-md">
                                remove
                              </span>
                            </button>
                            <span className="font-mono text-mono-md tabular-nums min-w-[18px] text-center">
                              {item.qty}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateCartQty(idx, 1)}
                              aria-label="Increase quantity"
                              className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-light-surface-container-high"
                            >
                              <span className="material-symbols-outlined text-title-md">add</span>
                            </button>
                          </div>

                          <div className="flex items-center gap-gutter-sm">
                            <button
                              type="button"
                              onClick={() => setEditingIdx(idx)}
                              className="font-body text-label-md text-light-primary hover:underline"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => removeCartItem(idx)}
                              className="font-body text-label-md text-light-error hover:underline"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              {/* Cart Summary */}
              <section className="rounded-lg bg-light-surface-container-lowest p-gutter-lg shadow-sm border border-light-outline-variant/40 flex flex-col gap-gutter-sm">
                <h2 className="font-title text-title-lg text-light-on-surface mb-1">
                  Bill Summary
                </h2>
                <div className="flex items-center justify-between text-body-md text-light-on-surface-variant">
                  <span>Items Subtotal</span>
                  <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                    ₹{subtotal}
                  </span>
                </div>
                <div className="flex items-center justify-between text-body-md text-light-on-surface-variant">
                  <span>Customization Charges</span>
                  <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                    ₹{customTotal}
                  </span>
                </div>
                {parcelTotal > 0 && (
                  <div className="flex items-center justify-between text-body-md text-light-on-surface-variant">
                    <span>Parcel Packaging Charges</span>
                    <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                      ₹{parcelTotal}
                    </span>
                  </div>
                )}
                <div className="flex items-center justify-between text-body-md text-light-on-surface-variant">
                  <span>Taxes ({taxPercentLabel}% GST)</span>
                  <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                    ₹{tax}
                  </span>
                </div>
                <div className="border-t border-light-outline-variant/50 pt-3 mt-1 flex items-center justify-between">
                  <span className="font-title text-title-lg text-light-on-surface">
                    Final Total
                  </span>
                  <span className="font-mono text-title-lg text-light-primary tabular-nums">
                    ₹{finalTotal}
                  </span>
                </div>

                {hasSoldOutItem && (
                  <p role="alert" className="mt-2 font-body text-body-sm text-light-error">
                    One or more items in your cart are now Sold Out. Please remove them to proceed.
                  </p>
                )}

                <button
                  type="button"
                  disabled={hasSoldOutItem}
                  onClick={() => {
                    setSubmitError(null);
                    setStep('review');
                  }}
                  className="w-full mt-3 inline-flex items-center justify-center gap-gutter-sm px-6 py-3.5 rounded-full bg-light-primary text-light-on-primary font-body text-label-lg shadow-sm hover:bg-light-primary-container active:scale-95 transition-transform duration-state-change disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span>Proceed to Order Confirmation</span>
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    arrow_forward
                  </span>
                </button>
              </section>
            </>
          )}
        </main>
      )}

      {/* STEP 2: ORDER REVIEW & CONFIRMATION VIEW */}
      {step === 'review' && cart.length > 0 && (
        <main className="flex-1 px-page-margin pt-4 flex flex-col gap-gutter-lg">
          <section className="rounded-lg bg-light-surface-container-lowest p-gutter-lg shadow-sm border border-light-outline-variant/40 flex items-center justify-between">
            <div>
              <span className="font-body text-label-sm text-orange uppercase tracking-wider">
                Dine-In Order
              </span>
              <h2 className="font-headline text-headline-md text-light-on-surface">
                {cafeName}
              </h2>
            </div>
            <div className="px-4 py-2 rounded-full bg-light-surface-container text-light-on-surface font-mono text-mono-md">
              Counter Pickup
            </div>
          </section>

          <section className="rounded-lg bg-light-surface-container-lowest p-gutter-lg shadow-sm border border-light-outline-variant/40 flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between border-b border-light-outline-variant/40 pb-2">
              <h3 className="font-title text-title-lg text-light-on-surface">Order Summary</h3>
              <button
                type="button"
                onClick={() => setStep('cart')}
                className="font-body text-label-md text-orange hover:underline"
              >
                Modify Cart
              </button>
            </div>

            <div className="flex flex-col gap-gutter-md">
              {cart.map((item, idx) => {
                const rowTotal =
                  (item.price + (item.unitExtra || 0) + (item.parcelFee || 0)) * item.qty;
                return (
                  <div
                    key={`rev-${item.id}-${idx}`}
                    className="flex items-start justify-between gap-gutter-sm"
                  >
                    <div>
                      <p className="font-title text-title-md text-light-on-surface">
                        {item.name} &times; {item.qty}{' '}
                        <span className="font-body text-label-sm text-orange">
                          ({item.orderType === 'Parcel' ? `Parcel +₹${item.parcelFee}` : 'Dine-In'})
                        </span>
                      </p>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        {item.customs && item.customs.length > 0
                          ? item.customs.join(', ')
                          : 'Standard'}
                      </p>
                    </div>
                    <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                      ₹{rowTotal}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="border-t border-light-outline-variant/50 pt-3 flex items-center justify-between">
              <span className="font-title text-title-lg text-light-on-surface">
                Final Payable Amount (incl. {taxPercentLabel}% GST)
              </span>
              <span className="font-mono text-headline-md text-light-primary tabular-nums">
                ₹{finalTotal}
              </span>
            </div>
          </section>

          {submitError && (
            <div
              role="alert"
              className="rounded-lg bg-light-error-container text-light-on-error-container p-gutter-md text-body-md"
            >
              {submitError}
            </div>
          )}

          <section className="rounded-lg bg-light-surface-container-low p-gutter-lg border border-light-outline-variant/40 flex flex-col gap-gutter-md text-center">
            <h3 className="font-headline text-headline-md text-light-on-surface">
              Ready to place your order?
            </h3>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Your order goes straight to our kitchen bar. Payment can be settled after dining.
            </p>
            <div className="flex items-center gap-gutter-sm">
              <Link
                to="/menu"
                className="flex-1 px-4 py-3 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-body text-label-lg text-center"
              >
                Back to Menu
              </Link>
              <button
                type="button"
                disabled={submitting}
                onClick={handleConfirmOrder}
                className="flex-1 inline-flex items-center justify-center gap-gutter-xs px-4 py-3 rounded-full bg-light-primary text-light-on-primary font-body text-label-lg shadow-sm hover:bg-light-primary-container active:scale-95 transition-transform duration-state-change disabled:opacity-60"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  check_circle
                </span>
                <span>{submitting ? 'Placing Order...' : 'Confirm Order'}</span>
              </button>
            </div>
          </section>
        </main>
      )}

      {/* Re-open real Product Customization Modal on Edit */}
      {editingIdx !== null && editingCartItem && editingMenuItem && (
        <CustomizationModal
          item={editingMenuItem}
          initialQty={editingCartItem.qty}
          initialOrderType={editingCartItem.orderType}
          initialSelectedOptions={editingCartItem.selectedOptions}
          initialNote={editingCartItem.note || ''}
          submitLabel="Save Changes"
          onClose={() => setEditingIdx(null)}
          onConfirm={(updated) => {
            updateCartItem(editingIdx, updated);
            setEditingIdx(null);
          }}
        />
      )}

      <BottomNav active="cart" />
    </div>
  );
};
