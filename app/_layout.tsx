import { Colors } from "@/constants/colors";
import {
  InstrumentSerif_400Regular,
  InstrumentSerif_400Regular_Italic,
} from "@expo-google-fonts/instrument-serif";
import { Session } from "@supabase/supabase-js";
import { useFonts } from "expo-font";
import { LinearGradient } from "expo-linear-gradient";
import * as Linking from "expo-linking";
import { Stack, useRouter } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import * as WebBrowser from "expo-web-browser";
import { useEffect, useRef, useState } from "react";
import { StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import LoginScreen from "../auth/googlelogin";
import GrainOverlay from "../components/grain-overlay";
import { hasCompletedOnboarding } from "../lib/onboarding";
import { supabase } from "../lib/supabase";

WebBrowser.maybeCompleteAuthSession();

// Keep the splash screen visible while we fetch resources
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [onboardingChecked, setOnboardingChecked] = useState(false);
  const router = useRouter();
  const hasRedirectedRef = useRef(false);

  const [fontsLoaded] = useFonts({
    InstrumentSerif_400Regular,
    InstrumentSerif_400Regular_Italic,
  });

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data }) => {
      setSession(data.session);
      if (data.session) {
        // Check onboarding status when session exists (on app start)
        const completed = await hasCompletedOnboarding();
        if (!completed && !hasRedirectedRef.current) {
          hasRedirectedRef.current = true;
          // Only redirect if we're not already on an onboarding route
          // This prevents redirect loops
          setTimeout(() => {
            router.replace("/onboarding/welcome");
          }, 100);
        }
        setOnboardingChecked(true);
      } else {
        setOnboardingChecked(true);
      }
      setIsLoading(false);
    });

    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        setSession(session);
        if (session) {
          // Check onboarding status when session changes
          const completed = await hasCompletedOnboarding();
          if (!completed && !hasRedirectedRef.current) {
            hasRedirectedRef.current = true;
            // Redirect to onboarding if not completed
            // The callback will handle this for new logins, but this handles
            // cases where session is restored
            setTimeout(() => {
              router.replace("/onboarding/welcome");
            }, 100);
          }
          setOnboardingChecked(true);
        } else {
          setOnboardingChecked(true);
          hasRedirectedRef.current = false; // Reset on logout
        }
      }
    );

    // Handle deep links for auth
    const handleDeepLink = async (url: string) => {
      if (url.includes("access_token")) {
        const parsedUrl = new URL(url);
        const hashParams = new URLSearchParams(parsedUrl.hash.slice(1));
        const accessToken = hashParams.get("access_token");
        const refreshToken = hashParams.get("refresh_token");

        if (accessToken && refreshToken) {
          await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          });
        }
      }
    };

    // Check initial URL
    Linking.getInitialURL().then((url) => {
      if (url) handleDeepLink(url);
    });

    // Listen for URL changes
    const subscription = Linking.addEventListener("url", (event) => {
      handleDeepLink(event.url);
    });

    return () => {
      authListener.subscription.unsubscribe();
      subscription.remove();
    };
  }, []);

  useEffect(() => {
    if (fontsLoaded && !isLoading && onboardingChecked) {
      // Hide the splash screen once fonts are loaded and initial data is fetched
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, isLoading, onboardingChecked]);

  if (isLoading || !fontsLoaded || !onboardingChecked) {
    return (
      <View style={styles.container}>
        <LinearGradient
          colors={Colors.gradients.background}
          style={StyleSheet.absoluteFill}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        />
        <GrainOverlay opacity={0.4} />
      </View>
    );
  }

  if (!session) {
    return (
      <View style={styles.container}>
        <LinearGradient
          colors={Colors.gradients.background}
          style={StyleSheet.absoluteFill}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        />
        <SafeAreaView style={styles.safeArea}>
          <LoginScreen />
        </SafeAreaView>
        <GrainOverlay opacity={0.4} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={Colors.gradients.background}
        style={StyleSheet.absoluteFill}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="friends" />
        <Stack.Screen name="friend-details" />
        <Stack.Screen name="profile" />
        <Stack.Screen name="modal" options={{ presentation: "modal" }} />
        <Stack.Screen name="onboarding" />
      </Stack>
      <GrainOverlay opacity={0.4} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.primary,
  },
  safeArea: {
    flex: 1,
  },
});
