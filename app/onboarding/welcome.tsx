import OnboardingButton from "@/components/onboarding/OnboardingButton";
import OnboardingHeading from "@/components/onboarding/OnboardingHeading";
import OnboardingScreen from "@/components/onboarding/OnboardingScreen";
import { Colors } from "@/constants/colors";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

export default function WelcomeScreen() {
  const router = useRouter();

  return (
    <OnboardingScreen>
      <View style={styles.hero}>
        <OnboardingHeading
          title="Welcome to Recap"
          subtitle="Your personal time capsule for memories"
        />
      </View>

      <Image
        contentFit="contain"
        source={require("@/assets/images/welcome.png")}
        style={styles.image}
      />

      <Text style={styles.description}>
        Capture moments now and rediscover them later. Recap helps you preserve
        your memories and relive them when the time is right.
      </Text>

      <OnboardingButton
        title="Get Started"
        onPress={() => router.push("/onboarding/features")}
        icon={
          <Ionicons name="arrow-forward" size={20} color={Colors.text.black} />
        }
      />
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  hero: {
    alignItems: "center",
    marginTop: 40,
  },
  image: {
    width: 200,
    height: 300,
    alignSelf: "center",
  },
  description: {
    fontSize: 16,
    color: Colors.text.secondary,
    textAlign: "center",
    lineHeight: 24,
    fontWeight: "300",
    marginBottom: 40,
  },
});
