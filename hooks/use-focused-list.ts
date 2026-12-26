import { useFocusEffect } from "@react-navigation/native";
import { useCallback, useState } from "react";
import { useRefresh } from "./use-refresh";

/**
 * Loads a list for the user and reloads it whenever the screen gains focus.
 * `fetchList` must be a stable function; returning null keeps the current items.
 */
export function useFocusedList<T>(
  userId: string | undefined,
  fetchList: (userId: string) => Promise<T[] | null>,
) {
  const [items, setItems] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    if (!userId) return;
    try {
      const result = await fetchList(userId);
      if (result) setItems(result);
    } finally {
      setLoading(false);
    }
  }, [userId, fetchList]);

  useFocusEffect(
    useCallback(() => {
      reload();
    }, [reload]),
  );

  return { items, loading, reload, ...useRefresh(reload) };
}
