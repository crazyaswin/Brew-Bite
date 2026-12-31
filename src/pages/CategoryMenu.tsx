import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { MenuItem, CartItem } from '../data/menuData';
import { useStore } from '../context/StoreContext';
import { BottomNav } from '../components/BottomNav';
import { CustomizationModal } from '../components/CustomizationModal';

export const CategoryMenu: React.FC = () => {
  const { categories, sections, cartCount, addToCart, menuLoading } = useStore();
  const [searchParams] = useSearchParams();
  const requestedCat = searchParams.get('cat') || 'drinks';

  const activeCategory = useMemo(
    () => categories.find((c) => c.id === requestedCat),
    [categories, requestedCat]
  );

  const visibleSections = useMemo(() => {
    if (!activeCategory || !activeCategory.sectionIds || requestedCat === 'all') {
      return sections;
    }
    // When a specific category is selected (like 'drinks' or 'ice-cream' or 'pizza'),
    // show its relevant sections; if none match, show all sections.
    const matched = sections.filter((s) => activeCategory.sectionIds?.includes(s.id));
    return matched.length > 0 ? matched : sections;
  }, [sections, activeCategory, requestedCat]);

  const [activeTab, setActiveTab] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [custItem, setCustItem] = useState<MenuItem | null>(null);
  const [addedFeedback, setAddedFeedback] = useState<{
    name: string;
    qty: number;
    total: number;
    customs: string[];
  } | null>(null);

  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});

  useEffect(() => {
    if (visibleSections.length > 0) {
      setActiveTab(visibleSections[0].id);
    }
  }, [requestedCat, visibleSections]);

  const filteredSections = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return visibleSections
      .map((sec) => ({
        ...sec,
        items: sec.items.filter(
          (it) =>
            !q ||
            it.name.toLowerCase().includes(q) ||
            it.desc.toLowerCase().includes(q)
        ),
      }))
      .filter((sec) => sec.items.length > 0);
  }, [visibleSections, searchQuery]);

  // Scroll-spy for active tab
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const secId = entry.target.getAttribute('data-sec-id');
            if (secId) setActiveTab(secId);
          }
        }
      },
      { rootMargin: '-180px 0px -60% 0px', threshold: 0.05 }
    );

    Object.values(sectionRefs.current).forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [filteredSections]);

  const handleTabClick = (secId: string) => {
    setActiveTab(secId);
    sectionRefs.current[secId]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const commitToCart = (cartItem: CartItem) => {
    addToCart(cartItem);
    setAddedFeedback({
      name: `${cartItem.name} (${cartItem.orderType})`,
      qty: cartItem.qty,
      total: (cartItem.price + cartItem.unitExtra + cartItem.parcelFee) * cartItem.qty,
      customs: cartItem.customs,
    });
  };

  const headerTitle = activeCategory ? activeCategory.name : 'Full Menu';
  const headerDesc = activeCategory
    ? activeCategory.desc
    : 'Tap any item to customize or add';

  return (
    <div className="min-h-screen max-w-3xl mx-auto flex flex-col pb-24">
      {/* Sticky Top Header + Category Tabs */}
      <header className="sticky top-0 z-30 bg-light-surface/95 backdrop-blur-sm border-b border-light-outline-variant/50">
        <div className="px-page-margin pt-3 pb-2 flex items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm min-w-0">
            <Link
              to="/menu"
              aria-label="Back to Main Menu"
              className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container text-light-on-surface hover:bg-light-surface-container-high shrink-0"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                arrow_back
              </span>
            </Link>
            <div className="min-w-0">
              <h1 className="font-headline text-headline-md text-light-on-surface truncate">
                {headerTitle}
              </h1>
              <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                {headerDesc}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-gutter-sm shrink-0">
            {requestedCat !== 'all' && (
              <Link
                to="/category?cat=all"
                className="px-3 py-1.5 rounded-full bg-light-surface-container text-light-on-surface-variant font-body text-label-md hover:bg-light-surface-container-high"
              >
                All Menu
              </Link>
            )}
            <Link
              to="/cart"
              aria-label="Open Cart"
              className="relative inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container text-light-on-surface hover:bg-light-surface-container-high shrink-0"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                shopping_bag
              </span>
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1 rounded-full bg-orange text-on-orange font-mono text-label-sm flex items-center justify-center tabular-nums">
                  {cartCount}
                </span>
              )}
            </Link>
          </div>
        </div>

        {/* Search within menu */}
        <div className="px-page-margin pb-2.5">
          <label htmlFor="cat-search" className="sr-only">
            Search within menu
          </label>
          <div className="relative flex items-center">
            <span
              className="material-symbols-outlined text-title-md text-light-on-surface-variant absolute left-3.5 pointer-events-none"
              aria-hidden="true"
            >
              search
            </span>
            <input
              id="cat-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search inside ${headerTitle}...`}
              className="w-full pl-10 pr-4 py-2 rounded-full bg-light-surface-container-lowest border border-light-outline-variant/70 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:border-light-primary focus-visible:ring-2 focus-visible:ring-light-primary"
            />
          </div>
        </div>

        {/* Horizontal Scrollable Subsection Tab Navigation */}
        {visibleSections.length > 1 && (
          <div className="px-page-margin pb-2.5">
            <div
              role="tablist"
              aria-label="Menu sections"
              className="flex items-center gap-gutter-sm overflow-x-auto no-scrollbar"
            >
              {visibleSections.map((sec) => {
                const isSelected = activeTab === sec.id;
                return (
                  <button
                    key={sec.id}
                    role="tab"
                    type="button"
                    aria-selected={isSelected}
                    onClick={() => handleTabClick(sec.id)}
                    className={`shrink-0 px-4 py-1.5 rounded-full font-body text-label-lg transition-colors duration-state-change ${
                      isSelected
                        ? 'bg-light-primary text-light-on-primary'
                        : 'bg-light-surface-container text-light-on-surface-variant hover:bg-light-surface-container-high'
                    }`}
                  >
                    <span>{sec.title}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </header>

      {/* Scrollable Section-Based Product Listing */}
      <main className="flex-1 px-page-margin pt-4 flex flex-col gap-section">
        {menuLoading ? (
          <div className="py-12 text-center text-light-on-surface-variant font-body text-body-md">
            Loading fresh menu...
          </div>
        ) : filteredSections.length > 0 ? (
          filteredSections.map((sec) => (
            <section
              key={sec.id}
              id={`sec-${sec.id}`}
              data-sec-id={sec.id}
              ref={(el) => {
                sectionRefs.current[sec.id] = el;
              }}
              className="scroll-mt-40 flex flex-col gap-gutter-md"
            >
              <div className="flex items-baseline justify-between border-b border-light-outline-variant/40 pb-1.5">
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  {sec.title}
                </h2>
                <span className="font-mono text-label-md text-light-on-surface-variant tabular-nums">
                  {sec.items.length} items
                </span>
              </div>

              <div className="grid grid-cols-1 gap-gutter-md">
                {sec.items.map((it) => (
                  <article
                    key={it.id}
                    className="rounded-lg bg-light-surface-container-lowest p-gutter-md shadow-sm border border-light-outline-variant/40 flex items-center gap-gutter-md"
                  >
                    <div className="flex-1 min-w-0 flex flex-col gap-1.5">
                      <div className="flex items-center gap-gutter-xs flex-wrap">
                        {it.veg ? (
                          <span
                            className="inline-flex items-center justify-center w-4 h-4 rounded-sm border border-success shrink-0"
                            title="Vegetarian"
                          >
                            <span className="w-2 h-2 rounded-full bg-success" />
                          </span>
                        ) : (
                          <span
                            className="inline-flex items-center justify-center w-4 h-4 rounded-sm border border-light-error shrink-0"
                            title="Non-Vegetarian"
                          >
                            <span className="w-2 h-2 rounded-full bg-light-error" />
                          </span>
                        )}
                        {it.bestseller && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-orange-container text-on-orange-container font-body text-label-sm">
                            Bestseller
                          </span>
                        )}
                        {it.parcelEligible === false ? (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-light-surface-container text-light-on-surface-variant font-body text-label-sm">
                            Dine-In Only
                          </span>
                        ) : (
                          it.parcelCharge ? (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-light-surface-container text-light-on-surface-variant font-body text-label-sm">
                              Parcel +₹{it.parcelCharge}
                            </span>
                          ) : null
                        )}
                      </div>

                      <h3 className="font-title text-title-md text-light-on-surface">
                        {it.name}
                      </h3>
                      <p className="font-body text-body-sm text-light-on-surface-variant line-clamp-2">
                        {it.desc}
                      </p>

                      <div className="flex items-center justify-between pt-1">
                        <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                          ₹{it.price}
                        </span>
                        {it.available ? (
                          <button
                            type="button"
                            onClick={() =>
                              it.groups.length > 0 || it.parcelEligible !== false
                                ? setCustItem(it)
                                : commitToCart({
                                    id: it.id,
                                    name: it.name,
                                    price: it.price,
                                    qty: 1,
                                    img: it.img,
                                    orderType: 'Dine-In',
                                    parcelFee: 0,
                                    selectedOptions: [],
                                    customs: [],
                                    unitExtra: 0,
                                  })
                            }
                            className="inline-flex items-center gap-1 px-4 py-1.5 rounded-full bg-orange-container text-on-orange-container hover:bg-light-secondary-container active:scale-95 transition-transform duration-state-change font-body text-label-lg"
                          >
                            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                              add
                            </span>
                            <span>{it.groups.length > 0 ? 'Customize' : 'Add'}</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled
                            className="px-3.5 py-1.5 rounded-full bg-light-surface-container text-light-on-surface-variant font-body text-label-md opacity-60 cursor-not-allowed"
                          >
                            Sold Out
                          </button>
                        )}
                      </div>
                    </div>

                    <img
                      src={it.img}
                      alt={it.name}
                      className="w-24 h-24 rounded-md object-cover shrink-0 bg-light-surface-container"
                    />
                  </article>
                ))}
              </div>
            </section>
          ))
        ) : (
          <div className="rounded-lg bg-light-surface-container-low p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
            <span
              className="material-symbols-outlined text-headline-lg text-light-on-surface-variant"
              aria-hidden="true"
            >
              search_off
            </span>
            <p className="font-title text-title-md text-light-on-surface">No matching items</p>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Try clearing your search or viewing{' '}
              <Link to="/category?cat=all" className="text-orange underline">
                All Menu
              </Link>
              .
            </p>
          </div>
        )}
      </main>

      {/* Product Customization Modal */}
      {custItem && (
        <CustomizationModal
          item={custItem}
          onClose={() => setCustItem(null)}
          onConfirm={(cartItem) => {
            setCustItem(null);
            commitToCart(cartItem);
          }}
        />
      )}

      {/* Add to Cart Confirmation & Continue Shopping Dialog */}
      {addedFeedback && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="added-title"
          className="fixed inset-0 z-50 bg-charcoal/50 flex items-center justify-center p-4"
        >
          <div className="w-full max-w-sm rounded-xl bg-light-surface-container-lowest text-light-on-surface p-gutter-xl shadow-xl border border-light-outline-variant/40 flex flex-col items-center text-center gap-gutter-md">
            <div className="w-12 h-12 rounded-full bg-success-container text-on-success-container flex items-center justify-center">
              <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                check_circle
              </span>
            </div>
            <div>
              <h2 id="added-title" className="font-headline text-headline-md text-light-on-surface">
                Added to your cart!
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant mt-1">
                {addedFeedback.name} &times; {addedFeedback.qty} &bull; ₹{addedFeedback.total}
              </p>
              <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
                {addedFeedback.customs.length > 0
                  ? addedFeedback.customs.join(', ')
                  : 'Standard preparation'}
              </p>
            </div>
            <p className="font-title text-title-md text-light-on-surface">
              Would you like to try something else?
            </p>
            <div className="w-full flex flex-col gap-gutter-sm">
              <button
                type="button"
                onClick={() => setAddedFeedback(null)}
                className="w-full px-5 py-3 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-body text-label-lg hover:bg-light-surface-container"
              >
                Explore More Items
              </button>
              <Link
                to="/cart"
                className="w-full inline-flex items-center justify-center gap-gutter-xs px-5 py-3 rounded-full bg-light-primary text-light-on-primary font-body text-label-lg shadow-sm"
              >
                <span>Go to Cart</span>
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  arrow_forward
                </span>
              </Link>
            </div>
          </div>
        </div>
      )}

      <BottomNav active="menu" />
    </div>
  );
};
