import { Colors } from "@/constants/colors";
import { StyleSheet, TouchableOpacity } from "react-native";

type Props = {
  onPress: () => void;
  disabled?: boolean;
};

export default function CaptureButton({
  onPress,
  disabled = false,
}: Readonly<Props>) {
  return (
    <TouchableOpacity
      style={styles.button}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.7}
    ></TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 4,
    borderColor: Colors.border.default,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "transparent",
  },
});
