import LoginScreen from "@/auth/LoginScreen";
import GradientBackground from "@/components/ui/gradient-background";
import WaveBackground from "@/components/wave-background";
import { Colors } from "@/constants/colors";
import { useAuthGate } from "@/hooks/use-auth-gate";
import {
  InstrumentSerif_400Regular,
  InstrumentSerif_400Regular_Italic,
} from "@expo-google-fonts/instrument-serif";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import * as WebBrowser from "expo-web-browser";
import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { FadeOut } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

WebBrowser.maybeCompleteAuthSession();

SplashScreen.preventAutoHideAsync();
SplashScreen.setOptions({ fade: true, duration: 400 });

export default function RootLayout() {
  const { session, ready: authReady } = useAuthGate();
  // The keys are the font family names in constants/typography
  const [fontsLoaded] = useFonts({
    InstrumentSerif_400Regular,
    InstrumentSerif_400Regular_Italic,
  });
  const ready = authReady && fontsLoaded;

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  return (
    <View style={styles.container}>
      <GradientBackground />
      {ready && session && (
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: styles.screen,
            // Android slides like iOS, which has this by default
            animation: "ios_from_right",
          }}
        >
          <Stack.Screen name="(tabs)" options={{ animation: "fade" }} />
          <Stack.Screen name="friend-details" />
          <Stack.Screen name="profile" />
          <Stack.Screen
            name="capture"
            options={{ animation: "fade_from_bottom" }}
          />
          <Stack.Screen name="recap-detail" />
          <Stack.Screen name="modal" options={{ presentation: "modal" }} />
          <Stack.Screen name="onboarding" options={{ animation: "fade" }} />
        </Stack>
      )}
      {ready && !session && (
        <Animated.View
          exiting={FadeOut.duration(400)}
          style={StyleSheet.absoluteFill}
        >
          <WaveBackground
            lineCount={18}
            amplitude={25}
            speed={0.4}
            opacity={0.07}
          />
          <SafeAreaView style={styles.safeArea}>
            <LoginScreen />
          </SafeAreaView>
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.primary,
  },
  screen: {
    backgroundColor: Colors.background.primary,
  },
  safeArea: {
    flex: 1,
  },
});
