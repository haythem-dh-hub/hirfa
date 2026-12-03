export type Product = {
  id: string;
  name: string;
  category: string;
  city: string;
  maker: string;
  material: string;
  priceTnd: number;
  hours: number;
  stock: number;
  /** Edge-light colour for the card and the 3D scene */
  neon: string;
  blurb: string;
  /** Product photo URL. Uploaded photos live at /api/uploads/<file>.webp */
  image: string;
  /** "cover" fills the frame and crops the edges, "contain" shows the whole photo. Always centred. */
  fit: "cover" | "contain";
  /** Hidden products stay in the admin but do not show in the store. */
  published: boolean;
  /** Optional real 3D model (.glb) in /public/models. When set, it replaces the photo in 3D. */
  model?: string;
};

type Seed = Omit<Product, "fit" | "published">;
const seed = (p: Seed): Product => ({ fit: "cover", published: true, ...p });

/**
 * First-run catalogue. It is copied to data/products.json the first time the site starts.
 * After that, manage products in the admin dashboard at /admin.
 */
export const SEED_PRODUCTS: Product[] = [
  seed({
    // TEST PHOTO ONLY: this image carries another site's watermark. Replace it in /admin.
    id: "candle",
    name: "Cassia Jar Candle",
    category: "Candles",
    city: "Tunis",
    maker: "Your workshop",
    material: "Soy wax, cotton wick, jute twine",
    priceTnd: 35,
    hours: 3,
    stock: 20,
    neon: "#ffc46b",
    blurb: "Poured by hand into a small glass jar and tied with natural twine. Warm, soft light and a gentle scent.",
    image: "/products/candle.jpg",
  }),
  seed({
    id: "amphora",
    name: "Sejnane Amphora",
    category: "Ceramic",
    city: "Sejnane",
    maker: "Fatma B.",
    material: "Hand-modelled red clay, pit fired",
    priceTnd: 140,
    hours: 22,
    stock: 5,
    neon: "#3df2e0",
    blurb: "Modelled by hand without a wheel, burnished with a stone and fired in an open pit. Geometric patterns are drawn freehand in slip.",
    image: "/products/amphora.svg",
  }),
  seed({
    id: "lantern",
    name: "Kairouan Brass Lantern",
    category: "Metal",
    city: "Kairouan",
    maker: "Mounir T.",
    material: "Pierced brass, hand soldered",
    priceTnd: 215,
    hours: 30,
    stock: 3,
    neon: "#ff9a4d",
    blurb: "An eight-sided brass frame, pierced and soldered by hand. It throws star-shaped light across the whole room.",
    image: "/products/lantern.svg",
  }),
  seed({
    id: "basket",
    name: "Djerba Palm Basket",
    category: "Weave",
    city: "Djerba",
    maker: "Latifa H.",
    material: "Palm leaf, natural dye",
    priceTnd: 68,
    hours: 9,
    stock: 12,
    neon: "#b6ff5c",
    blurb: "Coiled and stitched from palm leaf in a tight knot pattern. Strong enough for market days, pretty enough to hang.",
    image: "/products/basket.svg",
  }),
  seed({
    id: "tile",
    name: "Zellige Star Tile",
    category: "Ceramic",
    city: "Nabeul",
    maker: "Atelier Ben Ali",
    material: "Glazed clay, cut by hand",
    priceTnd: 54,
    hours: 6,
    stock: 28,
    neon: "#6a8dff",
    blurb: "A single eight-point star, cut from glazed clay. Use one as a trivet or tile a wall with fifty.",
    image: "/products/tile.svg",
  }),
  seed({
    id: "pouf",
    name: "Leather Pouf",
    category: "Leather & Wool",
    city: "Tunis",
    maker: "Hedi S.",
    material: "Vegetable-tanned leather, hand stitched",
    priceTnd: 120,
    hours: 11,
    stock: 7,
    neon: "#ff5ca8",
    blurb: "Vegetable-tanned leather, stitched around a firm core. It softens and darkens with years of use.",
    image: "/products/pouf.svg",
  }),
  seed({
    id: "chechia",
    name: "Chechia, Souk Red",
    category: "Leather & Wool",
    city: "Tunis Medina",
    maker: "Atelier Zeghal",
    material: "Felted wool, silk tassel",
    priceTnd: 45,
    hours: 14,
    stock: 15,
    neon: "#ff6a5c",
    blurb: "Knitted, felted, brushed and shaped on a wooden block in the old medina. The tassel is silk.",
    image: "/products/chechia.svg",
  }),
];

export function categoriesOf(products: Product[]): string[] {
  return ["All", ...Array.from(new Set(products.map((p) => p.category)))];
}

export function formatTnd(n: number): string {
  return `${n} TND`;
}

/** True for images that should skip Next's image optimizer (SVG, uploads, previews). */
export function isRawImage(src: string): boolean {
  return /^(blob:|data:)/.test(src) || src.endsWith(".svg") || src.startsWith("/api/uploads/");
}
