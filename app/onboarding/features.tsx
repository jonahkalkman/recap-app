import OnboardingButton from "@/components/onboarding/OnboardingButton";
import OnboardingHeading from "@/components/onboarding/OnboardingHeading";
import OnboardingScreen from "@/components/onboarding/OnboardingScreen";
import { Colors } from "@/constants/colors";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

const FEATURES = [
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
] as const;

export default function FeaturesScreen() {
  const router = useRouter();

  return (
    <OnboardingScreen scrollable>
      <View style={styles.header}>
        <OnboardingHeading
          title="How It Works"
          subtitle="One month, one recap."
          titleStyle={styles.title}
          subtitleStyle={styles.subtitle}
        />
      </View>

      <View style={styles.features}>
        {FEATURES.map(({ icon, title, description }) => (
          <View key={title} style={styles.card}>
            <View style={styles.icon}>
              <Ionicons name={icon} size={30} color={Colors.accent.active} />
            </View>
            <View style={styles.cardContent}>
              <Text style={styles.cardTitle}>{title}</Text>
              <Text style={styles.cardDescription}>{description}</Text>
            </View>
          </View>
        ))}
      </View>

      <OnboardingButton
        title="Continue"
        onPress={() => router.push("/onboarding/complete")}
      />
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: "center",
    marginBottom: 40,
  },
  title: {
    fontSize: 36,
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    lineHeight: 22,
  },
  features: {
    gap: 24,
    marginBottom: 40,
    flex: 1,
  },
  card: {
    backgroundColor: Colors.background.card,
    borderRadius: 20,
    padding: 12,
    alignItems: "center",
    borderWidth: 1,
    flexDirection: "row",
    borderColor: Colors.border.muted,
    gap: 12,
  },
  icon: {
    width: 60,
    height: 60,
    borderRadius: 40,
    backgroundColor: Colors.background.secondary,
    alignItems: "center",
    justifyContent: "center",
  },
  cardContent: {
    flex: 1,
    alignItems: "flex-start",
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "500",
    color: Colors.text.primary,
    marginBottom: 6,
  },
  cardDescription: {
    fontSize: 14,
    color: Colors.text.secondary,
    lineHeight: 20,
    fontWeight: "300",
    width: "100%",
  },
});
