import {
  InstrumentSerif_400Regular,
  InstrumentSerif_400Regular_Italic,
} from "@expo-google-fonts/instrument-serif";
import { Session } from "@supabase/supabase-js";
import { useFonts } from "expo-font";
import { LinearGradient } from "expo-linear-gradient";
import * as Linking from "expo-linking";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import * as WebBrowser from "expo-web-browser";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import LoginScreen from "../auth/googlelogin";
import GrainOverlay from "../components/grain-overlay";
import { supabase } from "../lib/supabase";

WebBrowser.maybeCompleteAuthSession();

// Keep the splash screen visible while we fetch resources
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const [fontsLoaded] = useFonts({
    InstrumentSerif_400Regular,
    InstrumentSerif_400Regular_Italic,
  });

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setIsLoading(false);
    });

    const { data: authListener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setSession(session);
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
    if (fontsLoaded && !isLoading) {
      // Hide the splash screen once fonts are loaded and initial data is fetched
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, isLoading]);

  if (isLoading || !fontsLoaded) {
    return (
      <View style={styles.container}>
        <LinearGradient
          colors={["#271417", "#1a0d0f", "#271417"]}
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
          colors={["#271417", "#1a0d0f", "#271417"]}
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
        colors={["#271417", "#1a0d0f", "#271417"]}
        style={StyleSheet.absoluteFill}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />
      <Stack screenOptions={{ headerShown: false }} />
      <GrainOverlay opacity={0.4} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#271417",
  },
  safeArea: {
    flex: 1,
  },
});
