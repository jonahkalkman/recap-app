import Screen from "@/components/ui/screen";
import { PropsWithChildren } from "react";
import { ScrollView, StyleSheet, View } from "react-native";

/** Background and content padding shared by the onboarding steps. */
export default function OnboardingScreen({
  scrollable = false,
  children,
}: PropsWithChildren<{ scrollable?: boolean }>) {
  const content = <View style={styles.content}>{children}</View>;
  return (
    <Screen edges={["top", "bottom"]}>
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
    </Screen>
  );
}

const styles = StyleSheet.create({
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
