import { Colors } from "@/constants/colors";
import { Links } from "@/constants/links";
import { Fonts } from "@/constants/typography";
import { signInWithOAuth } from "@/lib/auth";
import { Ionicons } from "@expo/vector-icons";
import * as Linking from "expo-linking";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import AppleLoginButton from "./AppleLoginButton";

export default function LoginScreen() {
  return (
    <View style={styles.container}>
      <View style={styles.hero}>
        <Text style={styles.title}>Recap</Text>
        <Text style={styles.subtitle}>Shoot now, Recap later</Text>
      </View>

      <View style={styles.buttons}>
        <AppleLoginButton />
        <TouchableOpacity
          style={styles.googleButton}
          onPress={() => signInWithOAuth("google")}
          activeOpacity={0.8}
        >
          <Ionicons name="logo-google" size={16} color={Colors.text.black} />
          <Text style={styles.googleButtonText}>Continue with Google</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.footer}>
        <Text
          onPress={() => Linking.openURL(Links.privacy)}
          style={styles.footerLink}
        >
          Privacy Policy
        </Text>
        <Text
          onPress={() => Linking.openURL(Links.terms)}
          style={styles.footerLink}
        >
          Terms of Service
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 32,
    paddingTop: 20,
    paddingBottom: 24,
  },
  hero: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    fontSize: 100,
    fontWeight: "900",
    fontFamily: Fonts.serif,
    color: Colors.text.primary,
    letterSpacing: 4,
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 28,
    color: Colors.text.warm,
    textAlign: "center",
    fontWeight: "400",
  },
  buttons: {
    gap: 12,
    marginBottom: 24,
  },
  googleButton: {
    backgroundColor: Colors.background.white,
    borderRadius: 70,
    paddingHorizontal: 24,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderWidth: 2,
    borderColor: Colors.text.black,
    width: "100%",
    height: 60,
  },
  googleButtonText: {
    color: Colors.text.black,
    fontSize: 23,
    fontWeight: "500",
  },
  footer: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  footerLink: {
    fontSize: 13,
    color: Colors.text.warm,
    textAlign: "center",
  },
});
