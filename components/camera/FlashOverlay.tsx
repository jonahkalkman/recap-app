import { Colors } from "@/constants/colors";
import { Animated, StyleSheet } from "react-native";

type Props = {
  opacity: Animated.Value;
};

export default function FlashOverlay({ opacity }: Readonly<Props>) {
  return (
    <Animated.View
      style={[styles.overlay, { opacity }]}
      pointerEvents="none"
    />
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: Colors.background.white,
  },
});
