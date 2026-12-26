import { PRESS_SPRING } from "@/constants/motion";
import { Pressable, PressableProps, StyleProp, ViewStyle } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface Props extends Omit<
  PressableProps,
  "style" | "onPressIn" | "onPressOut"
> {
  style?: StyleProp<ViewStyle>;
  /** Size while pressed. Use less for small buttons, more for wide cards. */
  pressedScale?: number;
}

/** Pressable that shrinks slightly while it is held down. */
export default function PressableScale({
  pressedScale = 0.97,
  style,
  ...props
}: Props) {
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <AnimatedPressable
      accessibilityRole="button"
      {...props}
      style={[style, animatedStyle]}
      onPressIn={() => {
        scale.value = withSpring(pressedScale, PRESS_SPRING);
      }}
      onPressOut={() => {
        scale.value = withSpring(1, PRESS_SPRING);
      }}
    />
  );
}
