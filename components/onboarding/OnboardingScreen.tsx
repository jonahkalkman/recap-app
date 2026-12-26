import GrainOverlay from "@/components/grain-overlay";
import GradientBackground from "@/components/ui/gradient-background";
import { Colors } from "@/constants/colors";
import { PropsWithChildren } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

/** Background and content padding shared by the onboarding steps. */
export default function OnboardingScreen({
  scrollable = false,
  children,
}: PropsWithChildren<{ scrollable?: boolean }>) {
  const content = <View style={styles.content}>{children}</View>;
  return (
    <View style={styles.container}>
      <GradientBackground />
      <GrainOverlay opacity={0.4} />
      <SafeAreaView style={styles.safeArea}>
        {scrollable ? (
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {content}
          </ScrollView>
        ) : (
          content
        )}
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
    justifyContent: "space-between",
  },
});
