import { Colors } from "@/constants/colors";
import { ActivityIndicator, StyleSheet } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";

/** Spinner centered in the available space. */
export default function LoadingView() {
  return (
    <Animated.View
      // Fast loads finish before the spinner shows
      entering={FadeIn.delay(200)}
      style={styles.container}
    >
      <ActivityIndicator size="large" color={Colors.text.muted} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});
