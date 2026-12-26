import { Colors } from "@/constants/colors";
import { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

const SPRING = { damping: 18, stiffness: 320, mass: 0.4 };

interface Props {
  title: string;
  onPress: () => void;
  icon?: ReactNode;
  variant?: "solid" | "outline";
  iconRight?: ReactNode;
}

export default function NativeButton({
  title,
  onPress,
  icon,
  variant = "solid",
  iconRight,
}: Props) {
  const isOutline = variant === "outline";
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  const animateTo = (nextScale: number, nextOpacity: number) => {
    scale.value = withSpring(nextScale, SPRING);
    opacity.value = withSpring(nextOpacity, SPRING);
  };

  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => animateTo(0.98, 0.7)}
      onPressOut={() => animateTo(1, 1)}
      android_ripple={{
        color: isOutline ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.1)",
      }}
    >
      <Animated.View
        style={[
          styles.button,
          isOutline ? styles.outline : styles.solid,
          { justifyContent: iconRight ? "space-between" : "center" },
          animatedStyle,
        ]}
      >
        <View style={styles.content}>
          {icon}
          <Text style={[styles.title, isOutline && styles.outlineTitle]}>
            {title}
          </Text>
        </View>
        {iconRight}
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 18,
    paddingHorizontal: 24,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: Colors.text.primary,
  },
  solid: {
    backgroundColor: Colors.background.white,
  },
  outline: {
    backgroundColor: "transparent",
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  title: {
    color: Colors.text.black,
    textAlign: "center",
    fontWeight: "500",
    fontSize: 16,
  },
  outlineTitle: {
    color: Colors.text.primary,
  },
});
