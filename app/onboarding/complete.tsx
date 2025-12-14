import { Colors } from "@/constants/colors";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import GrainOverlay from "../../components/grain-overlay";
import { completeOnboarding } from "../../lib/onboarding";

export default function CompleteScreen() {
  const router = useRouter();

  const handleComplete = async () => {
    await completeOnboarding();
    router.replace("/(tabs)");
  };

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
          <View style={styles.heroWrapper}>
            <View style={styles.heroSection}>
              <View style={styles.iconContainer}>
                <Ionicons
                  name="checkmark-circle"
                  size={100}
                  color={Colors.accent.active}
                />
              </View>
              <Text style={styles.title}>You&apos;re All Set!</Text>
              <Text style={styles.subtitle}>
                Start capturing your memories and let Recap preserve them for
                later
              </Text>
            </View>
          </View>

          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={styles.primaryButton}
              onPress={handleComplete}
              activeOpacity={0.8}
            >
              <Text style={styles.primaryButtonText}>Start Capturing</Text>
              <Ionicons name="camera" size={20} color={Colors.text.black} />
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
  heroWrapper: {
    flex: 1,
    justifyContent: "center",
  },
  heroSection: {
    alignItems: "center",
  },
  iconContainer: {
    marginBottom: 10,
  },
  title: {
    fontSize: 42,
    fontWeight: "900",
    fontFamily: "InstrumentSerif_400Regular_Italic",
    color: Colors.text.primary,
    letterSpacing: 2,
    textAlign: "center",
    marginBottom: 16,
  },
  subtitle: {
    fontSize: 18,
    color: Colors.text.secondary,
    textAlign: "center",
    fontWeight: "300",
    lineHeight: 24,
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
});
