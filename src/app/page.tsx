import { CartDrawer } from "@/components/CartDrawer";
import { CatalogProvider } from "@/components/CatalogProvider";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { ProductGrid } from "@/components/ProductGrid";
import { listPublished } from "@/lib/db";

// The catalogue changes whenever you edit it in /admin, so never cache this page at build time.
export const dynamic = "force-dynamic";

const FACTS = [
  {
    title: "Spin it",
    text: "Every card tilts in 3D. Drag to turn it. Edges glow in the colour of the clay, metal or fibre.",
    icon: <path d="M20 6a14 14 0 1 1-12 7M6 6v8h8" />,
  },
  {
    title: "Open it",
    text: "Inspect opens a large viewer with the specs: material, hours at the bench, and how many are left.",
    icon: <path d="M7 7h26v26H7zM7 7l26 26M33 7L7 33" />,
  },
  {
    title: "Trace it",
    text: "Each piece names its maker and workshop town. The price goes to the person whose name is on the label.",
    icon: <path d="M14 16a6 6 0 1 0 12 0a6 6 0 1 0-12 0M20 22v12M14 34h12" />,
  },
];

export default async function Page() {
  const products = await listPublished();
  const cities = new Set(products.map((p) => p.city).filter(Boolean)).size;
  const strip = [
    `${products.length} ${products.length === 1 ? "piece" : "pieces"} on the bench`,
    `${cities} ${cities === 1 ? "city" : "cities"} linked`,
    "every item made by hand",
    "ships from Tunis in 3 to 5 days",
    "drag any card to rotate",
    "tap Inspect for the full viewer",
  ];

  return (
    <CatalogProvider products={products}>
      <Header />
      <main id="top">
        <Hero />

        <div className="overflow-hidden whitespace-nowrap border-b border-line bg-panel" aria-hidden="true">
          <div className="inline-flex animate-[marquee_38s_linear_infinite] gap-11 py-2.5 font-mono text-xs uppercase tracking-widest text-muted">
            {[...strip, ...strip].map((s, i) => (
              <span key={i}><span className="mr-2.5 text-neon">&gt;</span>{s}</span>
            ))}
          </div>
        </div>

        <section id="shop" className="py-20">
          <div className="mx-auto max-w-[1240px] px-4">
            <ProductGrid />
          </div>
        </section>

        <section id="passport" className="border-y border-line bg-panel py-20">
          <div className="mx-auto max-w-[1240px] px-4">
            <span className="font-mono text-xs uppercase tracking-widest text-muted">Craft passport</span>
            <h2 className="mt-2 text-balance font-display text-[clamp(1.8rem,4vw,2.8rem)] font-bold leading-[1.1]">
              Three ways to look before you buy
            </h2>
            <div className="mt-9 grid grid-cols-[repeat(auto-fit,minmax(min(100%,280px),1fr))] gap-6">
              {FACTS.map((f) => (
                <div key={f.title} className="min-w-0 border border-line bg-panel2 p-6">
                  <svg viewBox="0 0 40 40" className="size-10 fill-none stroke-neon [filter:drop-shadow(0_0_6px_rgba(61,242,224,0.6))]" strokeWidth={1.5}>
                    {f.icon}
                  </svg>
                  <h3 className="mb-2 mt-4 font-display text-lg font-semibold">{f.title}</h3>
                  <p className="text-[0.95rem] text-[#a9bad6]">{f.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer id="about" className="border-t border-line py-12">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-start justify-between gap-6 px-4">
          <div>
            <span className="font-display text-xl font-bold tracking-[0.14em]">HIRFA</span>
            <p className="mt-1.5 max-w-[52ch] text-sm text-muted">
              Demo catalogue. Products, makers and prices are placeholders until you add your own in the admin.
            </p>
          </div>
          <span className="font-mono text-xs uppercase tracking-widest text-muted">Next.js · React Three Fiber · Tailwind</span>
        </div>
      </footer>

      <CartDrawer />
    </CatalogProvider>
  );
}
