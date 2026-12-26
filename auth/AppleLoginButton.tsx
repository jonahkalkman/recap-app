import { Colors } from "@/constants/colors";
import { signInWithOAuth } from "@/lib/auth";
import { supabase } from "@/lib/supabase";
import * as AppleAuthentication from "expo-apple-authentication";
import { Platform, StyleSheet, Text, TouchableOpacity } from "react-native";

const { AppleAuthenticationScope } = AppleAuthentication;

/** Native sign in, exchanging Apple's identity token for a session. */
async function signInNatively() {
  const credential = await AppleAuthentication.signInAsync({
    requestedScopes: [
      AppleAuthenticationScope.FULL_NAME,
      AppleAuthenticationScope.EMAIL,
    ],
  });
  if (!credential.identityToken) {
    throw new Error("Apple Sign In failed - no identity token");
  }

  const { error } = await supabase.auth.signInWithIdToken({
    provider: "apple",
    token: credential.identityToken,
  });
  if (error) throw error;
}

async function signInWithApple() {
  try {
    if (Platform.OS === "ios") {
      await signInNatively();
    } else {
      await signInWithOAuth("apple");
    }
  } catch (error: any) {
    if (error.code !== "ERR_REQUEST_CANCELED") {
      console.error("Apple Sign In error:", error);
    }
  }
}

export default function AppleLoginButton() {
  if (Platform.OS === "ios") {
    return (
      <AppleAuthentication.AppleAuthenticationButton
        buttonType={AppleAuthentication.AppleAuthenticationButtonType.CONTINUE}
        buttonStyle={AppleAuthentication.AppleAuthenticationButtonStyle.WHITE}
        cornerRadius={70}
        style={styles.nativeButton}
        onPress={signInWithApple}
      />
    );
  }

  return (
    <TouchableOpacity
      style={styles.button}
      onPress={signInWithApple}
      activeOpacity={0.8}
    >
      <Text style={styles.buttonText}>Continue with Apple</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  nativeButton: {
    width: "100%",
    height: 60,
  },
  button: {
    backgroundColor: Colors.background.black,
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 24,
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
  },
  buttonText: {
    color: Colors.text.primary,
    fontSize: 16,
    fontWeight: "600",
  },
});
