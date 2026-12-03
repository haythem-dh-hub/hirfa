import { promises as fs } from "fs";
import path from "path";
import { randomBytes } from "crypto";
import { SEED_PRODUCTS, type Product } from "./products";

/**
 * File-backed catalogue: data/products.json + data/uploads/.
 * Works on your own computer and on any server with a persistent disk (VPS, Docker volume).
 * It does NOT persist on serverless hosts like Vercel. To go there, replace this file and
 * lib/images.ts with a database (Supabase, Postgres) and object storage (S3, Vercel Blob).
 * The rest of the app only calls the functions exported below.
 */
export const dataDir = () => process.env.DATA_DIR || path.join(process.cwd(), "data");
export const uploadsDir = () => path.join(dataDir(), "uploads");
const productsFile = () => path.join(dataDir(), "products.json");

function normalize(p: Partial<Product> & { id: string }): Product {
  return {
    name: "",
    category: "Other",
    city: "",
    maker: "",
    material: "",
    priceTnd: 0,
    hours: 0,
    stock: 0,
    neon: "#3df2e0",
    blurb: "",
    image: "",
    fit: "cover",
    published: true,
    ...p,
  };
}

async function writeAll(list: Product[]) {
  await fs.mkdir(dataDir(), { recursive: true });
  const tmp = `${productsFile()}.${randomBytes(4).toString("hex")}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(list, null, 2), "utf8");
  await fs.rename(tmp, productsFile());
}

export async function listProducts(): Promise<Product[]> {
  try {
    const raw = await fs.readFile(productsFile(), "utf8");
    return (JSON.parse(raw) as Product[]).map(normalize);
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") {
      await writeAll(SEED_PRODUCTS);
      return SEED_PRODUCTS;
    }
    throw err;
  }
}

export async function listPublished(): Promise<Product[]> {
  return (await listProducts()).filter((p) => p.published);
}

export async function getProduct(id: string): Promise<Product | undefined> {
  return (await listProducts()).find((p) => p.id === id);
}

function slugify(s: string) {
  return (
    s
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "product"
  );
}

export async function createProduct(data: Omit<Product, "id">): Promise<Product> {
  const list = await listProducts();
  let id = slugify(data.name);
  while (list.some((p) => p.id === id)) id = `${slugify(data.name)}-${randomBytes(2).toString("hex")}`;
  const product = normalize({ ...data, id });
  // Newest first, so a new product appears at the top of the store.
  await writeAll([product, ...list]);
  return product;
}

export async function updateProduct(id: string, patch: Partial<Omit<Product, "id">>): Promise<Product | undefined> {
  const list = await listProducts();
  const i = list.findIndex((p) => p.id === id);
  if (i < 0) return undefined;
  const next = normalize({ ...list[i], ...patch, id });
  list[i] = next;
  await writeAll(list);
  return next;
}

export async function deleteProduct(id: string): Promise<Product | undefined> {
  const list = await listProducts();
  const found = list.find((p) => p.id === id);
  if (!found) return undefined;
  await writeAll(list.filter((p) => p.id !== id));
  return found;
}
