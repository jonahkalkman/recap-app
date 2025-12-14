import * as Linking from "expo-linking";
import { useRouter } from "expo-router";
import { useEffect } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { hasCompletedOnboarding } from "../../lib/onboarding";
import { supabase } from "../../lib/supabase";

export default function AuthCallback() {
  const router = useRouter();

  useEffect(() => {
    // Handle the OAuth callback
    const handleCallback = async () => {
      const url = await Linking.getInitialURL();

      if (url) {
        await handleAuthUrl(url);
      }
    };

    // Listen for incoming links while on this screen
    const subscription = Linking.addEventListener("url", async (event) => {
      await handleAuthUrl(event.url);
    });

    handleCallback();

    return () => subscription.remove();
  }, []);

  const handleAuthUrl = async (url: string) => {
    try {
      const parsedUrl = new URL(url);

      // Supabase returns tokens in hash fragment
      const hashParams = new URLSearchParams(parsedUrl.hash.slice(1));
      const accessToken = hashParams.get("access_token");
      const refreshToken = hashParams.get("refresh_token");

      if (accessToken && refreshToken) {
        const { error } = await supabase.auth.setSession({
          access_token: accessToken,
          refresh_token: refreshToken,
        });

        if (error) {
          console.error("Error setting session:", error);
        } else {
          // Check if user has completed onboarding
          const completed = await hasCompletedOnboarding();
          if (completed) {
            router.replace("/(tabs)");
          } else {
            router.replace("/onboarding/welcome");
          }
          return;
        }
      }

      // Fallback: Navigate to home after handling
      router.replace("/");
    } catch (error) {
      console.error("Error handling auth callback:", error);
      // On error, check onboarding status
      const completed = await hasCompletedOnboarding();
      if (completed) {
        router.replace("/(tabs)");
      } else {
        router.replace("/onboarding/welcome");
      }
    }
  };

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
    backgroundColor: "#fff",
  },
});
