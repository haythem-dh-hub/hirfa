"use client";

import { createContext, useContext, useMemo } from "react";
import { categoriesOf, type Product } from "@/lib/products";

type Catalog = {
  products: Product[];
  categories: string[];
  get: (id: string) => Product | undefined;
};

const CatalogContext = createContext<Catalog | null>(null);

/** Gives every storefront component the live catalogue that the server just read. */
export function CatalogProvider({ products, children }: { products: Product[]; children: React.ReactNode }) {
  const value = useMemo<Catalog>(
    () => ({
      products,
      categories: categoriesOf(products),
      get: (id) => products.find((p) => p.id === id),
    }),
    [products],
  );
  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export function useCatalog(): Catalog {
  const ctx = useContext(CatalogContext);
  if (!ctx) throw new Error("useCatalog must be used inside <CatalogProvider>");
  return ctx;
}
