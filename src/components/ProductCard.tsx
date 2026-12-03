"use client";

import { useRef } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import type { CSSProperties } from "react";
import { formatTnd, isRawImage, type Product } from "@/lib/products";
import { useCart } from "@/lib/store";
import { useInView } from "@/lib/useInView";
import { ErrorBoundary } from "./ErrorBoundary";

const ProductScene = dynamic(() => import("./three/ProductScene"), { ssr: false });

type Props = {
  product: Product;
  onInspect?: (p: Product) => void;
  /** Used by the admin live preview: buttons are inert. */
  preview?: boolean;
};

export function ProductCard({ product: p, onInspect, preview = false }: Props) {
  const add = useCart((s) => s.add);
  const tilt = useRef<HTMLDivElement>(null);
  const { ref: viewRef, inView } = useInView<HTMLDivElement>();
  const soldOut = p.stock <= 0;

  // Photo cards tilt in 3D with CSS (cheap, works for hundreds of products).
  // Products with a .glb mount a live WebGL scene, only while visible.
  function onMove(e: React.PointerEvent<HTMLDivElement>) {
    const el = tilt.current;
    if (!el || p.model) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `rotateY(${x * 22}deg) rotateX(${-y * 18}deg) scale(1.04)`;
    el.style.setProperty("--mx", `${(x + 0.5) * 100}%`);
    el.style.setProperty("--my", `${(y + 0.5) * 100}%`);
  }
  function onLeave() {
    if (tilt.current) tilt.current.style.transform = "rotateY(0) rotateX(0) scale(1)";
  }

  return (
    <article
      className="neon-card flex min-w-0 flex-col rounded-md border border-line bg-panel transition-transform duration-300 hover:-translate-y-1"
      style={{ "--c": p.neon } as CSSProperties}
    >
      <span className="neon-glow" />
      <span className="neon-edge" />

      <div
        ref={viewRef}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        className="scanlines relative aspect-[1/0.96] overflow-hidden rounded-t-[5px] border-b border-line [perspective:900px]"
        style={{ backgroundImage: `radial-gradient(circle at 50% 62%, color-mix(in srgb, ${p.neon} 22%, transparent), transparent 62%)` }}
      >
        {p.model ? (
          inView && (
            <ErrorBoundary>
              <ProductScene product={p} />
            </ErrorBoundary>
          )
        ) : (
          // The photo sits in a centred frame (12% margin on every side) and is centred inside it.
          <div
            ref={tilt}
            className="absolute inset-[12%] bg-[#060b16] transition-transform duration-150 ease-out [transform-style:preserve-3d]"
            style={{ boxShadow: `0 0 0 1px ${p.neon}55, 0 18px 40px -12px ${p.neon}66` }}
          >
            <Image
              src={p.image}
              alt={p.name}
              fill
              sizes="(max-width: 768px) 80vw, 320px"
              className={p.fit === "contain" ? "object-contain object-center" : "object-cover object-center"}
              unoptimized={isRawImage(p.image)}
            />
            <div
              className="pointer-events-none absolute inset-0 opacity-0 mix-blend-screen transition-opacity duration-200 [div:hover>&]:opacity-100"
              style={{ background: "radial-gradient(circle at var(--mx,50%) var(--my,50%), rgba(255,255,255,0.28), transparent 55%)" }}
            />
          </div>
        )}
        <span className="bracket tl" /><span className="bracket tr" /><span className="bracket bl" /><span className="bracket br" />
        <span className="pointer-events-none absolute left-[34px] top-3.5 font-mono text-[0.66rem] uppercase tracking-widest" style={{ color: p.neon }}>
          {p.category}{p.city ? ` / ${p.city}` : ""}
        </span>
        {soldOut && (
          <span className="absolute right-[34px] top-3.5 border border-copper px-2 py-0.5 font-mono text-[0.62rem] uppercase tracking-widest text-copper">Sold out</span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2.5 px-5 pb-5 pt-4">
        <h3 className="font-display text-lg font-semibold leading-tight">{p.name}</h3>
        <div className="flex flex-wrap gap-x-3.5 gap-y-1 font-mono text-[0.72rem] uppercase tracking-wide text-muted">
          {p.maker && <span>Maker <b className="font-medium text-fg">{p.maker}</b></span>}
          <span><b className="font-medium text-fg">{p.hours} h</b> at the bench</span>
          <span><b className="font-medium text-fg">{p.stock}</b> left</span>
        </div>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2.5 pt-2.5">
          <div className="font-display text-[1.35rem] font-semibold tabular-nums">
            {p.priceTnd}<small className="ml-1 font-mono text-[0.7rem] font-normal text-muted">TND</small>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={preview}
              onClick={() => onInspect?.(p)}
              className="border border-line px-3.5 py-2 font-mono text-[0.74rem] uppercase tracking-wider transition hover:border-[var(--c)] hover:text-[var(--c)]"
            >
              Inspect
            </button>
            <button
              type="button"
              disabled={preview || soldOut}
              onClick={() => add(p.id)}
              aria-label={`Add ${p.name} to cart, ${formatTnd(p.priceTnd)}`}
              className="border border-[var(--c)] bg-[var(--c)] px-3.5 py-2 font-mono text-[0.74rem] font-semibold uppercase tracking-wider text-[#04060c] transition hover:shadow-[0_0_22px_var(--c)] disabled:opacity-40 disabled:hover:shadow-none"
            >
              Add
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
