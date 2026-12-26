import OnboardingHeading from "@/components/onboarding/OnboardingHeading";
import OnboardingScreen from "@/components/onboarding/OnboardingScreen";
import Appear from "@/components/ui/appear";
import Button from "@/components/ui/button";
import { TextStyles } from "@/constants/typography";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { ArrowRight } from "phosphor-react-native";
import { StyleSheet, Text, View } from "react-native";
import Animated, { ZoomIn } from "react-native-reanimated";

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

      <Animated.View
        entering={ZoomIn.springify().damping(14).stiffness(110).delay(150)}
      >
        <Image
          contentFit="contain"
          source={require("@/assets/images/welcome.png")}
          style={styles.image}
        />
      </Animated.View>

      <Appear index={6}>
        <Text style={styles.description}>
          Capture moments now and rediscover them later. Recap helps you
          preserve your memories and relive them when the time is right.
        </Text>

        <Button
          title="Get Started"
          onPress={() => router.push("/onboarding/features")}
          iconRight={ArrowRight}
        />
      </Appear>
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  hero: {
    alignItems: "center",
    marginTop: 16,
  },
  image: {
    width: 250,
    height: 336,
    alignSelf: "center",
  },
  description: {
    ...TextStyles.body,
    textAlign: "center",
    marginBottom: 32,
  },
});
