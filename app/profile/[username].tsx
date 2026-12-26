import LoadingView from "@/components/ui/loading-view";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect } from "react";

/** Target of shared profile links: finds the user on the friends screen. */
export default function SharedProfileScreen() {
  const { username } = useLocalSearchParams<{ username: string }>();

  useEffect(() => {
    router.dismissTo({
      pathname: "/(tabs)/friends",
      params: { search: username },
    });
  }, [username]);

  return <LoadingView />;
}
