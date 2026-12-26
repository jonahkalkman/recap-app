import { Colors } from "@/constants/colors";
import { LinearGradient } from "expo-linear-gradient";
import { Image, StyleSheet, View } from "react-native";

/** The app's background gradient with film grain, filling its parent. */
export default function GradientBackground() {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <LinearGradient
        colors={Colors.gradients.background}
        style={StyleSheet.absoluteFill}
      />
      <Image
        source={require("@/assets/images/grain.png")}
        resizeMode="repeat"
        style={styles.grain}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  grain: {
    ...StyleSheet.absoluteFillObject,
    width: "100%",
    height: "100%",
  },
});
