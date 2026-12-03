import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { createProduct } from "@/lib/db";
import { saveProductImage } from "@/lib/images";
import { parseFields } from "@/lib/productForm";

// Create a product. Body is multipart form data: the text fields plus an "image" file.
export async function POST(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Not signed in." }, { status: 401 });

  const fd = await req.formData();
  const parsed = parseFields(fd);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });

  const file = fd.get("image");
  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json({ error: "Add a product photo." }, { status: 400 });
  }

  let image: string;
  try {
    image = await saveProductImage(file);
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 400 });
  }

  const product = await createProduct({ ...parsed.value, image });
  return NextResponse.json({ product }, { status: 201 });
}
