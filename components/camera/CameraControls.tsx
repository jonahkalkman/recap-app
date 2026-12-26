import { Colors } from "@/constants/colors";
import { SETTLE_SPRING } from "@/constants/motion";
import { ArrowsClockwise, Lightning } from "phosphor-react-native";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  ZoomIn,
} from "react-native-reanimated";
import CameraControlButton from "./CameraControlButton";
import CaptureButton from "./CaptureButton";

export type FlashMode = "off" | "on" | "auto";
export type ZoomLevel = "1x" | "0.5x";

type Props = {
  flash: FlashMode;
  zoomLevel: ZoomLevel;
  isUploading: boolean;
  remaining: number | null;
  onToggleFlash: () => void;
  onToggleZoom: () => void;
  onCapture: () => void;
  onToggleFacing: () => void;
};

export default function CameraControls({
  flash,
  zoomLevel,
  isUploading,
  remaining,
  onToggleFlash,
  onToggleZoom,
  onCapture,
  onToggleFacing,
}: Readonly<Props>) {
  // The flip icon makes half a turn every time the camera switches
  const flips = useSharedValue(0);
  const flipStyle = useAnimatedStyle(() => ({
    transform: [
      { rotate: withSpring(`${flips.value * 180}deg`, SETTLE_SPRING) },
    ],
  }));

  return (
    <>
      <View style={styles.topControls}>
        <CameraControlButton
          icon={
            <Lightning
              size={20}
              color={
                flash === "off" ? Colors.text.primary : Colors.accent.primary
              }
              weight={flash === "off" ? "regular" : "fill"}
            />
          }
          onPress={onToggleFlash}
          style={styles.controlButton}
        />
        <CameraControlButton
          icon={<Text style={styles.zoomText}>{zoomLevel}</Text>}
          onPress={onToggleZoom}
          style={styles.controlButton}
        />
      </View>

      <View style={styles.bottomControls}>
        <View style={styles.remainingContainer}>
          {remaining !== null && (
            // The key replays the pop for every photo
            <Animated.Text
              key={remaining}
              entering={ZoomIn.springify()}
              style={styles.remainingText}
            >
              {remaining} left
            </Animated.Text>
          )}
        </View>
        <CaptureButton onPress={onCapture} disabled={isUploading} />
        <CameraControlButton
          icon={
            <Animated.View style={flipStyle}>
              <ArrowsClockwise
                size={20}
                color={Colors.text.primary}
                weight="bold"
              />
            </Animated.View>
          }
          onPress={() => {
            flips.value += 1;
            onToggleFacing();
          }}
          style={styles.controlButton}
        />
      </View>
    </>
  );
}

const PADDING = 24;

const styles = StyleSheet.create({
  topControls: {
    position: "absolute",
    top: 16,
    left: 0,
    right: 0,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: PADDING,
    zIndex: 10,
  },
  controlButton: {
    width: 44,
    height: 44,
  },
  remainingContainer: {
    width: 44,
    height: 44,
    justifyContent: "center",
    alignItems: "center",
  },
  remainingText: {
    fontSize: 12,
    fontWeight: "700",
    color: Colors.text.primary,
  },
  zoomText: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.text.primary,
  },
  bottomControls: {
    position: "absolute",
    bottom: 30,
    left: 0,
    right: 0,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: PADDING,
    zIndex: 10,
  },
});
