// import { promises as fs } from "fs";
// import path from "path";
// import { randomBytes } from "crypto";
// import sharp from "sharp";
// import { uploadsDir } from "./db";

// export const MAX_BYTES = 8 * 1024 * 1024;
// const ALLOWED = ["image/jpeg", "image/png", "image/webp"];

// /**
//  * Saves an uploaded photo: fixes phone rotation, caps the size, converts to WebP and drops
//  * metadata (including GPS location). The photo keeps its own shape; the card centres it.
//  * Returns the public URL.
//  */
// export async function saveProductImage(file: File): Promise<string> {
//   if (!ALLOWED.includes(file.type)) throw new Error("Use a JPG, PNG or WebP photo.");
//   if (file.size > MAX_BYTES) throw new Error("The photo is larger than 8 MB. Resize it and try again.");

//   let out: Buffer;
//   try {
//     out = await sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 60_000_000 })
//       .rotate()
//       .resize({ width: 1600, height: 2000, fit: "inside", withoutEnlargement: true })
//       .webp({ quality: 85 })
//       .toBuffer();
//   } catch {
//     throw new Error("That file could not be read as an image.");
//   }

//   const name = `${randomBytes(8).toString("hex")}.webp`;
//   await fs.mkdir(uploadsDir(), { recursive: true });
//   await fs.writeFile(path.join(uploadsDir(), name), out);
//   return `/api/uploads/${name}`;
// }

// export async function removeProductImage(url: string): Promise<void> {
//   const m = /^\/api\/uploads\/([a-f0-9]{16}\.webp)$/.exec(url);
//   if (!m) return; // seed images in /public are never deleted
//   await fs.unlink(path.join(uploadsDir(), m[1])).catch(() => undefined);
// }
// ----------------------------------------------------------------------------------
import { promises as fs } from "fs";
import path from "path";
import { randomBytes } from "crypto";
import sharp from "sharp";
import { uploadsDir } from "./db";

export const MAX_BYTES = 8 * 1024 * 1024;
const ALLOWED = ["image/jpeg", "image/png", "image/webp"];

/**
 * Saves an uploaded photo: fixes phone rotation, caps the size, converts to WebP and drops
 * metadata (including GPS location). The photo keeps its own shape; the card centres it.
 * Returns the public URL.
 */
/** Looks at the first bytes, because a file name or browser type can lie. */
function sniff(b: Buffer): "jpeg" | "png" | "webp" | "heic" | "other" {
  if (b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "jpeg";
  if (b.length > 4 && b.subarray(0, 4).toString("hex") === "89504e47") return "png";
  if (b.length > 12 && b.subarray(0, 4).toString() === "RIFF" && b.subarray(8, 12).toString() === "WEBP") return "webp";
  if (b.length > 12 && b.subarray(4, 8).toString() === "ftyp") {
    const brand = b.subarray(8, 12).toString();
    if (["heic", "heix", "hevc", "hevx", "mif1", "msf1", "heim", "heis"].includes(brand)) return "heic";
  }
  return "other";
}

export async function saveProductImage(file: File): Promise<string> {
  if (!ALLOWED.includes(file.type)) throw new Error("Use a JPG, PNG or WebP photo.");
  if (file.size > MAX_BYTES) throw new Error("The photo is larger than 8 MB. Resize it and try again.");

  const input = Buffer.from(await file.arrayBuffer());
  if (sniff(input) === "heic") {
    throw new Error("This is an iPhone HEIC photo with a .jpg name. Export it as a real JPG or PNG and try again.");
  }

  let out: Buffer;
  try {
    // failOn "none": accept photos with small defects (common from phones, WhatsApp and editors)
    // instead of rejecting them.
    out = await sharp(input, { failOn: "none", limitInputPixels: 300_000_000 })
      .rotate()
      .resize({ width: 1600, height: 2000, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 85 })
      .toBuffer();
  } catch (err) {
    console.error("[upload] could not process the photo:", err);
    const detail = process.env.NODE_ENV !== "production" ? ` Details: ${(err as Error).message}` : "";
    throw new Error(`That file could not be read as an image.${detail}`);
  }

  const name = `${randomBytes(8).toString("hex")}.webp`;
  await fs.mkdir(uploadsDir(), { recursive: true });
  await fs.writeFile(path.join(uploadsDir(), name), out);
  return `/api/uploads/${name}`;
}

export async function removeProductImage(url: string): Promise<void> {
  const m = /^\/api\/uploads\/([a-f0-9]{16}\.webp)$/.exec(url);
  if (!m) return; // seed images in /public are never deleted
  await fs.unlink(path.join(uploadsDir(), m[1])).catch(() => undefined);
}