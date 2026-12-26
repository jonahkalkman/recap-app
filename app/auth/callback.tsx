import Screen from "@/components/ui/screen";
import LoadingView from "@/components/ui/loading-view";
import { getPostAuthRoute, setSessionFromUrl } from "@/lib/auth";
import * as Linking from "expo-linking";
import { router } from "expo-router";
import { useEffect } from "react";

async function handleAuthUrl(url: string) {
  try {
    const signedIn = await setSessionFromUrl(url);
    router.replace(signedIn ? await getPostAuthRoute() : "/");
  } catch (error) {
    console.error("Error handling auth callback:", error);
    router.replace(await getPostAuthRoute());
  }
}

/** Handles the redirect of an OAuth provider. */
export default function AuthCallback() {
  useEffect(() => {
    Linking.getInitialURL().then((url) => {
      if (url) handleAuthUrl(url);
    });

    // Listen for incoming links while on this screen
    const subscription = Linking.addEventListener("url", ({ url }) =>
      handleAuthUrl(url),
    );
    return () => subscription.remove();
  }, []);

  return (
    <Screen>
      <LoadingView />
    </Screen>
  );
}
