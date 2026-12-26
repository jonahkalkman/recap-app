import PressableScale from "@/components/ui/pressable-scale";
import { Colors } from "@/constants/colors";
import { StyleSheet, View } from "react-native";

type Props = {
  onPress: () => void;
  disabled?: boolean;
};

export default function CaptureButton({
  onPress,
  disabled = false,
}: Readonly<Props>) {
  return (
    <PressableScale
      style={styles.button}
      onPress={onPress}
      disabled={disabled}
      pressedScale={0.88}
      accessibilityLabel="Take photo"
    >
      <View style={styles.inner} />
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 4,
    borderColor: Colors.background.paper,
    justifyContent: "center",
    alignItems: "center",
  },
  inner: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: Colors.background.paper,
  },
});
