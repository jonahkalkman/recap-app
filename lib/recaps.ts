import { countRecapPhotos, fetchRecapPhotos, ONE_DAY } from "@/lib/photos";
import { supabase } from "@/lib/supabase";
import { ActiveRecap, MonthlyRecap, PastRecap } from "@/types";

export const MAX_PHOTOS_PER_RECAP = 10;
export const THUMBNAILS_PER_RECAP = 3;

/** Recaps that are still open, the first to close on top. Null on failure. */
export async function fetchActiveRecaps(
  userId: string,
): Promise<ActiveRecap[] | null> {
  const { data } = await supabase
    .from("recaps")
    .select("id, title, closes_at")
    .eq("user_id", userId)
    .not("closes_at", "is", null)
    .gt("closes_at", new Date().toISOString())
    .order("closes_at", { ascending: true });

  if (!data) return null;

  return Promise.all(
    data.map(async (recap) => ({
      ...recap,
      photo_count: await countRecapPhotos(recap.id),
    })),
  );
}

/** Closed recaps, including older monthly recaps without `closes_at`. */
export async function fetchPastRecaps(
  userId: string,
): Promise<PastRecap[] | null> {
  const { data } = await supabase
    .from("recaps")
    .select("id, title, closes_at, month, year")
    .eq("user_id", userId)
    .or(`closes_at.is.null,closes_at.lte.${new Date().toISOString()}`)
    .order("created_at", { ascending: false });

  if (!data) return null;

  return Promise.all(
    data.map(async (recap) => {
      const [photo_count, photos] = await Promise.all([
        countRecapPhotos(recap.id),
        fetchRecapPhotos(recap.id, {
          limit: THUMBNAILS_PER_RECAP,
          expiresIn: ONE_DAY,
        }),
      ]);
      return { ...recap, photo_count, thumbnails: photos.map((p) => p.url) };
    }),
  );
}

/** Monthly recaps are revealed once their month is over. */
function isRecapRevealed(month: number, year: number): boolean {
  const now = new Date();
  const currentYear = now.getFullYear();
  return (
    year < currentYear || (year === currentYear && month < now.getMonth() + 1)
  );
}

/** Revealed recaps of a user that contain photos, newest first. */
export async function fetchRevealedRecaps(
  userId: string,
): Promise<MonthlyRecap[]> {
  const { data, error } = await supabase
    .from("recaps")
    .select("id, month, year")
    .eq("user_id", userId)
    .order("year", { ascending: false })
    .order("month", { ascending: false });

  if (error) {
    console.error("Error fetching recaps:", error);
    return [];
  }

  const recaps = await Promise.all(
    data
      .filter((recap) => isRecapRevealed(recap.month, recap.year))
      .map(async (recap) => ({
        ...recap,
        photoCount: await countRecapPhotos(recap.id),
      })),
  );
  return recaps.filter((recap) => recap.photoCount > 0);
}

/** Create a recap that closes after `durationMs`. Throws on failure. */
export async function createRecap(
  userId: string,
  title: string,
  durationMs: number,
): Promise<void> {
  const now = new Date();
  const { error } = await supabase.from("recaps").insert({
    user_id: userId,
    title,
    closes_at: new Date(now.getTime() + durationMs).toISOString(),
    month: now.getMonth() + 1,
    year: now.getFullYear(),
  });
  if (error) throw error;
}
