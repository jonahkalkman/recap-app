import { Colors } from "@/constants/colors";
import { ActivityIndicator, StyleSheet, Text } from "react-native";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";

export default function UploadingOverlay() {
  return (
    <Animated.View
      entering={FadeIn.duration(200)}
      exiting={FadeOut.duration(200)}
      style={styles.overlay}
    >
      <ActivityIndicator size="large" color={Colors.text.primary} />
      <Text style={styles.text}>Uploading...</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: Colors.overlay.darker,
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
  },
  text: {
    color: Colors.text.primary,
    fontSize: 16,
    fontWeight: "500",
  },
});
