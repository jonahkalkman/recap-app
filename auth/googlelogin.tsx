import { Colors } from "@/constants/colors";
import { Ionicons } from "@expo/vector-icons";
import * as Linking from "expo-linking";
import { useRouter } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { supabase } from "../lib/supabase";
import AppleLogin from "./appleLogin";

const redirectTo = Linking.createURL("auth/callback");

type Provider = "google" | "apple" | "facebook";

export default function LoginScreen() {
  const router = useRouter();
  async function signInWithProvider(provider: Provider) {
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo,
        skipBrowserRedirect: true,
      },
    });

    if (error) {
      console.log(`${provider} error:`, error);
      return;
    }

    if (data?.url) {
      const result = await WebBrowser.openAuthSessionAsync(
        data.url,
        redirectTo
      );

      if (result.type === "success") {
        const url = new URL(result.url);
        const hashParams = new URLSearchParams(url.hash.slice(1));
        const accessToken = hashParams.get("access_token");
        const refreshToken = hashParams.get("refresh_token");

        if (accessToken && refreshToken) {
          await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          });
        }
      }
    }
  }

  return (
    <View style={styles.container}>
      <View style={styles.heroSection}>
        <Text style={styles.title}>RECAP</Text>
        <Text style={styles.subtitle}>Shoot now, Recap later</Text>
      </View>

      <View style={styles.buttonContainer}>
        <AppleLogin />
        <TouchableOpacity
          style={styles.outlineButton}
          onPress={() => signInWithProvider("google")}
          activeOpacity={0.8}
        >
          <Ionicons name="logo-google" size={16} color={Colors.text.black} />
          <Text style={styles.outlineButtonText}>Continue with Google</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.footer}>
        <Text style={styles.termsText}>
          By continuing you agree to our{" "}
          <Text
            onPress={() => {
              Linking.openURL("https://recaplater.com/terms");
            }}
            style={styles.termsLink}
          >
            terms
          </Text>{" "}
          of chaos.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "transparent",
    paddingHorizontal: 32,
    paddingTop: 20,
    paddingBottom: 24,
  },
  brand: {
    fontFamily: "System",
    fontSize: 24,
    color: Colors.text.secondary,
    fontWeight: "300",
    letterSpacing: 1,
  },
  heroSection: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    fontSize: 72,
    fontWeight: "900",
    fontFamily: "InstrumentSerif_400Regular",
    color: Colors.text.primary,
    letterSpacing: 4,
  },
  subtitle: {
    fontSize: 20,
    color: Colors.text.primary,
    fontStyle: "italic",
    textAlign: "center",
    fontWeight: "300",
  },
  buttonContainer: {
    gap: 12,
    marginBottom: 24,
  },
  appleButton: {
    backgroundColor: Colors.background.white,
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 24,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  appleButtonText: {
    color: Colors.text.primary,
    fontSize: 16,
    fontWeight: "600",
  },
  outlineButton: {
    backgroundColor: Colors.background.white,
    borderRadius: 12,
    paddingHorizontal: 24,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    borderWidth: 2,
    borderColor: Colors.text.black,
    width: "100%",
    height: 50,
  },
  outlineButtonText: {
    color: Colors.text.black,
    fontSize: 18,
    fontWeight: "600",
  },
  footer: {
    alignItems: "center",
    position: "relative",
  },
  asterisk: {
    position: "absolute",
    right: 0,
    top: -20,
    fontSize: 16,
    color: Colors.text.secondary,
  },
  termsText: {
    fontSize: 13,
    color: Colors.text.primary,
    textAlign: "center",
  },
  termsLink: {
    textDecorationLine: "underline",
  },
});
