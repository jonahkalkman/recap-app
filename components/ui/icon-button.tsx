import { Colors } from "@/constants/colors";
import { Icon } from "phosphor-react-native";
import { ActivityIndicator, StyleSheet } from "react-native";
import PressableScale from "./pressable-scale";

const VARIANTS = {
  default: { background: Colors.background.card, icon: Colors.text.primary },
  paper: { background: Colors.background.paper, icon: Colors.text.dark },
  accept: { background: Colors.accent.primary, icon: Colors.text.dark },
  danger: { background: Colors.background.card, icon: Colors.semantic.danger },
} as const;

interface Props {
  icon: Icon;
  /** Read out by screen readers. */
  label: string;
  onPress: () => void;
  variant?: keyof typeof VARIANTS;
  loading?: boolean;
}

/** Circular button with only an icon. */
export default function IconButton({
  icon: IconComponent,
  label,
  onPress,
  variant = "default",
  loading = false,
}: Props) {
  const colors = VARIANTS[variant];
  return (
    <PressableScale
      pressedScale={0.88}
      style={[styles.button, { backgroundColor: colors.background }]}
      onPress={onPress}
      disabled={loading}
      accessibilityLabel={label}
    >
      {loading ? (
        <ActivityIndicator size="small" color={colors.icon} />
      ) : (
        <IconComponent size={20} color={colors.icon} weight="bold" />
      )}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.border.subtle,
    justifyContent: "center",
    alignItems: "center",
  },
});
