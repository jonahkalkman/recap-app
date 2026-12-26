import { Colors } from "@/constants/colors";
import { COLOR_TRANSITION } from "@/constants/motion";
import { Icon } from "phosphor-react-native";
import {
  ActivityIndicator,
  StyleProp,
  StyleSheet,
  Text,
  ViewStyle,
} from "react-native";
import PressableScale from "./pressable-scale";

interface Props {
  title: string;
  onPress: () => void;
  variant?: "primary" | "secondary";
  icon?: Icon;
  iconRight?: Icon;
  disabled?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
}

/** The app's pill button: cream paper, or outlined when secondary. */
export default function Button({
  title,
  onPress,
  variant = "primary",
  icon: LeftIcon,
  iconRight: RightIcon,
  disabled = false,
  loading = false,
  style,
}: Props) {
  const isPrimary = variant === "primary";
  const color = isPrimary ? Colors.text.dark : Colors.text.primary;

  return (
    <PressableScale
      style={[
        styles.button,
        isPrimary ? styles.primary : styles.secondary,
        COLOR_TRANSITION,
        disabled && styles.disabled,
        style,
      ]}
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
    >
      {loading ? (
        <ActivityIndicator size="small" color={color} />
      ) : (
        <>
          {LeftIcon && <LeftIcon size={20} color={color} weight="bold" />}
          <Text style={[styles.title, { color }]} numberOfLines={1}>
            {title}
          </Text>
          {RightIcon && <RightIcon size={20} color={color} weight="bold" />}
        </>
      )}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  button: {
    alignSelf: "stretch",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    height: 58,
    paddingHorizontal: 20,
    borderRadius: 29,
    borderWidth: 1,
  },
  primary: {
    backgroundColor: Colors.background.paper,
    borderColor: Colors.background.paper,
  },
  secondary: {
    // See-through, so it also works on the glass sheets
    backgroundColor: Colors.glass.control,
    borderColor: Colors.border.strong,
  },
  disabled: {
    opacity: 0.35,
  },
  title: {
    fontSize: 17,
    fontWeight: "600",
    flexShrink: 1,
  },
});
