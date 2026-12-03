"use client";

import { useEffect, useMemo, useState } from "react";
import type { Product } from "@/lib/products";
import { ProductCard } from "@/components/ProductCard";

const EMPTY_IMG =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1000"><rect width="800" height="1000" fill="#0d1729"/><rect x="60" y="60" width="680" height="880" fill="none" stroke="#3df2e0" stroke-opacity=".5" stroke-width="2" stroke-dasharray="14 10"/><text x="400" y="510" text-anchor="middle" font-family="monospace" font-size="38" fill="#8499bb" letter-spacing="4">YOUR PHOTO HERE</text></svg>',
  );

const ACCEPT = "image/jpeg,image/png,image/webp";
const input = "w-full border border-line bg-bg px-3 py-2.5 text-sm outline-none focus:border-neon";
const label = "mb-1.5 block font-mono text-[0.7rem] uppercase tracking-wider text-muted";

type Props = {
  product?: Product;
  categories: string[];
  onSaved: (p: Product) => void;
  onCancel: () => void;
};

export function ProductForm({ product, categories, onSaved, onCancel }: Props) {
  const [f, setF] = useState({
    name: product?.name ?? "",
    category: product?.category ?? "",
    city: product?.city ?? "",
    maker: product?.maker ?? "",
    material: product?.material ?? "",
    priceTnd: product ? String(product.priceTnd) : "",
    hours: product ? String(product.hours) : "",
    stock: product ? String(product.stock) : "",
    neon: product?.neon ?? "#3df2e0",
    blurb: product?.blurb ?? "",
    fit: product?.fit ?? ("cover" as "cover" | "contain"),
    published: product?.published ?? true,
  });
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((prev) => ({ ...prev, [k]: v }));

  // The same card the shoppers will see.
  const draft: Product = useMemo(
    () => ({
      id: product?.id ?? "preview",
      name: f.name || "Product name",
      category: f.category || "Category",
      city: f.city,
      maker: f.maker,
      material: f.material,
      priceTnd: Number(f.priceTnd) || 0,
      hours: Number(f.hours) || 0,
      stock: Number(f.stock) || 0,
      neon: f.neon,
      blurb: f.blurb,
      image: previewUrl ?? product?.image ?? EMPTY_IMG,
      fit: f.fit,
      published: f.published,
    }),
    [f, previewUrl, product],
  );

  function pick(files: FileList | null) {
    const picked = files?.[0];
    if (!picked) return;
    if (!ACCEPT.split(",").includes(picked.type)) {
      setError("Use a JPG, PNG or WebP photo.");
      return;
    }
    setError(null);
    setFile(picked);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!product && !file) {
      setError("Add a product photo.");
      return;
    }
    setBusy(true);
    const fd = new FormData();
    fd.set("name", f.name);
    fd.set("category", f.category);
    fd.set("city", f.city);
    fd.set("maker", f.maker);
    fd.set("material", f.material);
    fd.set("priceTnd", f.priceTnd);
    fd.set("hours", f.hours || "0");
    fd.set("stock", f.stock || "0");
    fd.set("neon", f.neon);
    fd.set("blurb", f.blurb);
    fd.set("fit", f.fit);
    fd.set("published", String(f.published));
    if (file) fd.set("image", file);
    try {
      const res = await fetch(product ? `/api/admin/products/${product.id}` : "/api/admin/products", {
        method: product ? "PUT" : "POST",
        body: fd,
      });
      const data = (await res.json()) as { product?: Product; error?: string };
      if (!res.ok || !data.product) {
        setError(data.error ?? "Could not save the product.");
        return;
      }
      onSaved(data.product);
    } catch {
      setError("Network error. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-8 lg:grid-cols-[1fr_360px]">
      <div className="grid min-w-0 gap-5">
        {/* photo */}
        <div>
          <span className={label}>Photo</span>
          <label
            htmlFor="photo"
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => { e.preventDefault(); setDragging(false); pick(e.dataTransfer.files); }}
            className={`flex cursor-pointer flex-col items-center gap-1 border border-dashed px-4 py-8 text-center transition ${dragging ? "border-neon bg-neon/10" : "border-line hover:border-muted"}`}
          >
            <span className="font-display font-semibold">{file ? file.name : product ? "Replace the photo" : "Drop a photo here or click to choose"}</span>
            <span className="font-mono text-xs uppercase tracking-wider text-muted">JPG, PNG or WebP · up to 8 MB · portrait 4:5 works best</span>
          </label>
          <input id="photo" type="file" accept={ACCEPT} className="sr-only" onChange={(e) => pick(e.target.files)} />
        </div>

        <div>
          <span className={label}>How the photo sits in the card</span>
          <div className="flex gap-2" role="radiogroup" aria-label="Photo fit">
            {([
              ["cover", "Fill the frame (crops the edges)"],
              ["contain", "Show the whole photo"],
            ] as const).map(([v, text]) => (
              <button
                key={v}
                type="button"
                role="radio"
                aria-checked={f.fit === v}
                onClick={() => set("fit", v)}
                className="flex-1 border border-line px-3 py-2.5 text-left text-sm transition hover:border-muted aria-checked:border-neon aria-checked:bg-neon/10 aria-checked:text-neon"
              >
                {text}
              </button>
            ))}
          </div>
          <p className="mt-1.5 text-xs text-muted">Either way the photo is centred in the card.</p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="name" className={label}>Name</label>
            <input id="name" required maxLength={80} className={input} value={f.name} onChange={(e) => set("name", e.target.value)} />
          </div>
          <div>
            <label htmlFor="category" className={label}>Category</label>
            <input id="category" required maxLength={40} list="cats" className={input} value={f.category} onChange={(e) => set("category", e.target.value)} />
            <datalist id="cats">{categories.filter((c) => c !== "All").map((c) => <option key={c} value={c} />)}</datalist>
          </div>
          <div>
            <label htmlFor="maker" className={label}>Maker</label>
            <input id="maker" maxLength={60} className={input} value={f.maker} onChange={(e) => set("maker", e.target.value)} />
          </div>
          <div>
            <label htmlFor="city" className={label}>Workshop town</label>
            <input id="city" maxLength={60} className={input} value={f.city} onChange={(e) => set("city", e.target.value)} />
          </div>
          <div>
            <label htmlFor="material" className={label}>Material</label>
            <input id="material" maxLength={120} className={input} value={f.material} onChange={(e) => set("material", e.target.value)} />
          </div>
          <div>
            <label htmlFor="price" className={label}>Price (TND)</label>
            <input id="price" required type="number" min={0} step="0.5" inputMode="decimal" className={input} value={f.priceTnd} onChange={(e) => set("priceTnd", e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-5">
            <div>
              <label htmlFor="hours" className={label}>Hours at bench</label>
              <input id="hours" type="number" min={0} className={input} value={f.hours} onChange={(e) => set("hours", e.target.value)} />
            </div>
            <div>
              <label htmlFor="stock" className={label}>In stock</label>
              <input id="stock" required type="number" min={0} step={1} className={input} value={f.stock} onChange={(e) => set("stock", e.target.value)} />
            </div>
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="blurb" className={label}>Story ({f.blurb.length}/500)</label>
            <textarea id="blurb" rows={3} maxLength={500} className={input} value={f.blurb} onChange={(e) => set("blurb", e.target.value)} />
          </div>
          <div>
            <label htmlFor="neon" className={label}>Edge-light colour</label>
            <div className="flex items-center gap-3">
              <input id="neon" type="color" value={f.neon} onChange={(e) => set("neon", e.target.value)} className="h-10 w-14 cursor-pointer border border-line bg-bg p-1" />
              <span className="font-mono text-sm text-muted">{f.neon}</span>
            </div>
          </div>
          <div className="flex items-end">
            <label className="flex cursor-pointer items-center gap-3 text-sm">
              <input type="checkbox" checked={f.published} onChange={(e) => set("published", e.target.checked)} className="size-4 accent-[#3df2e0]" />
              Show in the store
            </label>
          </div>
        </div>

        {error && <p role="alert" className="font-mono text-xs uppercase tracking-wide text-copper">{error}</p>}

        <div className="flex flex-wrap gap-3">
          <button disabled={busy} className="chamfer border border-neon bg-neon/10 px-6 py-3.5 font-display text-sm font-semibold uppercase tracking-[0.12em] text-neon transition hover:bg-neon hover:text-[#021311] disabled:opacity-50">
            {busy ? "Saving…" : product ? "Save changes" : "Add product"}
          </button>
          <button type="button" onClick={onCancel} className="chamfer border border-line px-6 py-3.5 font-display text-sm font-semibold uppercase tracking-[0.12em] transition hover:border-muted">
            Cancel
          </button>
        </div>
      </div>

      <aside className="lg:sticky lg:top-6 lg:self-start" aria-label="Live preview">
        <span className={label}>Live preview: this is the store card</span>
        <div className="max-w-[360px]">
          <ProductCard product={draft} preview />
        </div>
      </aside>
    </form>
  );
}
