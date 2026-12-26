import OnboardingHeading from "@/components/onboarding/OnboardingHeading";
import OnboardingScreen from "@/components/onboarding/OnboardingScreen";
import Appear from "@/components/ui/appear";
import Button from "@/components/ui/button";
import { Colors } from "@/constants/colors";
import { CARD_RADIUS } from "@/constants/layout";
import { TextStyles } from "@/constants/typography";
import { useRouter } from "expo-router";
import { Camera, Eye, Users } from "phosphor-react-native";
import { StyleSheet, Text, View } from "react-native";

const FEATURES = [
  {
    icon: Camera,
    title: "Capture Moments",
    description:
      "Start a recap and take photos that stay hidden until it closes.",
  },
  {
    icon: Eye,
    title: "Recap Later",
    description: "Relive your captured moments when the time comes.",
  },
  {
    icon: Users,
    title: "Add Friends",
    description: "Add friends and look back at their past recaps.",
  },
] as const;

export default function FeaturesScreen() {
  const router = useRouter();

  return (
    <OnboardingScreen scrollable>
      <View style={styles.header}>
        <OnboardingHeading
          title="How It Works"
          subtitle="One event, one recap."
        />
      </View>

      <View style={styles.features}>
        {FEATURES.map(({ icon: IconComponent, title, description }, index) => (
          <Appear key={title} index={(index + 1) * 2} style={styles.card}>
            <View style={styles.icon}>
              <IconComponent size={26} color={Colors.text.dark} weight="bold" />
            </View>
            <View style={styles.cardContent}>
              <Text style={styles.cardTitle}>{title}</Text>
              <Text style={styles.cardDescription}>{description}</Text>
            </View>
          </Appear>
        ))}
      </View>

      <Appear index={8}>
        <Button
          title="Continue"
          onPress={() => router.push("/onboarding/complete")}
        />
      </Appear>
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: "center",
    marginBottom: 36,
  },
  features: {
    gap: 14,
    marginBottom: 40,
    flex: 1,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    backgroundColor: Colors.background.card,
    borderRadius: CARD_RADIUS,
    borderWidth: 1,
    borderColor: Colors.border.subtle,
    padding: 18,
  },
  icon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: Colors.background.paper,
    alignItems: "center",
    justifyContent: "center",
  },
  cardContent: {
    flex: 1,
    gap: 2,
  },
  cardTitle: {
    ...TextStyles.recapTitle,
  },
  cardDescription: {
    ...TextStyles.meta,
    fontSize: 15,
    lineHeight: 21,
    color: Colors.text.secondary,
  },
});
