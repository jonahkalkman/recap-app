import { Colors } from "@/constants/colors";
import { Lightning } from "phosphor-react-native";
import { StyleSheet, Text, View } from "react-native";
import CameraControlButton from "./CameraControlButton";
import CaptureButton from "./CaptureButton";

type FlashMode = "off" | "on" | "auto";
type ZoomLevel = "1x" | "0.5x";

type Props = {
  flash: FlashMode;
  zoomLevel: ZoomLevel;
  isUploading: boolean;
  onToggleFlash: () => void;
  onToggleZoom: () => void;
  onCapture: () => void;
};

export default function CameraControls({
  flash,
  zoomLevel,
  isUploading,
  onToggleFlash,
  onToggleZoom,
  onCapture,
}: Readonly<Props>) {
  return (
    <>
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
        style={styles.flashButton}
      />

      <CameraControlButton
        icon={<Text style={styles.zoomText}>{zoomLevel}</Text>}
        onPress={onToggleZoom}
        style={styles.zoomButton}
      />

      <View style={styles.bottomControls}>
        <CaptureButton onPress={onCapture} disabled={isUploading} />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  flashButton: {
    position: "absolute",
    top: 16,
    left: 16,
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 10,
  },
  zoomButton: {
    position: "absolute",
    top: 16,
    right: 16,
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 10,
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
    justifyContent: "center",
    paddingHorizontal: 16,
    zIndex: 10,
  },
});
