import { Colors } from "@/constants/colors";
import { getPostAuthRoute, setSessionFromUrl } from "@/lib/auth";
import * as Linking from "expo-linking";
import { router } from "expo-router";
import { useEffect } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";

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
    <View style={styles.container}>
      <ActivityIndicator size="large" color="#4285F4" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.background.white,
  },
});
