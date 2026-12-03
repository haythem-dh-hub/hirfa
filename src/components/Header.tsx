"use client";

import { useCart } from "@/lib/store";
import { useCatalog } from "./CatalogProvider";

export function Header() {
  const { get } = useCatalog();
  const items = useCart((s) => s.items);
  // Only count products that still exist in the catalogue.
  const count = Object.entries(items).reduce((sum, [id, qty]) => sum + (get(id) ? qty : 0), 0);
  const setOpen = useCart((s) => s.setOpen);

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-bg/80 backdrop-blur-md pt-[env(safe-area-inset-top)]">
      <div className="mx-auto flex h-16 max-w-[1240px] items-center gap-5 px-4">
        <a href="#top" className="flex items-center gap-2.5 font-display text-xl font-bold tracking-[0.14em]" aria-label="Hirfa home">
          <i className="block size-3 rotate-45 bg-neon shadow-[0_0_12px_var(--color-neon)]" />
          HIRFA
        </a>
        <nav className="ml-auto hidden gap-6 md:flex" aria-label="Main">
          {[
            ["Shop", "#shop"],
            ["How it works", "#passport"],
            ["Makers", "#about"],
          ].map(([label, href]) => (
            <a key={href} href={href} className="font-mono text-xs uppercase tracking-widest text-muted transition-colors hover:text-neon">
              {label}
            </a>
          ))}
        </nav>
        <button
          onClick={() => setOpen(true)}
          aria-label="Open cart"
          className="ml-auto flex items-center gap-2.5 rounded-sm border border-line px-3.5 py-2 font-mono text-xs uppercase tracking-wider transition hover:border-neon hover:shadow-[0_0_14px_rgba(61,242,224,0.35)] md:ml-0"
        >
          Cart
          <b className="grid h-[22px] min-w-[22px] place-items-center rounded-[2px] bg-neon font-semibold text-[#021311]">{count}</b>
        </button>
      </div>
    </header>
  );
}
