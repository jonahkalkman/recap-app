import { Colors } from "@/constants/colors";
import { Ionicons } from "@expo/vector-icons";
import { ComponentProps } from "react";
import { StyleSheet, TouchableOpacity } from "react-native";

interface Props {
  icon: ComponentProps<typeof Ionicons>["name"];
  onPress: () => void;
  size?: number;
  iconSize?: number;
  color?: string;
}

/** Filled circular button with a white icon. */
export default function RoundIconButton({
  icon,
  onPress,
  size = 40,
  iconSize = 20,
  color = Colors.accent.primary,
}: Props) {
  return (
    <TouchableOpacity
      style={[
        styles.button,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: color,
        },
      ]}
      onPress={onPress}
    >
      <Ionicons name={icon} size={iconSize} color={Colors.text.primary} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    justifyContent: "center",
    alignItems: "center",
  },
});
