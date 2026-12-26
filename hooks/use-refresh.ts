import { useState } from "react";

/** State for a pull-to-refresh control. */
export function useRefresh(refresh: () => Promise<unknown>) {
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  };

  return { refreshing, onRefresh };
}
