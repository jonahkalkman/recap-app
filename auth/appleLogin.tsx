import { Colors } from "@/constants/colors";
import * as AppleAuthentication from "expo-apple-authentication";
import * as Linking from "expo-linking";
import * as WebBrowser from "expo-web-browser";
import { Platform, StyleSheet, Text, TouchableOpacity } from "react-native";
import { supabase } from "../lib/supabase";

const redirectTo = Linking.createURL("auth/callback");

export default function AppleLogin() {
  const signInWithApple = async () => {
    try {
      // For iOS, use native Apple Authentication
      if (Platform.OS === "ios") {
        const credential = await AppleAuthentication.signInAsync({
          requestedScopes: [
            AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
            AppleAuthentication.AppleAuthenticationScope.EMAIL,
          ],
        });

        if (!credential.identityToken) {
          throw new Error("Apple Sign In failed - no identity token");
        }

        // Exchange the credential with Supabase
        const { data, error } = await supabase.auth.signInWithIdToken({
          provider: "apple",
          token: credential.identityToken,
        });

        if (error) {
          console.error("Supabase Apple Sign In error:", error);
          return;
        }

        if (data.session) {
          // Successfully signed in
          console.log("Apple Sign In successful");
        }
      } else {
        // For web/Android, use OAuth flow (similar to Google login)
        const { data, error } = await supabase.auth.signInWithOAuth({
          provider: "apple",
          options: {
            redirectTo,
            skipBrowserRedirect: true,
          },
        });

        if (error) {
          console.log("Apple OAuth error:", error);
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
    } catch (error: any) {
      if (error.code === "ERR_REQUEST_CANCELED") {
        // User canceled the sign-in
        console.log("Apple Sign In canceled");
      } else {
        console.error("Apple Sign In error:", error);
      }
    }
  };

  // For iOS, use native Apple button
  if (Platform.OS === "ios") {
    return (
      <AppleAuthentication.AppleAuthenticationButton
        buttonType={AppleAuthentication.AppleAuthenticationButtonType.CONTINUE}
        buttonStyle={AppleAuthentication.AppleAuthenticationButtonStyle.WHITE}
        cornerRadius={12}
        style={styles.appleButtonNative}
        onPress={signInWithApple}
      />
    );
  }

  // For web/Android, use custom button with OAuth
  return (
    <TouchableOpacity
      style={styles.appleButtonFallback}
      onPress={signInWithApple}
      activeOpacity={0.8}
    >
      <Text style={styles.appleButtonText}>Continue with Apple</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  appleButtonNative: {
    width: "100%",
    height: 50,
  },
  appleButtonFallback: {
    backgroundColor: Colors.background.black,
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 24,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    width: "100%",
  },
  appleButtonText: {
    color: Colors.text.primary,
    fontSize: 16,
    fontWeight: "600",
  },
});
