// Profile pictures (F8). Databases are bad at storing images, so the picture
// goes to file storage and the database keeps only its link (users.avatar_url).
//
// - Production: Vercel Blob (needs BLOB_READ_WRITE_TOKEN from the Vercel project).
// - Development without a token: the folder public/uploads on this computer.

import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { del, put } from "@vercel/blob";

export const AVATAR_MAX_BYTES = 2 * 1024 * 1024; // 2 MB

export class UploadError extends Error {}

/**
 * Recognise the image from its first bytes ("magic numbers"), not from the
 * file name or the type the browser claims: both are easy to fake.
 * SVG is not accepted: it can contain scripts.
 */
function detectImage(bytes: Uint8Array): { ext: string; type: string } | null {
  const starts = (...sig: number[]) => sig.every((b, i) => bytes[i] === b);
  if (starts(0xff, 0xd8, 0xff)) return { ext: "jpg", type: "image/jpeg" };
  if (starts(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)) return { ext: "png", type: "image/png" };
  const ascii = (from: number, to: number) => String.fromCharCode(...bytes.slice(from, to));
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return { ext: "webp", type: "image/webp" };
  return null;
}

const LOCAL_DIR = path.join(process.cwd(), "public", "uploads", "avatars");
const LOCAL_PREFIX = "/uploads/avatars/";

export async function saveAvatar(userId: number, file: File): Promise<string> {
  if (file.size === 0) throw new UploadError("Please choose a picture.");
  if (file.size > AVATAR_MAX_BYTES) throw new UploadError("The picture must be 2 MB or smaller.");

  const bytes = new Uint8Array(await file.arrayBuffer());
  const image = detectImage(bytes);
  if (!image) throw new UploadError("Please use a JPEG, PNG or WebP picture.");

  // A random name: nobody can guess other users' picture addresses.
  const name = `${userId}-${randomUUID()}.${image.ext}`;

  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const blob = await put(`avatars/${name}`, Buffer.from(bytes), { access: "public", contentType: image.type });
    return blob.url;
  }
  if (process.env.NODE_ENV !== "production") {
    await mkdir(LOCAL_DIR, { recursive: true });
    await writeFile(path.join(LOCAL_DIR, name), bytes);
    return LOCAL_PREFIX + name;
  }
  throw new UploadError("Picture upload is not available right now.");
}

/** Delete a previous picture. Best effort: a failure here must not break the profile update. */
export async function deleteAvatar(url: string | null) {
  if (!url) return;
  try {
    if (url.startsWith(LOCAL_PREFIX)) {
      await unlink(path.join(LOCAL_DIR, path.basename(url)));
    } else if (process.env.BLOB_READ_WRITE_TOKEN && url.includes(".blob.vercel-storage.com/")) {
      await del(url);
    }
  } catch {
    // ignore: the old file just stays in storage
  }
}
