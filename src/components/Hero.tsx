"use client";

import dynamic from "next/dynamic";
import { useCatalog } from "./CatalogProvider";
import { ErrorBoundary } from "./ErrorBoundary";

// WebGL only runs in the browser.
const HeroScene = dynamic(() => import("./three/HeroScene"), { ssr: false });

export function Hero() {
  const { products } = useCatalog();

  return (
    <div className="relative min-h-[760px] overflow-hidden border-b border-line md:min-h-[680px]">
      <div className="absolute inset-0" aria-hidden="true">
        <ErrorBoundary>
          {/* key remounts the scene when the catalogue changes */}
          <HeroScene key={products.map((p) => p.id).join(",")} products={products} />
        </ErrorBoundary>
      </div>
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_30%,transparent_25%,var(--color-bg)_95%)] md:bg-[radial-gradient(ellipse_at_70%_45%,transparent_30%,var(--color-bg)_100%)]" />

      <div className="relative z-10 mx-auto flex min-h-[760px] max-w-[1240px] flex-col justify-end px-4 pb-[70px] pt-10 md:min-h-[680px] md:justify-center md:py-16">
        <div className="pointer-events-none max-w-[560px]">
          <span className="mb-5 inline-flex items-center gap-2.5 border border-line bg-panel/70 px-3 py-1.5 font-mono text-[0.72rem] uppercase tracking-widest text-muted">
            <span className="size-[7px] animate-[blink_1.6s_infinite] rounded-full bg-[#6dff9c] shadow-[0_0_10px_#6dff9c]" />
            Tunisian workshops · live 3D catalogue
          </span>
          <h1 className="mb-5 text-balance font-display text-[clamp(2.4rem,6vw,4.6rem)] font-bold leading-[1.02] tracking-tight">
            Hand-made things, <em className="not-italic text-neon [text-shadow:0_0_28px_rgba(61,242,224,0.55)]">seen from every side.</em>
          </h1>
          <p className="mb-8 max-w-[46ch] text-lg text-[#b6c6e2]">
            Pottery, brass, palm and leather from Tunisian workshops. Spin each piece, open it up, and know who made it before you buy.
          </p>
          <div className="pointer-events-auto flex flex-wrap gap-3.5">
            <a href="#shop" className="chamfer inline-flex items-center border border-neon bg-neon/10 px-6 py-3.5 font-display text-sm font-semibold uppercase tracking-[0.12em] text-neon transition hover:bg-neon hover:text-[#021311] hover:shadow-[0_0_28px_rgba(61,242,224,0.5)]">
              Shop the collection
            </a>
            <a href="#passport" className="chamfer inline-flex items-center border border-line px-6 py-3.5 font-display text-sm font-semibold uppercase tracking-[0.12em] transition hover:border-copper hover:text-copper">
              How it works
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
