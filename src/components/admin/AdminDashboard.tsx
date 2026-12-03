"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { categoriesOf, formatTnd, type Product } from "@/lib/products";
import { ProductForm } from "./ProductForm";

function toFormData(p: Product, overrides: Partial<Product> = {}): FormData {
  const v = { ...p, ...overrides };
  const fd = new FormData();
  fd.set("name", v.name);
  fd.set("category", v.category);
  fd.set("city", v.city);
  fd.set("maker", v.maker);
  fd.set("material", v.material);
  fd.set("priceTnd", String(v.priceTnd));
  fd.set("hours", String(v.hours));
  fd.set("stock", String(v.stock));
  fd.set("neon", v.neon);
  fd.set("blurb", v.blurb);
  fd.set("fit", v.fit);
  fd.set("published", String(v.published));
  return fd;
}

export function AdminDashboard({ initialProducts }: { initialProducts: Product[] }) {
  const router = useRouter();
  const [products, setProducts] = useState(initialProducts);
  const [editing, setEditing] = useState<Product | "new" | null>(null);
  const [confirming, setConfirming] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const categories = useMemo(() => categoriesOf(products), [products]);

  function saved(p: Product) {
    setProducts((prev) => (prev.some((x) => x.id === p.id) ? prev.map((x) => (x.id === p.id ? p : x)) : [p, ...prev]));
    setEditing(null);
    router.refresh();
  }

  async function togglePublished(p: Product) {
    setError(null);
    const res = await fetch(`/api/admin/products/${p.id}`, { method: "PUT", body: toFormData(p, { published: !p.published }) });
    const data = (await res.json()) as { product?: Product; error?: string };
    if (res.ok && data.product) saved(data.product);
    else setError(data.error ?? "Could not update the product.");
  }

  async function remove(id: string) {
    setError(null);
    const res = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
    if (res.ok) {
      setProducts((prev) => prev.filter((p) => p.id !== id));
      setConfirming(null);
      router.refresh();
    } else {
      const data = (await res.json()) as { error?: string };
      setError(data.error ?? "Could not delete the product.");
    }
  }

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.refresh();
  }

  return (
    <main className="mx-auto max-w-[1240px] px-4 py-8 pb-16">
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
        <div>
          <span className="font-mono text-xs uppercase tracking-widest text-muted">Hirfa / admin</span>
          <h1 className="font-display text-3xl font-bold">{editing ? (editing === "new" ? "New product" : "Edit product") : "Products"}</h1>
        </div>
        <div className="flex gap-3">
          <a href="/" target="_blank" rel="noreferrer" className="border border-line px-4 py-2 font-mono text-xs uppercase tracking-wider transition hover:border-neon hover:text-neon">View store</a>
          <button onClick={logout} className="border border-line px-4 py-2 font-mono text-xs uppercase tracking-wider transition hover:border-copper hover:text-copper">Sign out</button>
        </div>
      </header>

      {error && <p role="alert" className="mb-5 font-mono text-xs uppercase tracking-wide text-copper">{error}</p>}

      {editing ? (
        <ProductForm
          key={editing === "new" ? "new" : editing.id}
          product={editing === "new" ? undefined : editing}
          categories={categories}
          onSaved={saved}
          onCancel={() => setEditing(null)}
        />
      ) : (
        <>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-muted">{products.length} {products.length === 1 ? "product" : "products"}. Changes show in the store straight away.</p>
            <button
              onClick={() => setEditing("new")}
              className="chamfer border border-neon bg-neon/10 px-6 py-3 font-display text-sm font-semibold uppercase tracking-[0.12em] text-neon transition hover:bg-neon hover:text-[#021311]"
            >
              + Add product
            </button>
          </div>

          {products.length === 0 ? (
            <p className="border border-dashed border-line py-16 text-center font-mono text-sm uppercase tracking-widest text-muted">No products yet. Add your first one.</p>
          ) : (
            <ul className="divide-y divide-line border border-line bg-panel">
              {products.map((p) => (
                <li key={p.id} className="grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-3 p-3 sm:grid-cols-[auto_1fr_auto_auto] sm:p-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.image} alt="" className="h-16 w-12 border border-line object-cover" style={{ borderColor: `${p.neon}88` }} />
                  <div className="min-w-0">
                    <div className="truncate font-display font-semibold">{p.name}</div>
                    <div className="font-mono text-[0.72rem] uppercase tracking-wide text-muted">
                      {p.category} · {formatTnd(p.priceTnd)} · {p.stock} in stock
                    </div>
                  </div>
                  <span className={`col-start-2 w-fit border px-2 py-0.5 font-mono text-[0.65rem] uppercase tracking-widest sm:col-start-auto ${p.published ? "border-[#6dff9c]/50 text-[#6dff9c]" : "border-line text-muted"}`}>
                    {p.published ? "Published" : "Hidden"}
                  </span>
                  <div className="col-span-2 flex flex-wrap gap-2 sm:col-span-1 sm:justify-end">
                    {confirming === p.id ? (
                      <>
                        <button onClick={() => remove(p.id)} className="border border-copper bg-copper px-3 py-1.5 font-mono text-[0.72rem] font-semibold uppercase tracking-wider text-[#04060c]">Delete for good</button>
                        <button onClick={() => setConfirming(null)} className="border border-line px-3 py-1.5 font-mono text-[0.72rem] uppercase tracking-wider">Keep</button>
                      </>
                    ) : (
                      <>
                        <button onClick={() => setEditing(p)} className="border border-line px-3 py-1.5 font-mono text-[0.72rem] uppercase tracking-wider transition hover:border-neon hover:text-neon">Edit</button>
                        <button onClick={() => togglePublished(p)} className="border border-line px-3 py-1.5 font-mono text-[0.72rem] uppercase tracking-wider transition hover:border-muted">{p.published ? "Hide" : "Show"}</button>
                        <button onClick={() => setConfirming(p.id)} className="border border-line px-3 py-1.5 font-mono text-[0.72rem] uppercase tracking-wider transition hover:border-copper hover:text-copper">Delete</button>
                      </>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </main>
  );
}
