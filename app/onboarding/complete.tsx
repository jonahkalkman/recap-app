import OnboardingButton from "@/components/onboarding/OnboardingButton";
import OnboardingHeading from "@/components/onboarding/OnboardingHeading";
import OnboardingScreen from "@/components/onboarding/OnboardingScreen";
import { Colors } from "@/constants/colors";
import { completeOnboarding } from "@/lib/onboarding";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { StyleSheet, View } from "react-native";

export default function CompleteScreen() {
  const router = useRouter();

  const handleComplete = async () => {
    await completeOnboarding();
    router.replace("/(tabs)");
  };

  return (
    <OnboardingScreen>
      <View style={styles.hero}>
        <Ionicons
          name="checkmark-circle"
          size={100}
          color={Colors.accent.active}
          style={styles.icon}
        />
        <OnboardingHeading
          title="You're All Set!"
          subtitle="Start capturing your memories and let Recap preserve them for later"
          titleStyle={styles.title}
        />
      </View>

      <OnboardingButton
        title="Continue"
        onPress={handleComplete}
        style={styles.button}
      />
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
    marginBottom: 10,
  },
  title: {
    fontSize: 42,
    marginBottom: 16,
  },
  button: {
    borderRadius: 16,
  },
});
