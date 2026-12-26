import { Colors } from "@/constants/colors";
import { TextStyles } from "@/constants/typography";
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
        <Check size={48} color={Colors.text.dark} weight="bold" />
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
  },
  text: {
    ...TextStyles.heading,
  },
});
