import { Colors } from "@/constants/colors";
import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet } from "react-native";

/** The app's background gradient, filling its parent. */
export default function GradientBackground() {
  return (
    <LinearGradient
      colors={Colors.gradients.background}
      style={StyleSheet.absoluteFill}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
    />
  );
}
