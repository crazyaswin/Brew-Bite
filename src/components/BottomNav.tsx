import React from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';

interface BottomNavProps {
  active: 'home' | 'menu' | 'cart' | 'orders';
}

export const BottomNav: React.FC<BottomNavProps> = ({ active }) => {
  const { cartCount } = useStore();

  const itemClass = (isActive: boolean) =>
    `flex flex-col items-center justify-center gap-0.5 ${
      isActive
        ? 'text-light-primary font-bold'
        : 'text-light-on-surface-variant hover:text-light-on-surface'
    }`;

  return (
    <nav
      aria-label="Primary navigation"
      className="fixed bottom-0 inset-x-0 z-40 bg-light-surface-container-lowest border-t border-light-outline-variant/60 shadow-lg"
    >
      <div className="max-w-3xl mx-auto grid grid-cols-4 h-16">
        <Link to="/menu" aria-current={active === 'home' ? 'page' : undefined} className={itemClass(active === 'home')}>
          <span
            className="material-symbols-outlined text-title-lg"
            style={active === 'home' ? { fontVariationSettings: "'FILL' 1" } : undefined}
            aria-hidden="true"
          >
            home
          </span>
          <span className="font-body text-label-sm">Home</span>
        </Link>

        <Link
          to="/category?cat=all"
          aria-current={active === 'menu' ? 'page' : undefined}
          className={itemClass(active === 'menu')}
        >
          <span
            className="material-symbols-outlined text-title-lg"
            style={active === 'menu' ? { fontVariationSettings: "'FILL' 1" } : undefined}
            aria-hidden="true"
          >
            restaurant_menu
          </span>
          <span className="font-body text-label-sm">Menu</span>
        </Link>

        <Link
          to="/cart"
          aria-current={active === 'cart' ? 'page' : undefined}
          className={`relative ${itemClass(active === 'cart')}`}
        >
          <div className="relative">
            <span
              className="material-symbols-outlined text-title-lg"
              style={active === 'cart' ? { fontVariationSettings: "'FILL' 1" } : undefined}
              aria-hidden="true"
            >
              shopping_bag
            </span>
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-2.5 min-w-4 h-4 px-1 rounded-full bg-orange text-on-orange font-mono text-label-sm flex items-center justify-center tabular-nums">
                {cartCount}
              </span>
            )}
          </div>
          <span className="font-body text-label-sm">Cart</span>
        </Link>

        <Link
          to="/orders"
          aria-current={active === 'orders' ? 'page' : undefined}
          className={itemClass(active === 'orders')}
        >
          <span
            className="material-symbols-outlined text-title-lg"
            style={active === 'orders' ? { fontVariationSettings: "'FILL' 1" } : undefined}
            aria-hidden="true"
          >
            receipt_long
          </span>
          <span className="font-body text-label-sm">Orders</span>
        </Link>
      </div>
    </nav>
  );
};
