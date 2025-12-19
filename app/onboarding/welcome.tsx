import { Colors } from "@/constants/colors";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import GrainOverlay from "../../components/grain-overlay";

export default function WelcomeScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={Colors.gradients.background}
        style={StyleSheet.absoluteFill}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />
      <GrainOverlay opacity={0.4} />
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.content}>
          <View style={styles.heroSection}>
            <Text style={styles.title}>Welcome to Recap</Text>
            <Text style={styles.subtitle}>
              Your personal time capsule for memories
            </Text>
          </View>

          {/* <View style={styles.iconContainer}>
            <Ionicons name="camera" size={80} color={Colors.accent.active} />
          </View> */}
          <Image
            contentFit="contain"
            source={require("../../assets/images/welcome.png")}
            style={styles.image}
          />

          <View style={styles.descriptionSection}>
            <Text style={styles.description}>
              Capture moments now and rediscover them later. Recap helps you
              preserve your memories and relive them when the time is right.
            </Text>
          </View>

          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={styles.primaryButton}
              onPress={() => router.push("/onboarding/features")}
              activeOpacity={0.8}
            >
              <Text style={styles.primaryButtonText}>Get Started</Text>
              <Ionicons
                name="arrow-forward"
                size={20}
                color={Colors.text.black}
              />
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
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
  content: {
    flex: 1,
    paddingHorizontal: 32,
    paddingTop: 40,
    paddingBottom: 24,
    justifyContent: "space-between",
  },
  heroSection: {
    alignItems: "center",
    marginTop: 40,
  },
  title: {
    fontSize: 34,
    fontWeight: "900",
    fontFamily: "InstrumentSerif_400Regular_Italic",
    color: Colors.text.primary,
    letterSpacing: 2,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 18,
    color: Colors.text.secondary,
    textAlign: "center",
    fontWeight: "300",
    lineHeight: 24,
  },
  iconContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 40,
  },
  descriptionSection: {
    marginBottom: 40,
  },
  description: {
    fontSize: 16,
    color: Colors.text.secondary,
    textAlign: "center",
    lineHeight: 24,
    fontWeight: "300",
  },
  buttonContainer: {
    gap: 12,
  },
  primaryButton: {
    backgroundColor: Colors.background.white,
    borderRadius: 16,
    paddingVertical: 18,
    paddingHorizontal: 24,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    borderWidth: 2,
    borderColor: Colors.text.black,
  },
  primaryButtonText: {
    color: Colors.text.black,
    fontSize: 18,
    fontWeight: "600",
  },
  image: {
    width: 200,
    height: 300,
    alignSelf: "center",
  },
});


