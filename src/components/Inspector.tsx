"use client";

import { useEffect } from "react";
import dynamic from "next/dynamic";
import type { CSSProperties } from "react";
import type { Product } from "@/lib/products";
import { useCart } from "@/lib/store";
import { ErrorBoundary } from "./ErrorBoundary";

const ProductScene = dynamic(() => import("./three/ProductScene"), { ssr: false });

type Props = { product: Product | null; onClose: () => void };

export function Inspector({ product: p, onClose }: Props) {
  const add = useCart((s) => s.add);

  useEffect(() => {
    if (!p) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [p, onClose]);

  if (!p) return null;

  return (
    <div
      className="fixed inset-0 z-[90] grid place-items-center bg-[rgba(2,4,9,0.78)] p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={`${p.name} viewer`}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className="neon-card relative grid max-h-full w-full max-w-[1000px] overflow-auto rounded-md border border-line bg-panel md:grid-cols-[1.15fr_1fr]"
        style={{ "--c": p.neon } as CSSProperties}
      >
        <span className="neon-glow" />
        <span className="neon-edge" />
        <button
          onClick={onClose}
          aria-label="Close viewer"
          className="absolute right-3 top-3 z-10 grid size-[38px] place-items-center border border-line bg-bg/70 hover:border-copper hover:text-copper"
        >
          ✕
        </button>

        <div
          className="scanlines relative min-h-[340px] cursor-grab md:min-h-[460px]"
          style={{ backgroundImage: `radial-gradient(circle at 50% 60%, color-mix(in srgb, ${p.neon} 24%, transparent), transparent 65%)` }}
        >
          <ErrorBoundary>
            <ProductScene product={p} large />
          </ErrorBoundary>
          <span className="bracket tl" /><span className="bracket tr" /><span className="bracket bl" /><span className="bracket br" />
          <span className="pointer-events-none absolute bottom-3.5 left-[34px] font-mono text-[0.64rem] uppercase tracking-widest text-muted">
            Drag to rotate
          </span>
        </div>

        <div className="flex min-w-0 flex-col gap-3.5 p-6 md:p-8">
          <span className="font-mono text-xs uppercase tracking-widest text-muted">{p.category} / {p.city}</span>
          <h3 className="font-display text-3xl font-bold leading-tight">{p.name}</h3>
          <p className="text-[#b6c6e2]">{p.blurb}</p>
          <dl className="my-1.5 grid grid-cols-[auto_1fr] gap-x-5 gap-y-2 border-y border-line py-3.5 text-sm">
            {[
              ["Maker", p.maker],
              ["Material", p.material],
              ["Bench time", `${p.hours} hours`],
              ["In stock", `${p.stock} pieces`],
            ].map(([k, v]) => (
              <div key={k} className="contents">
                <dt className="self-center font-mono text-[0.72rem] uppercase tracking-wider text-muted">{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-auto flex flex-wrap items-center justify-between gap-3">
            <div className="font-display text-3xl font-semibold tabular-nums">
              {p.priceTnd}<small className="ml-1 font-mono text-xs font-normal text-muted">TND</small>
            </div>
            <button
              onClick={() => add(p.id)}
              disabled={p.stock <= 0}
              className="chamfer border border-[var(--c)] bg-[var(--c)] px-6 py-3.5 font-display text-sm font-semibold uppercase tracking-[0.12em] text-[#04060c] transition hover:shadow-[0_0_28px_var(--c)] disabled:opacity-40"
            >
              {p.stock <= 0 ? "Sold out" : "Add to cart"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
