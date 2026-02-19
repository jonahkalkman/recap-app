import { Colors } from "@/constants/colors";
import { Camera } from "phosphor-react-native";
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

type Props = {
  onRequestPermission: () => void;
};

export default function CameraPermissionView({
  onRequestPermission,
}: Readonly<Props>) {
  return (
    <View style={styles.container}>
      <Camera size={64} color={Colors.text.dark} weight="regular" />
      <Text style={styles.title}>Camera Access Required</Text>
      <Text style={styles.text}>
        We need camera access to take photos for your recap.
      </Text>
      <TouchableOpacity
        style={styles.button}
        onPress={onRequestPermission}
      >
        <Text style={styles.buttonText}>Continue</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 40,
    gap: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: Colors.text.primary,
    fontFamily: "InstrumentSerif_400Regular_Italic",
    marginTop: 8,
  },
  text: {
    fontSize: 16,
    textAlign: "center",
    lineHeight: 24,
    color: Colors.text.secondary,
  },
  button: {
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 16,
    marginTop: 16,
    backgroundColor: Colors.background.surface,
  },
  buttonText: {
    color: Colors.text.black,
    fontSize: 16,
    fontWeight: "600",
  },
});
