"use client";

import { useEffect, useState } from "react";
import { formatTnd } from "@/lib/products";
import { useCart } from "@/lib/store";
import { useCatalog } from "./CatalogProvider";

export function CartDrawer() {
  const { items, open, setOpen, setQty, remove } = useCart();
  const { get: getProduct } = useCatalog();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const lines = Object.entries(items).flatMap(([id, qty]) => {
    const product = getProduct(id);
    return product ? [{ product, qty }] : [];
  });
  const total = lines.reduce((sum, l) => sum + l.product.priceTnd * l.qty, 0);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, setOpen]);

  async function checkout() {
    if (!lines.length) {
      setMessage("Add a piece first.");
      return;
    }
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items }),
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (res.ok && data.url) window.location.href = data.url;
      else setMessage(data.error ?? "Checkout failed. Try again.");
    } catch {
      setMessage("Network error. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div
        onClick={() => setOpen(false)}
        className={`fixed inset-0 z-[80] bg-[rgba(2,4,9,0.78)] backdrop-blur-sm transition-opacity ${open ? "opacity-100" : "pointer-events-none opacity-0"}`}
      />
      <aside
        aria-label="Cart"
        aria-hidden={!open}
        className={`fixed bottom-0 right-0 top-0 z-[95] flex w-[min(420px,100%)] flex-col border-l border-neon bg-panel pb-[env(safe-area-inset-bottom)] pt-[env(safe-area-inset-top)] shadow-[-10px_0_50px_rgba(61,242,224,0.14)] transition-transform duration-300 ${open ? "translate-x-0" : "translate-x-[104%]"}`}
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h3 className="font-display text-lg font-semibold uppercase tracking-widest">Your cart</h3>
          <button onClick={() => setOpen(false)} aria-label="Close cart" className="grid size-[38px] place-items-center border border-line hover:border-copper hover:text-copper">✕</button>
        </div>

        <div className="flex-1 overflow-auto px-5 py-2">
          {lines.length === 0 ? (
            <p className="py-10 text-center text-muted">Your cart is empty.<br />Spin something and add it.</p>
          ) : (
            lines.map(({ product: p, qty }) => (
              <div key={p.id} className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-1 border-b border-line py-4">
                <div>
                  <strong className="font-display font-semibold">{p.name}</strong>
                  <div className="font-mono text-[0.72rem] uppercase tracking-wider text-muted">{p.maker} · {p.city}</div>
                  <div className="mt-1.5 flex items-center gap-2.5">
                    <button aria-label="Less" onClick={() => setQty(p.id, qty - 1)} className="size-7 border border-line hover:border-neon hover:text-neon">−</button>
                    <span className="min-w-5 text-center font-mono">{qty}</span>
                    <button aria-label="More" onClick={() => setQty(p.id, qty + 1)} className="size-7 border border-line hover:border-neon hover:text-neon">+</button>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-display font-semibold tabular-nums">{formatTnd(p.priceTnd * qty)}</div>
                  <button onClick={() => remove(p.id)} className="font-mono text-[0.72rem] uppercase tracking-wider text-muted underline">Remove</button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="flex flex-col gap-3.5 border-t border-line px-5 py-5">
          <div className="flex justify-between font-display text-xl font-semibold tabular-nums">
            <span>Total</span><span>{formatTnd(total)}</span>
          </div>
          {message && <p role="status" className="font-mono text-xs uppercase tracking-wide text-copper">{message}</p>}
          <button
            onClick={checkout}
            disabled={busy}
            className="chamfer flex justify-center border border-neon bg-neon/10 px-6 py-3.5 font-display text-sm font-semibold uppercase tracking-[0.12em] text-neon transition hover:bg-neon hover:text-[#021311] disabled:opacity-50"
          >
            {busy ? "Opening checkout…" : "Checkout"}
          </button>
        </div>
      </aside>
    </>
  );
}
