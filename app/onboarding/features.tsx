import { Colors } from "@/constants/colors";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import GrainOverlay from "../../components/grain-overlay";

const features = [
  {
    icon: "camera-outline",
    title: "Capture Moments",
    description: "Take photos that are hidden until the end of the month.",
  },
  {
    icon: "eye-outline",
    title: "Recap Later",
    description: "Relive your captured moments when the time comes.",
  },
  {
    icon: "people-outline",
    title: "Add Friends",
    description: "Add friends and see their moments and recaps of the month.",
  },
];

export default function FeaturesScreen() {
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
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.content}>
            <View style={styles.header}>
              <Text style={styles.title}>How It Works</Text>
              <Text style={styles.subtitle}>One month, one recap.</Text>
            </View>

            <View style={styles.featuresContainer}>
              {features.map((feature, index) => (
                <View key={index} style={styles.featureCard}>
                  <View style={styles.iconWrapper}>
                    <Ionicons
                      name={feature.icon as any}
                      size={30}
                      color={Colors.accent.active}
                    />
                  </View>
                  <View style={styles.featureContent}>
                    <Text style={styles.featureTitle}>{feature.title}</Text>
                    <Text style={styles.featureDescription}>
                      {feature.description}
                    </Text>
                  </View>
                </View>
              ))}
            </View>

            <View style={styles.buttonContainer}>
              <TouchableOpacity
                style={styles.secondaryButton}
                onPress={() => router.back()}
                activeOpacity={0.8}
              >
                <Text style={styles.secondaryButtonText}>Back</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.primaryButton}
                onPress={() => router.push("/onboarding/complete")}
                activeOpacity={0.8}
              >
                <Text style={styles.primaryButtonText}>Continue</Text>
                <Ionicons
                  name="arrow-forward"
                  size={20}
                  color={Colors.text.black}
                />
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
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
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 32,
    paddingTop: 40,
    paddingBottom: 24,
  },
  header: {
    alignItems: "center",
    marginBottom: 40,
  },
  title: {
    fontSize: 36,
    fontWeight: "900",
    fontFamily: "InstrumentSerif_400Regular_Italic",
    color: Colors.text.primary,
    letterSpacing: 2,
    textAlign: "center",
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    color: Colors.text.secondary,
    textAlign: "center",
    fontWeight: "300",
    lineHeight: 22,
  },
  featuresContainer: {
    gap: 24,
    marginBottom: 40,
    flex: 1,
  },
  featureCard: {
    backgroundColor: Colors.background.card,
    borderRadius: 20,
    padding: 12,
    alignItems: "center",
    borderWidth: 1,
    flexDirection: "row",
    justifyContent: "flex-start",
    borderColor: Colors.border.muted,
    gap: 12,
  },
  iconWrapper: {
    width: 60,
    height: 60,
    borderRadius: 40,
    backgroundColor: Colors.background.secondary,
    alignItems: "center",
    justifyContent: "center",
  },
  featureTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: Colors.text.primary,
    marginBottom: 6,
    fontFamily: "InstrumentSerif_400Regular",
    letterSpacing: 1,
    textAlign: "left",
  },
  featureDescription: {
    fontSize: 14,
    color: Colors.text.secondary,
    textAlign: "left",
    lineHeight: 20,
    fontWeight: "300",
    width: "100%",
  },
  buttonContainer: {
    flexDirection: "row",
    gap: 12,
    marginTop: "auto",
  },
  primaryButton: {
    flex: 1,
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
  secondaryButton: {
    flex: 1,
    backgroundColor: "transparent",
    borderRadius: 16,
    paddingVertical: 18,
    paddingHorizontal: 24,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: Colors.text.secondary,
  },
  secondaryButtonText: {
    color: Colors.text.secondary,
    fontSize: 18,
    fontWeight: "600",
  },
  featureContent: {
    flex: 1,
    alignItems: "flex-start",
  },
});









