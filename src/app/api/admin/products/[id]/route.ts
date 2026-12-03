import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { deleteProduct, getProduct, updateProduct } from "@/lib/db";
import { removeProductImage, saveProductImage } from "@/lib/images";
import { parseFields } from "@/lib/productForm";

type Ctx = { params: Promise<{ id: string }> };

// Update a product. The "image" file is optional: leave it out to keep the current photo.
export async function PUT(req: Request, { params }: Ctx) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  const { id } = await params;

  const existing = await getProduct(id);
  if (!existing) return NextResponse.json({ error: "Product not found." }, { status: 404 });

  const fd = await req.formData();
  const parsed = parseFields(fd);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });

  let image = existing.image;
  const file = fd.get("image");
  const replaced = file instanceof File && file.size > 0;
  if (replaced) {
    try {
      image = await saveProductImage(file);
    } catch (err) {
      return NextResponse.json({ error: (err as Error).message }, { status: 400 });
    }
  }

  const product = await updateProduct(id, { ...parsed.value, image });
  if (replaced) await removeProductImage(existing.image);
  return NextResponse.json({ product });
}

export async function DELETE(_req: Request, { params }: Ctx) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  const { id } = await params;
  const removed = await deleteProduct(id);
  if (!removed) return NextResponse.json({ error: "Product not found." }, { status: 404 });
  await removeProductImage(removed.image);
  return NextResponse.json({ ok: true });
}
