import { NextResponse } from "next/server";
import Stripe from "stripe";
import { listPublished } from "@/lib/db";

export async function POST(req: Request) {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) {
    return NextResponse.json(
      { error: "Payments are not connected yet. Add STRIPE_SECRET_KEY (see README)." },
      { status: 501 },
    );
  }

  let body: { items?: Record<string, number> };
  try {
    body = (await req.json()) as { items?: Record<string, number> };
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  // Never trust prices from the browser: look every product up in the catalogue.
  const catalogue = await listPublished();
  const lines = Object.entries(body.items ?? {}).flatMap(([id, rawQty]) => {
    const product = catalogue.find((p) => p.id === id);
    const qty = Math.floor(Number(rawQty));
    if (!product || !(qty > 0) || qty > 20 || qty > product.stock) return [];
    return [{ product, qty }];
  });
  if (lines.length === 0) {
    return NextResponse.json({ error: "Your cart is empty or items are out of stock." }, { status: 400 });
  }

  const currency = (process.env.PAYMENT_CURRENCY ?? "eur").toLowerCase();
  const rate = Number(process.env.TND_TO_CURRENCY_RATE ?? "0.30");
  const origin = process.env.NEXT_PUBLIC_SITE_URL || new URL(req.url).origin;

  try {
    const stripe = new Stripe(key);
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: lines.map(({ product, qty }) => ({
        quantity: qty,
        price_data: {
          currency,
          unit_amount: Math.round(product.priceTnd * rate * 100),
          product_data: { name: product.name },
        },
      })),
      success_url: `${origin}/?paid=1`,
      cancel_url: `${origin}/`,
    });
    return NextResponse.json({ url: session.url });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Could not start checkout." }, { status: 500 });
  }
}
