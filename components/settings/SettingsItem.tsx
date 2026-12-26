import { Colors } from "@/constants/colors";
import { Ionicons } from "@expo/vector-icons";
import { ComponentProps } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

interface Props {
  icon: ComponentProps<typeof Ionicons>["name"];
  label: string;
  onPress: () => void;
  destructive?: boolean;
}

export default function SettingsItem({
  icon,
  label,
  onPress,
  destructive = false,
}: Props) {
  return (
    <TouchableOpacity style={styles.item} onPress={onPress}>
      <View style={styles.left}>
        <View style={[styles.icon, destructive && styles.iconDestructive]}>
          <Ionicons
            name={icon}
            size={22}
            color={
              destructive ? Colors.semantic.danger : Colors.background.primary
            }
          />
        </View>
        <Text style={[styles.label, destructive && styles.labelDestructive]}>
          {label}
        </Text>
      </View>
      <Ionicons
        name="chevron-forward"
        size={20}
        color={Colors.text.secondary}
      />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  item: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: 16,
    shadowColor: Colors.shadow.default,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  left: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  icon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: Colors.background.surface,
    justifyContent: "center",
    alignItems: "center",
  },
  iconDestructive: {
    backgroundColor: Colors.semantic.dangerBackground,
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.text.primary,
  },
  labelDestructive: {
    color: Colors.semantic.danger,
  },
});
