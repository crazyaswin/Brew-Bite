import React, { useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useStore } from '../context/StoreContext';

export const BrandIntroduction: React.FC = () => {
  const { cafeId: paramCafe } = useParams<{ cafeId?: string }>();
  const { cafeName, setCafeContext } = useStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (paramCafe) {
      setCafeContext(paramCafe);
    }
  }, [paramCafe, setCafeContext]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      navigate('/menu', { replace: true });
    }, 2800);
    return () => window.clearTimeout(timer);
  }, [navigate]);

  return (
    <main className="min-h-screen max-w-md mx-auto flex flex-col justify-between px-gutter-xl py-section bg-light-surface relative overflow-hidden">
      {/* Top Cafe QR Pill */}
      <header className="flex items-center justify-between pt-2">
        <div className="inline-flex items-center gap-gutter-xs px-3 py-1.5 rounded-full bg-light-surface-container text-light-on-surface-variant">
          <span className="material-symbols-outlined text-title-md text-orange" aria-hidden="true">
            qr_code_scanner
          </span>
          <span className="font-mono text-mono-md">Scan &amp; Order</span>
        </div>
        <Link
          to="/menu"
          className="font-body text-label-md text-light-on-surface-variant hover:text-light-on-surface px-3 py-1.5 rounded-full transition-colors duration-state-change"
        >
          <span>Skip</span>
        </Link>
      </header>

      {/* Center Brand Introduction */}
      <section className="flex flex-col items-center text-center gap-gutter-lg my-auto py-8">
        <div className="anim-logo w-24 h-24 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center shadow-md border-4 border-orange-container">
          <span
            className="material-symbols-outlined text-display-lg"
            style={{ fontVariationSettings: "'FILL' 1" }}
            aria-hidden="true"
          >
            local_cafe
          </span>
        </div>

        <div className="anim-title flex flex-col items-center gap-gutter-xs">
          <h1 className="font-headline text-display-lg-mobile sm:text-display-lg text-light-on-surface tracking-tight">
            {cafeName}
          </h1>
          <div className="w-12 h-0.5 rounded-full bg-burnt-orange" />
        </div>

        <p className="anim-tagline font-body text-body-lg text-light-on-surface-variant max-w-xs text-pretty">
          Freshly Made. Happily Served.
        </p>

        <div className="anim-cta w-48 flex flex-col items-center gap-gutter-sm mt-2">
          <div className="w-full h-1 rounded-full bg-light-surface-container-high overflow-hidden">
            <div className="anim-bar w-full h-full bg-orange rounded-full" />
          </div>
          <span className="font-body text-label-sm text-light-on-surface-variant">
            Opening cafe menu...
          </span>
        </div>
      </section>

      {/* Bottom Action */}
      <footer className="anim-cta flex flex-col items-center gap-gutter-md pb-4">
        <Link
          to="/menu"
          className="w-full inline-flex items-center justify-center gap-gutter-sm px-6 py-3.5 rounded-full bg-light-primary text-light-on-primary font-body text-label-lg shadow-sm hover:bg-light-primary-container active:scale-95 transition-transform duration-state-change"
        >
          <span>Explore Menu</span>
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            arrow_forward
          </span>
        </Link>
        <p className="font-body text-body-sm text-light-on-surface-variant">
          No app needed &bull; Order straight from your phone
        </p>
      </footer>
    </main>
  );
};
