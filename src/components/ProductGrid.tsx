"use client";

import { useCallback, useState } from "react";
import type { Product } from "@/lib/products";
import { useCatalog } from "./CatalogProvider";
import { ProductCard } from "./ProductCard";
import { Inspector } from "./Inspector";

export function ProductGrid() {
  const { products, categories } = useCatalog();
  const [category, setCategory] = useState("All");
  const [selected, setSelected] = useState<Product | null>(null);
  const close = useCallback(() => setSelected(null), []);

  const active = categories.includes(category) ? category : "All";
  const list = products.filter((p) => active === "All" || p.category === active);

  return (
    <>
      <div className="mb-9 flex flex-wrap items-end justify-between gap-6">
        <div>
          <span className="font-mono text-xs uppercase tracking-widest text-muted">Collection / 2026</span>
          <h2 className="mt-2 text-balance font-display text-[clamp(1.8rem,4vw,2.8rem)] font-bold leading-[1.1]">
            On the workbench now
          </h2>
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by craft">
          {categories.map((c) => (
            <button
              key={c}
              aria-pressed={c === active}
              onClick={() => setCategory(c)}
              className="border border-line px-4 py-2 font-mono text-xs uppercase tracking-wider text-muted transition hover:border-muted hover:text-fg aria-pressed:border-neon aria-pressed:bg-neon aria-pressed:text-[#021311] aria-pressed:shadow-[0_0_18px_rgba(61,242,224,0.4)]"
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {list.length === 0 ? (
        <p className="border border-dashed border-line py-16 text-center font-mono text-sm uppercase tracking-widest text-muted">
          Nothing on the bench yet. Add the first product in /admin.
        </p>
      ) : (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,340px),1fr))] gap-6">
          {list.map((p) => (
            <ProductCard key={p.id} product={p} onInspect={setSelected} />
          ))}
        </div>
      )}

      <Inspector product={selected} onClose={close} />
    </>
  );
}
