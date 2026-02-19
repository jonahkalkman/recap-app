import { Colors } from "@/constants/colors";
import { Check } from "phosphor-react-native";
import { Animated, StyleSheet, Text, View } from "react-native";

type Props = {
  opacity: Animated.Value;
  scale: Animated.Value;
};

export default function SuccessOverlay({ opacity, scale }: Readonly<Props>) {
  return (
    <Animated.View
      style={[
        styles.overlay,
        {
          opacity,
          transform: [{ scale }],
        },
      ]}
    >
      <View style={styles.circle}>
        <Check size={48} color={Colors.text.primary} weight="bold" />
      </View>
      <Text style={styles.text}>Photo saved!</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: Colors.overlay.dark,
    justifyContent: "center",
    alignItems: "center",
    gap: 16,
  },
  circle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: Colors.accent.primary,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: Colors.shadow.glow,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 10,
  },
  text: {
    color: Colors.text.primary,
    fontSize: 20,
    fontWeight: "600",
  },
});
