import { Colors } from "@/constants/colors";
import { ArrowsClockwise, Lightning } from "phosphor-react-native";
import { StyleSheet, Text, View } from "react-native";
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
  return (
    <>
      <View style={styles.topControls}>
        <CameraControlButton
          icon={
            <Lightning
              size={20}
              color={
                flash === "off"
                  ? Colors.text.primary
                  : Colors.accent.active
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
            <Text style={styles.remainingText}>{remaining} left</Text>
          )}
        </View>
        <CaptureButton onPress={onCapture} disabled={isUploading} />
        <CameraControlButton
          icon={
            <ArrowsClockwise
              size={20}
              color={Colors.text.primary}
              weight="bold"
            />
          }
          onPress={onToggleFacing}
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
