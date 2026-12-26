import OnboardingHeading from "@/components/onboarding/OnboardingHeading";
import OnboardingScreen from "@/components/onboarding/OnboardingScreen";
import Appear from "@/components/ui/appear";
import Button from "@/components/ui/button";
import { Colors } from "@/constants/colors";
import { completeOnboarding } from "@/lib/onboarding";
import { useRouter } from "expo-router";
import { Check } from "phosphor-react-native";
import { StyleSheet, View } from "react-native";
import Animated, { ZoomIn } from "react-native-reanimated";

export default function CompleteScreen() {
  const router = useRouter();

  const handleComplete = async () => {
    await completeOnboarding();
    router.replace("/(tabs)");
  };

  return (
    <OnboardingScreen>
      <View style={styles.hero}>
        <Animated.View
          entering={ZoomIn.springify().damping(11).stiffness(140).delay(150)}
          style={styles.icon}
        >
          <Check size={44} color={Colors.text.dark} weight="bold" />
        </Animated.View>
        <OnboardingHeading
          title="You're All Set!"
          subtitle="Start capturing your memories and let Recap preserve them for later"
        />
      </View>

      <Appear index={6}>
        <Button title="Continue" onPress={handleComplete} />
      </Appear>
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  hero: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  icon: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: Colors.background.paper,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 24,
  },
});
