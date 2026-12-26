import { Colors } from "@/constants/colors";
import { Camera } from "phosphor-react-native";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

type Props = {
  onRequestPermission: () => void;
};

export default function CameraPermissionView({
  onRequestPermission,
}: Readonly<Props>) {
  return (
    <View style={styles.container}>
      <Camera size={64} color={Colors.text.primary} weight="regular" />
      <Text style={styles.title}>Allow Camera Access</Text>
      <Text style={styles.text}>
        To capture moments for your recap, Recap needs access to your camera.
      </Text>
      <TouchableOpacity style={styles.button} onPress={onRequestPermission}>
        <Text style={styles.buttonText}>Allow Camera</Text>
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
    fontWeight: "500",
    color: Colors.text.primary,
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
