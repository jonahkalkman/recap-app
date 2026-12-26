import PressableScale from "@/components/ui/pressable-scale";
import { Colors } from "@/constants/colors";
import { StyleProp, StyleSheet, ViewStyle } from "react-native";

type Props = {
  icon: React.ReactNode;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
};

export default function CameraControlButton({
  icon,
  onPress,
  style,
}: Readonly<Props>) {
  return (
    <PressableScale
      style={[styles.button, style]}
      onPress={onPress}
      pressedScale={0.88}
    >
      {icon}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.overlay.darker,
    borderRadius: 40,
  },
});
