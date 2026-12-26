import { Colors } from "@/constants/colors";
import { TextStyles } from "@/constants/typography";
import { CaretRight, Icon } from "phosphor-react-native";
import { StyleSheet, Text, TouchableOpacity } from "react-native";

interface Props {
  icon: Icon;
  label: string;
  onPress: () => void;
  destructive?: boolean;
}

/** Row inside a `SettingsGroup`. */
export default function SettingsItem({
  icon: IconComponent,
  label,
  onPress,
  destructive = false,
}: Props) {
  const color = destructive ? Colors.semantic.danger : Colors.text.primary;
  return (
    <TouchableOpacity
      style={styles.item}
      onPress={onPress}
      activeOpacity={0.6}
      accessibilityRole="button"
    >
      <IconComponent size={22} color={color} />
      <Text style={[styles.label, { color }]}>{label}</Text>
      <CaretRight size={16} color={Colors.text.muted} weight="bold" />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  item: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingHorizontal: 18,
    height: 58,
  },
  label: {
    ...TextStyles.label,
    fontWeight: "500",
    flex: 1,
  },
});
