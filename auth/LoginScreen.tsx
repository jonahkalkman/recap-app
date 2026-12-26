import Appear from "@/components/ui/appear";
import PressableScale from "@/components/ui/pressable-scale";
import { Colors } from "@/constants/colors";
import { Links } from "@/constants/links";
import { Fonts } from "@/constants/typography";
import { signInWithOAuth } from "@/lib/auth";
import * as Linking from "expo-linking";
import { GoogleLogo } from "phosphor-react-native";
import { StyleSheet, Text, View } from "react-native";
import AppleLoginButton from "./AppleLoginButton";

export default function LoginScreen() {
  return (
    <View style={styles.container}>
      <View style={styles.hero}>
        <Appear index={2}>
          <Text style={styles.title}>Recap</Text>
        </Appear>
        <Appear index={5}>
          <Text style={styles.subtitle}>Shoot now, Recap later</Text>
        </Appear>
      </View>

      <Appear index={8} style={styles.buttons}>
        <AppleLoginButton />
        <PressableScale
          style={styles.googleButton}
          onPress={() => signInWithOAuth("google")}
        >
          <GoogleLogo size={20} color={Colors.text.black} weight="bold" />
          <Text style={styles.googleButtonText}>Continue with Google</Text>
        </PressableScale>
      </Appear>

      <Appear index={8} style={styles.footer}>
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
      </Appear>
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
    fontSize: 112,
    fontFamily: Fonts.serif,
    color: Colors.text.primary,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 28,
    fontFamily: Fonts.serifItalic,
    color: Colors.text.secondary,
    textAlign: "center",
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
    gap: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  footerLink: {
    fontSize: 13,
    color: Colors.text.muted,
    textAlign: "center",
  },
});
