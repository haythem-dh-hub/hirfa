import type { Product } from "./products";

export type Fields = Omit<Product, "id" | "image" | "model">;
type Result = { ok: true; value: Fields } | { ok: false; error: string };

/** Validates the text fields of the admin form. Photo handling is separate. */
export function parseFields(fd: FormData): Result {
  const str = (k: string) => String(fd.get(k) ?? "").trim();
  const num = (k: string) => Number(str(k));

  const name = str("name");
  const category = str("category");
  if (!name || name.length > 80) return { ok: false, error: "Enter a product name (up to 80 characters)." };
  if (!category || category.length > 40) return { ok: false, error: "Enter a category (up to 40 characters)." };

  const city = str("city");
  const maker = str("maker");
  const material = str("material");
  const blurb = str("blurb");
  if (city.length > 60 || maker.length > 60) return { ok: false, error: "City and maker must be under 60 characters." };
  if (material.length > 120) return { ok: false, error: "Material must be under 120 characters." };
  if (blurb.length > 500) return { ok: false, error: "The story must be under 500 characters." };

  const priceTnd = num("priceTnd");
  const hours = num("hours");
  const stock = num("stock");
  if (!Number.isFinite(priceTnd) || priceTnd < 0 || priceTnd > 100000) return { ok: false, error: "Enter a valid price." };
  if (!Number.isFinite(hours) || hours < 0 || hours > 1000) return { ok: false, error: "Hours at the bench must be between 0 and 1000." };
  if (!Number.isInteger(stock) || stock < 0 || stock > 100000) return { ok: false, error: "Stock must be a whole number." };

  const neon = str("neon");
  if (!/^#[0-9a-fA-F]{6}$/.test(neon)) return { ok: false, error: "Pick an edge-light colour." };

  const fit = str("fit") === "contain" ? "contain" : "cover";

  return {
    ok: true,
    value: { name, category, city, maker, material, blurb, priceTnd, hours, stock, neon, fit, published: str("published") === "true" },
  };
}
