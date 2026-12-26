import { fetchRecapPhotos } from "@/lib/photos";
import { fetchRevealedRecaps } from "@/lib/recaps";
import { MonthlyRecap, Photo } from "@/types";
import { useEffect, useState } from "react";

/** Revealed monthly recaps of a user, with the photos of the selected one. */
export function useMonthlyRecaps(userId: string | undefined) {
  const [recaps, setRecaps] = useState<MonthlyRecap[]>([]);
  const [selectedRecap, setSelectedRecap] = useState<MonthlyRecap | null>(null);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingPhotos, setLoadingPhotos] = useState(false);

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;

    fetchRevealedRecaps(userId)
      .then((result) => {
        if (cancelled) return;
        setRecaps(result);
        setSelectedRecap(result[0] ?? null);
      })
      .catch((error) => console.error("Error fetching recaps:", error))
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [userId]);

  useEffect(() => {
    if (!selectedRecap) return;
    // Ignore the response when another month is selected in the meantime
    let cancelled = false;

    setLoadingPhotos(true);
    fetchRecapPhotos(selectedRecap.id)
      .then((result) => {
        if (!cancelled) setPhotos(result);
      })
      .catch((error) => console.error("Error fetching photos:", error))
      .finally(() => {
        if (!cancelled) setLoadingPhotos(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedRecap]);

  return {
    recaps,
    selectedRecap,
    selectRecap: setSelectedRecap,
    photos,
    loading,
    loadingPhotos,
  };
}
