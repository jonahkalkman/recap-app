import { Colors } from "@/constants/colors";
import { Fonts } from "@/constants/typography";
import { ReactNode } from "react";
import {
  StyleProp,
  StyleSheet,
  Text,
  TextStyle,
  View,
  ViewStyle,
} from "react-native";

interface Props {
  title: string;
  subtitle: string;
  icon?: ReactNode;
  /** `subtle` is the quiet serif style of the recap lists. */
  variant?: "default" | "subtle";
  style?: StyleProp<ViewStyle>;
  titleStyle?: StyleProp<TextStyle>;
  subtitleStyle?: StyleProp<TextStyle>;
}

export default function EmptyState({
  title,
  subtitle,
  icon,
  variant = "default",
  style,
  titleStyle,
  subtitleStyle,
}: Props) {
  const variantStyles = variant === "subtle" ? subtleStyles : defaultStyles;
  return (
    <View style={[variantStyles.container, style]}>
      {icon}
      <Text style={[variantStyles.title, titleStyle]}>{title}</Text>
      <Text style={[variantStyles.subtitle, subtitleStyle]}>{subtitle}</Text>
    </View>
  );
}

const defaultStyles = StyleSheet.create({
  container: {
    alignItems: "center",
    paddingVertical: 60,
    paddingHorizontal: 40,
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    color: Colors.text.primary,
    marginTop: 16,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.text.mutedDark,
    textAlign: "center",
    marginTop: 8,
    lineHeight: 20,
  },
});

const subtleStyles = StyleSheet.create({
  container: {
    alignItems: "center",
    paddingTop: 80,
    gap: 8,
    paddingHorizontal: 40,
  },
  title: {
    fontSize: 22,
    color: Colors.text.subtle,
    fontFamily: Fonts.serif,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.text.faint,
    textAlign: "center",
    lineHeight: 20,
  },
});
