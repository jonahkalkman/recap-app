import { supabase } from "@/lib/supabase";
import { Photo } from "@/types";
import { decode } from "base64-arraybuffer";

const PHOTOS_BUCKET = "photos";

/** Signed URL lifetimes, in seconds. */
export const ONE_DAY = 60 * 60 * 24;
export const ONE_WEEK = ONE_DAY * 7;

interface FetchPhotosOptions {
  ascending?: boolean;
  limit?: number;
  /** Lifetime of the signed URLs in seconds. */
  expiresIn?: number;
}

/** Fetch the photos of a recap with signed URLs, newest first by default. */
export async function fetchRecapPhotos(
  recapId: string,
  { ascending = false, limit, expiresIn = ONE_WEEK }: FetchPhotosOptions = {},
): Promise<Photo[]> {
  let query = supabase
    .from("photos")
    .select("id, storage_path, created_at")
    .eq("recap_id", recapId)
    .order("created_at", { ascending });
  if (limit) query = query.limit(limit);

  const { data, error } = await query;
  if (error) {
    console.error("Error fetching photos:", error);
    return [];
  }

  const photos = await Promise.all(
    data.map(async ({ id, storage_path, created_at }) => {
      const { data: signed, error: urlError } = await supabase.storage
        .from(PHOTOS_BUCKET)
        .createSignedUrl(storage_path, expiresIn);

      if (urlError) {
        console.error("Error creating signed URL:", urlError);
        return null;
      }
      return { id, url: signed.signedUrl, created_at };
    }),
  );

  return photos.filter((photo): photo is Photo => photo !== null);
}

export async function countRecapPhotos(recapId: string): Promise<number> {
  const { count } = await supabase
    .from("photos")
    .select("id", { count: "exact", head: true })
    .eq("recap_id", recapId);
  return count ?? 0;
}

/** Upload a photo and add it to a recap. Returns whether it was fully saved. */
export async function uploadRecapPhoto(
  userId: string,
  recapId: string,
  base64: string,
): Promise<boolean> {
  try {
    const storagePath = `${userId}/${Date.now()}.jpg`;
    const { error: uploadError } = await supabase.storage
      .from(PHOTOS_BUCKET)
      .upload(storagePath, decode(base64), {
        contentType: "image/jpeg",
        upsert: false,
      });

    if (uploadError) {
      console.error("Upload error:", uploadError);
      return false;
    }

    const { error: insertError } = await supabase.from("photos").insert({
      recap_id: recapId,
      storage_path: storagePath,
      user_id: userId,
    });
    if (insertError) {
      console.error("Error saving photo:", insertError);
      // Without a database record the uploaded file would never be shown
      await supabase.storage.from(PHOTOS_BUCKET).remove([storagePath]);
      return false;
    }

    return true;
  } catch (error) {
    console.error("Upload failed:", error);
    return false;
  }
}
