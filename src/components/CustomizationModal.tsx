import React, { useState, useEffect } from 'react';
import { MenuItem, CartItem } from '../data/menuData';

interface CustomizationModalProps {
  item: MenuItem;
  initialQty?: number;
  initialOrderType?: 'Dine-In' | 'Parcel';
  initialSelectedOptions?: string[];
  initialNote?: string;
  submitLabel?: string;
  onClose: () => void;
  onConfirm: (cartItem: CartItem) => void;
}

export const CustomizationModal: React.FC<CustomizationModalProps> = ({
  item,
  initialQty = 1,
  initialOrderType,
  initialSelectedOptions,
  initialNote = '',
  submitLabel,
  onClose,
  onConfirm,
}) => {
  const isParcelEligible = item.parcelEligible !== false;
  const parcelChargeAmt = isParcelEligible ? item.parcelCharge || 0 : 0;

  const [qty, setQty] = useState<number>(initialQty);
  const [note, setNote] = useState<string>(initialNote);
  const [orderType, setOrderType] = useState<'Dine-In' | 'Parcel' | null>(() => {
    if (!isParcelEligible) return 'Dine-In';
    return initialOrderType || null;
  });
  const [selections, setSelections] = useState<Record<string, string[]>>({});
  const [showRequiredHint, setShowRequiredHint] = useState(false);

  useEffect(() => {
    const init: Record<string, string[]> = {};
    (item.groups || []).forEach((g) => {
      if (initialSelectedOptions && initialSelectedOptions.length > 0) {
        const optLabels = g.options.map((o) => o.label);
        init[g.id] = initialSelectedOptions.filter((lbl) => optLabels.includes(lbl));
      } else {
        init[g.id] = [];
      }
    });
    setSelections(init);
    setQty(initialQty);
    setNote(initialNote);
    setOrderType(!isParcelEligible ? 'Dine-In' : initialOrderType || null);
    setShowRequiredHint(false);
  }, [item, initialQty, initialOrderType, initialSelectedOptions, initialNote, isParcelEligible]);

  const missingRequiredGroups = (item.groups || []).filter(
    (g) => g.required && (!selections[g.id] || selections[g.id].length === 0)
  );
  const missingOrderType = isParcelEligible && orderType === null;
  const allRequiredMet = missingRequiredGroups.length === 0 && !missingOrderType;

  let unitExtra = 0;
  (item.groups || []).forEach((g) => {
    const sel = selections[g.id] || [];
    g.options.forEach((opt) => {
      if (sel.includes(opt.label)) unitExtra += opt.price;
    });
  });

  const parcelFee = orderType === 'Parcel' && isParcelEligible ? parcelChargeAmt : 0;
  const modalTotal = (item.price + unitExtra + parcelFee) * qty;

  const toggleOption = (groupId: string, type: 'single' | 'multi', optLabel: string) => {
    setSelections((prev) => {
      if (type === 'single') {
        return { ...prev, [groupId]: [optLabel] };
      }
      const arr = prev[groupId] || [];
      const exists = arr.includes(optLabel);
      return {
        ...prev,
        [groupId]: exists ? arr.filter((x) => x !== optLabel) : [...arr, optLabel],
      };
    });
  };

  const handleConfirm = () => {
    if (!allRequiredMet || !orderType) {
      setShowRequiredHint(true);
      return;
    }
    const selectedOptions: string[] = [];
    const customsList: string[] = [];
    (item.groups || []).forEach((g) => {
      const sel = selections[g.id] || [];
      g.options.forEach((opt) => {
        if (sel.includes(opt.label)) {
          selectedOptions.push(opt.label);
          customsList.push(opt.price > 0 ? `${opt.label} (+₹${opt.price})` : opt.label);
        }
      });
    });

    const trimmedNote = note.trim();
    if (trimmedNote) {
      customsList.push(`Note: ${trimmedNote}`);
    }

    onConfirm({
      id: item.id,
      name: item.name,
      price: item.price,
      qty,
      img: item.img,
      orderType,
      parcelFee,
      selectedOptions,
      customs: customsList,
      unitExtra,
      note: trimmedNote || undefined,
    });
  };

  const missingLabels = [
    ...(missingOrderType ? ['Dine-In / Parcel'] : []),
    ...missingRequiredGroups.map((g) => g.label),
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cust-title"
      className="fixed inset-0 z-50 bg-charcoal/60 flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <div className="w-full max-w-md rounded-t-xl sm:rounded-xl bg-light-surface-container-lowest text-light-on-surface shadow-xl border border-light-outline-variant/40 flex flex-col max-h-[85vh]">
        {/* Modal Header */}
        <header className="flex items-start gap-gutter-md p-gutter-lg border-b border-light-outline-variant/50">
          <img
            src={item.img}
            alt={item.name}
            className="w-16 h-16 rounded-md object-cover shrink-0 bg-light-surface-container"
          />
          <div className="flex-1 min-w-0">
            <h2 id="cust-title" className="font-headline text-headline-md text-light-on-surface">
              {item.name}
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              {item.question || `Customize your ${item.name}`}
            </p>
            <p className="font-mono text-mono-md text-light-primary tabular-nums mt-0.5">
              Base: ₹{item.price}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close customization"
            className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container text-light-on-surface shrink-0"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </header>

        {/* Dynamic Customization Groups */}
        <div className="flex-1 overflow-y-auto p-gutter-lg flex flex-col gap-gutter-lg">
          {/* Dine-In or Parcel Selection */}
          <div className="flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between">
              <span className="font-title text-title-md text-light-on-surface">
                Serving Preference
              </span>
              {isParcelEligible ? (
                <span
                  className={`px-2 py-0.5 rounded-full font-body text-label-sm ${
                    showRequiredHint && missingOrderType
                      ? 'bg-light-error-container text-light-on-error-container'
                      : 'bg-orange-container text-on-orange-container'
                  }`}
                >
                  {showRequiredHint && missingOrderType ? 'Please select one' : 'Required'}
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded-full bg-light-surface-container text-light-on-surface-variant font-body text-label-sm">
                  Dine-In Only
                </span>
              )}
            </div>

            {isParcelEligible ? (
              <div className="grid grid-cols-2 gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => setOrderType('Dine-In')}
                  className={`px-3.5 py-2.5 rounded-xl border text-label-md flex items-center justify-center gap-1.5 transition-colors duration-state-change ${
                    orderType === 'Dine-In'
                      ? 'bg-light-primary text-light-on-primary border-light-primary'
                      : 'bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant hover:bg-light-surface-container'
                  }`}
                >
                  <span className="material-symbols-outlined text-title-md">restaurant</span>
                  <span>Dine-In</span>
                </button>
                <button
                  type="button"
                  onClick={() => setOrderType('Parcel')}
                  className={`px-3.5 py-2.5 rounded-xl border text-label-md flex items-center justify-center gap-1.5 transition-colors duration-state-change ${
                    orderType === 'Parcel'
                      ? 'bg-light-primary text-light-on-primary border-light-primary'
                      : 'bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant hover:bg-light-surface-container'
                  }`}
                >
                  <span className="material-symbols-outlined text-title-md">takeout_dining</span>
                  <span>
                    Parcel {parcelChargeAmt > 0 ? `(+₹${parcelChargeAmt})` : ''}
                  </span>
                </button>
              </div>
            ) : (
              <p className="font-body text-body-sm text-light-on-surface-variant bg-light-surface-container-low px-3 py-2 rounded-lg">
                This item is served fresh for Dine-In only (not available for parcel).
              </p>
            )}
          </div>

          {(item.groups || []).map((g) => {
            const sel = selections[g.id] || [];
            const isMissing = g.required && sel.length === 0;
            return (
              <div key={g.id} className="flex flex-col gap-gutter-sm">
                <div className="flex items-center justify-between">
                  <span className="font-title text-title-md text-light-on-surface">
                    {g.label}
                  </span>
                  {g.required ? (
                    <span
                      className={`px-2 py-0.5 rounded-full font-body text-label-sm ${
                        showRequiredHint && isMissing
                          ? 'bg-light-error-container text-light-on-error-container'
                          : 'bg-orange-container text-on-orange-container'
                      }`}
                    >
                      {showRequiredHint && isMissing ? 'Please select one' : 'Required'}
                    </span>
                  ) : (
                    <span className="font-body text-label-sm text-light-on-surface-variant">
                      Optional
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap gap-gutter-sm">
                  {g.options.map((opt) => {
                    const isSelected = sel.includes(opt.label);
                    return (
                      <button
                        key={opt.label}
                        type="button"
                        onClick={() => toggleOption(g.id, g.type, opt.label)}
                        className={`px-3.5 py-2 rounded-full border text-label-md transition-colors duration-state-change ${
                          isSelected
                            ? 'bg-light-primary text-light-on-primary border-light-primary'
                            : 'bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant hover:bg-light-surface-container'
                        }`}
                      >
                        {opt.label}
                        {opt.price > 0 ? ` (+₹${opt.price})` : ''}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {/* Structured Special Kitchen Note */}
          <div className="flex flex-col gap-gutter-xs">
            <label
              htmlFor="cust-special-note"
              className="font-title text-title-md text-light-on-surface"
            >
              Special Instructions{' '}
              <span className="font-body text-label-sm text-light-on-surface-variant font-normal">
                (Optional)
              </span>
            </label>
            <input
              id="cust-special-note"
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. Less spicy, serve hot, extra napkins..."
              maxLength={120}
              className="w-full px-3.5 py-2 rounded-md border border-light-outline-variant bg-light-surface text-body-md text-light-on-surface focus:outline-none focus:border-light-primary focus-visible:ring-2 focus-visible:ring-light-primary"
            />
          </div>
        </div>

        {/* Quantity & Confirm Footer */}
        <footer className="p-gutter-lg border-t border-light-outline-variant/50 bg-light-surface-container-low flex flex-col gap-gutter-md rounded-b-xl">
          <div className="flex items-center justify-between">
            <span className="font-title text-title-md text-light-on-surface">Quantity</span>
            <div className="inline-flex items-center gap-gutter-md rounded-full bg-light-surface-container-lowest border border-light-outline-variant px-2 py-1">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="w-8 h-8 rounded-full flex items-center justify-center text-light-on-surface hover:bg-light-surface-container"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  remove
                </span>
              </button>
              <span className="font-mono text-mono-md tabular-nums min-w-[20px] text-center">
                {qty}
              </span>
              <button
                type="button"
                onClick={() => setQty((q) => q + 1)}
                aria-label="Increase quantity"
                className="w-8 h-8 rounded-full flex items-center justify-center text-light-on-surface hover:bg-light-surface-container"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  add
                </span>
              </button>
            </div>
          </div>

          {!allRequiredMet && (
            <p className="font-body text-body-sm text-orange text-center">
              Select {missingLabels.join(' & ')} to continue
            </p>
          )}

          <div className="flex items-center gap-gutter-sm">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-3 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-body text-label-lg"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              className={`flex-1 inline-flex items-center justify-center gap-gutter-sm px-5 py-3 rounded-full font-body text-label-lg shadow-sm transition-colors ${
                allRequiredMet
                  ? 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'
                  : 'bg-light-primary/60 text-light-on-primary cursor-not-allowed'
              }`}
            >
              <span>
                {submitLabel || 'Confirm & Add'} &bull;{' '}
                <span className="font-mono tabular-nums">₹{modalTotal}</span>
              </span>
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
};
