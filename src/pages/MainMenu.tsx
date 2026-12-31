import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { MenuItem } from '../data/menuData';
import { useStore } from '../context/StoreContext';
import { BottomNav } from '../components/BottomNav';
import { CustomizationModal } from '../components/CustomizationModal';

const HERO_REEL_IMAGES = [
  { src: '/images/hero_cafe_spread.jpg', label: 'Cafe Specials' },
  { src: '/images/cat_fresh_juice.jpg', label: 'Fresh Juices' },
  { src: '/images/cat_milkshake.jpg', label: 'Milkshakes' },
  { src: '/images/cat_hot_coffee.jpg', label: 'Hot Coffee' },
  { src: '/images/cat_cold_brew.jpg', label: 'Cold Drinks' },
  { src: '/images/cat_snacks.jpg', label: 'Crispy Snacks' },
  { src: '/images/cat_sandwich.jpg', label: 'Sandwiches' },
  { src: '/images/cat_burger.jpg', label: 'Burgers' },
  { src: '/images/cat_pizza.jpg', label: 'Wood-Fired Pizza' },
  { src: '/images/cat_dessert.jpg', label: 'Desserts & Ice Cream' },
];

export const MainMenu: React.FC = () => {
  const { cafeName, cartCount, categories, sections, addToCart } = useStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [custItem, setCustItem] = useState<MenuItem | null>(null);
  const [addedBanner, setAddedBanner] = useState<string | null>(null);

  const q = searchQuery.trim().toLowerCase();

  const filteredCategories = useMemo(() => {
    if (!q) return categories;
    return categories.filter(
      (c) => c.name.toLowerCase().includes(q) || c.desc.toLowerCase().includes(q)
    );
  }, [categories, q]);

  const matchingItems = useMemo(() => {
    if (!q) return [];
    const results: Array<MenuItem & { sectionTitle: string }> = [];
    sections.forEach((sec) => {
      sec.items.forEach((item) => {
        if (
          item.name.toLowerCase().includes(q) ||
          item.desc.toLowerCase().includes(q)
        ) {
          results.push({ ...item, sectionTitle: sec.title });
        }
      });
    });
    return results;
  }, [sections, q]);

  const handleQuickAdd = (item: MenuItem) => {
    if (!item.available) return;
    if ((item.groups && item.groups.length > 0) || item.parcelEligible !== false) {
      setCustItem(item);
    } else {
      addToCart({
        id: item.id,
        name: item.name,
        price: item.price,
        qty: 1,
        img: item.img,
        orderType: 'Dine-In',
        parcelFee: 0,
        selectedOptions: [],
        customs: [],
        unitExtra: 0,
      });
      setAddedBanner(`${item.name} added to cart`);
      window.setTimeout(() => setAddedBanner(null), 2200);
    }
  };

  return (
    <div className="min-h-screen max-w-3xl mx-auto flex flex-col pb-24">
      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-light-surface/95 backdrop-blur-sm border-b border-light-outline-variant/50 px-page-margin py-3">
        <div className="flex items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-sm min-w-0">
            <Link
              to="/"
              aria-label="Brand Welcome"
              className="w-10 h-10 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center shrink-0"
            >
              <span
                className="material-symbols-outlined text-title-lg"
                style={{ fontVariationSettings: "'FILL' 1" }}
                aria-hidden="true"
              >
                local_cafe
              </span>
            </Link>
            <div className="min-w-0">
              <div className="flex items-center gap-gutter-xs">
                <span className="font-headline text-title-lg text-light-on-surface leading-tight">
                  {cafeName}
                </span>
              </div>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Welcome &bull; Dine-In
              </p>
            </div>
          </div>

          <div className="flex items-center gap-gutter-sm shrink-0">
            <Link
              to="/admin"
              title="Staff Kitchen Portal"
              aria-label="Staff Kitchen Portal"
              className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container text-light-on-surface-variant hover:bg-light-surface-container-high transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                storefront
              </span>
            </Link>
            <Link
              to="/cart"
              aria-label="Open Cart"
              className="relative inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container text-light-on-surface hover:bg-light-surface-container-high transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                shopping_bag
              </span>
              {cartCount > 0 && (
                <span
                  role="status"
                  className="absolute -top-1 -right-1 inline-flex items-center justify-center min-w-[20px] h-5 px-1 rounded-full bg-orange text-on-orange font-mono text-label-sm tabular-nums"
                >
                  {cartCount}
                </span>
              )}
            </Link>
          </div>
        </div>

        {/* Search Bar */}
        <div className="mt-3">
          <label htmlFor="menu-search" className="sr-only">
            Search menu items or categories
          </label>
          <div className="relative flex items-center">
            <span
              className="material-symbols-outlined text-title-md text-light-on-surface-variant absolute left-3.5 pointer-events-none"
              aria-hidden="true"
            >
              search
            </span>
            <input
              id="menu-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search juices, shakes, burgers, pizza..."
              className="w-full pl-10 pr-4 py-2.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant/70 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:border-light-primary focus-visible:ring-2 focus-visible:ring-light-primary"
            />
          </div>
        </div>
      </header>

      {addedBanner && (
        <div className="mx-page-margin mt-3 px-4 py-2 rounded-full bg-success-container text-on-success-container text-label-md text-center">
          {addedBanner}
        </div>
      )}

      <main className="flex-1 px-page-margin pt-4 flex flex-col gap-gutter-xl">
        {/* Welcome Animated Food Showcase Banner (Video-Style Reel) */}
        {!q && (
          <section className="relative rounded-xl overflow-hidden shadow-sm border border-light-outline-variant/40 bg-light-primary-container h-48 sm:h-56">
            <div className="anim-food-reel h-full items-stretch">
              {[...HERO_REEL_IMAGES, ...HERO_REEL_IMAGES].map((slide, idx) => (
                <div key={idx} className="relative w-56 sm:w-64 h-full shrink-0 overflow-hidden">
                  <img
                    src={slide.src}
                    alt={slide.label}
                    loading={idx < 3 ? 'eager' : 'lazy'}
                    decoding="async"
                    className="w-full h-full object-cover opacity-90"
                  />
                  <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full bg-charcoal/65 text-light-on-primary font-body text-label-sm backdrop-blur-xs">
                    {slide.label}
                  </span>
                </div>
              ))}
            </div>
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-charcoal/90 via-charcoal/35 to-transparent flex flex-col justify-end p-gutter-lg">
              <span className="inline-flex items-center gap-gutter-xs self-start px-2.5 py-0.5 rounded-full bg-orange text-on-orange font-body text-label-sm mb-1.5">
                Freshly Made Today
              </span>
              <h1 className="font-headline text-headline-md text-light-on-primary text-balance">
                Good food, good mood!
              </h1>
              <p className="font-body text-body-sm text-light-on-primary/90 text-pretty">
                Explore our freshly prepared menu &amp; customize every bite.
              </p>
            </div>
          </section>
        )}

        {/* Horizontal Quick Category Nav (All 12 categories) */}
        <section aria-label="Quick categories" className="flex flex-col gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm overflow-x-auto no-scrollbar pb-1">
            {categories.map((cat, idx) => (
              <Link
                key={cat.id}
                to={`/category?cat=${encodeURIComponent(cat.id)}`}
                className={
                  idx === 0
                    ? 'shrink-0 inline-flex items-center gap-gutter-xs px-4 py-2 rounded-full bg-light-primary text-light-on-primary font-body text-label-lg'
                    : 'shrink-0 px-4 py-2 rounded-full bg-light-surface-container text-light-on-surface-variant hover:bg-light-surface-container-high font-body text-label-lg transition-colors duration-state-change'
                }
              >
                {idx === 0 && (
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    local_cafe
                  </span>
                )}
                <span>{cat.name}</span>
              </Link>
            ))}
          </div>
        </section>

        {/* Matching Products when searching */}
        {q && matchingItems.length > 0 && (
          <section className="flex flex-col gap-gutter-md">
            <div className="flex items-baseline justify-between">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Matching Items
              </h2>
              <span className="font-body text-label-md text-light-on-surface-variant">
                {matchingItems.length} {matchingItems.length === 1 ? 'item' : 'items'}
              </span>
            </div>
            <div className="grid grid-cols-1 gap-gutter-md">
              {matchingItems.map((it) => (
                <article
                  key={it.id}
                  className="rounded-lg bg-light-surface-container-lowest p-gutter-md shadow-sm border border-light-outline-variant/40 flex items-center gap-gutter-md"
                >
                  <div className="flex-1 min-w-0 flex flex-col gap-1">
                    <span className="font-body text-label-sm text-orange">
                      {it.sectionTitle}
                    </span>
                    <h3 className="font-title text-title-md text-light-on-surface">{it.name}</h3>
                    <p className="font-body text-body-sm text-light-on-surface-variant line-clamp-1">
                      {it.desc}
                    </p>
                    <div className="flex items-center justify-between pt-1">
                      <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                        ₹{it.price}
                      </span>
                      {it.available ? (
                        <button
                          type="button"
                          onClick={() => handleQuickAdd(it)}
                          className="inline-flex items-center gap-1 px-4 py-1.5 rounded-full bg-orange-container text-on-orange-container hover:bg-light-secondary-container font-body text-label-lg"
                        >
                          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                            add
                          </span>
                          <span>{it.groups.length > 0 ? 'Customize' : 'Add'}</span>
                        </button>
                      ) : (
                        <span className="px-3 py-1 rounded-full bg-light-surface-container text-light-on-surface-variant text-label-sm">
                          Sold Out
                        </span>
                      )}
                    </div>
                  </div>
                  <img
                    src={it.img}
                    alt={it.name}
                    className="w-20 h-20 rounded-md object-cover shrink-0 bg-light-surface-container"
                  />
                </article>
              ))}
            </div>
          </section>
        )}

        {/* All Categories Grid */}
        <section className="flex flex-col gap-gutter-md">
          <div className="flex items-baseline justify-between">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Explore Categories
            </h2>
            <span className="font-body text-label-md text-light-on-surface-variant">
              {filteredCategories.length}{' '}
              {filteredCategories.length === 1 ? 'Category' : 'Categories'}
            </span>
          </div>

          {filteredCategories.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-gutter-md items-stretch">
              {filteredCategories.map((c) => (
                <Link
                  key={c.id}
                  to={`/category?cat=${encodeURIComponent(c.id)}`}
                  className="h-full rounded-lg bg-light-surface-container-lowest p-gutter-sm shadow-sm border border-light-outline-variant/40 hover:shadow-md active:scale-95 transition-transform duration-state-change flex flex-col gap-gutter-sm"
                >
                  <div className="relative w-full h-28 rounded-md overflow-hidden bg-light-surface-container">
                    <img
                      src={c.img}
                      alt={c.name}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute bottom-1.5 right-1.5 px-2 py-0.5 rounded-full bg-light-surface-container-lowest/90 text-light-on-surface font-mono text-label-sm tabular-nums">
                      {c.items} items
                    </span>
                  </div>
                  <div className="px-1 pb-1 flex flex-col gap-0.5">
                    <h3 className="font-title text-title-md text-light-on-surface leading-snug">
                      {c.name}
                    </h3>
                    <p className="font-body text-body-sm text-light-on-surface-variant line-clamp-2">
                      {c.desc}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            matchingItems.length === 0 && (
              <div className="rounded-lg bg-light-surface-container-low p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
                <span
                  className="material-symbols-outlined text-headline-lg text-light-on-surface-variant"
                  aria-hidden="true"
                >
                  search_off
                </span>
                <p className="font-title text-title-md text-light-on-surface">
                  No matching categories or items
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Try searching for Juices, Shakes, Pizza, or Snacks.
                </p>
              </div>
            )
          )}
        </section>
      </main>

      {custItem && (
        <CustomizationModal
          item={custItem}
          onClose={() => setCustItem(null)}
          onConfirm={(cartItem) => {
            addToCart(cartItem);
            setCustItem(null);
            setAddedBanner(`${cartItem.name} added to cart`);
            window.setTimeout(() => setAddedBanner(null), 2200);
          }}
        />
      )}

      <BottomNav active="home" />
    </div>
  );
};
