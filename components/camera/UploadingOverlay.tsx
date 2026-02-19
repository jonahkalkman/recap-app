import { Colors } from "@/constants/colors";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";

export default function UploadingOverlay() {
  return (
    <View style={styles.overlay}>
      <ActivityIndicator size="large" color={Colors.text.primary} />
      <Text style={styles.text}>Uploading...</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: Colors.overlay.darker,
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
  },
  text: {
    color: Colors.text.primary,
    fontSize: 16,
    fontWeight: "500",
  },
});
