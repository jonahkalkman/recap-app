import { Colors } from "@/constants/colors";
import { BottomSheetBackgroundProps } from "@gorhom/bottom-sheet";
import { BlurView } from "expo-blur";
import {
  GlassView,
  isGlassEffectAPIAvailable,
  isLiquidGlassAvailable,
} from "expo-glass-effect";
import { Platform, StyleSheet, View } from "react-native";

export const SHEET_RADIUS = 38;

/** Liquid Glass on iOS 26 and up, frosted glass on older versions. */
export default function SheetBackground({
  style,
  pointerEvents,
}: BottomSheetBackgroundProps) {
  if (isLiquidGlassAvailable() && isGlassEffectAPIAvailable()) {
    return (
      <GlassView
        pointerEvents={pointerEvents}
        glassEffectStyle="regular"
        colorScheme="dark"
        tintColor={Colors.glass.tint}
        style={[style, styles.shape]}
      />
    );
  }

  return (
    <View
      pointerEvents={pointerEvents}
      style={[style, styles.shape, styles.clipped]}
    >
      {Platform.OS === "ios" ? (
        <>
          <BlurView
            tint="systemThinMaterialDark"
            intensity={90}
            style={StyleSheet.absoluteFill}
          />
          <View style={[StyleSheet.absoluteFill, styles.tint]} />
        </>
      ) : (
        <View style={[StyleSheet.absoluteFill, styles.solid]} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  shape: {
    backgroundColor: "transparent",
    borderRadius: SHEET_RADIUS,
    borderCurve: "continuous",
  },
  clipped: {
    overflow: "hidden",
    borderWidth: 1,
    borderColor: Colors.glass.edge,
  },
  tint: {
    backgroundColor: Colors.glass.tint,
  },
  solid: {
    backgroundColor: Colors.background.sheet,
  },
});
