import {
  CameraControls,
  CameraPermissionView,
  FlashMode,
  FlashOverlay,
  SuccessOverlay,
  UploadingOverlay,
  ZoomLevel,
} from "@/components/camera";
import BackHeader from "@/components/ui/back-header";
import EmptyState from "@/components/ui/empty-state";
import LoadingView from "@/components/ui/loading-view";
import Screen from "@/components/ui/screen";
import { Colors } from "@/constants/colors";
import { useCaptureAnimations } from "@/hooks/use-capture-animations";
import { useSession } from "@/hooks/use-session";
import { formatCount, getTimeLeft } from "@/lib/format";
import { countRecapPhotos, uploadRecapPhoto } from "@/lib/photos";
import { MAX_PHOTOS_PER_RECAP } from "@/lib/recaps";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as Haptics from "expo-haptics";
import { useLocalSearchParams } from "expo-router";
import { CheckCircle } from "phosphor-react-native";
import { useEffect, useRef, useState } from "react";
import { Alert, StyleSheet, View } from "react-native";
import {
  GestureHandlerRootView,
  TapGestureHandler,
} from "react-native-gesture-handler";

const COUNTDOWN_INTERVAL = 30 * 1000;
const NEXT_FLASH_MODE: Record<FlashMode, FlashMode> = {
  off: "on",
  on: "auto",
  auto: "off",
};

export default function CaptureScreen() {
  const { recapId, recapTitle, closesAt } = useLocalSearchParams<{
    recapId: string;
    recapTitle: string;
    closesAt: string;
  }>();

  const userId = useSession()?.user.id;
  const [permission, requestPermission] = useCameraPermissions();
  const [isUploading, setIsUploading] = useState(false);
  const [facing, setFacing] = useState<"front" | "back">("back");
  const [flash, setFlash] = useState<FlashMode>("off");
  const [zoomLevel, setZoomLevel] = useState<ZoomLevel>("1x");
  const [photoCount, setPhotoCount] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState(
    closesAt ? getTimeLeft(closesAt) : "",
  );
  const cameraRef = useRef<CameraView>(null);
  const {
    flashOpacity,
    successScale,
    successOpacity,
    showSuccess,
    triggerFlash,
    triggerSuccess,
  } = useCaptureAnimations();

  const remaining =
    photoCount !== null ? MAX_PHOTOS_PER_RECAP - photoCount : null;
  const limitReached = remaining !== null && remaining <= 0;

  useEffect(() => {
    if (!closesAt) return;
    const interval = setInterval(
      () => setTimeLeft(getTimeLeft(closesAt)),
      COUNTDOWN_INTERVAL,
    );
    return () => clearInterval(interval);
  }, [closesAt]);

  useEffect(() => {
    if (recapId) countRecapPhotos(recapId).then(setPhotoCount);
  }, [recapId]);

  const uploadPhoto = async (base64: string) => {
    if (!userId || !recapId) return;

    setIsUploading(true);
    const success = await uploadRecapPhoto(userId, recapId, base64);
    setIsUploading(false);

    if (!success) {
      Alert.alert("Photo not saved", "Something went wrong. Please try again.");
      return;
    }
    setPhotoCount((prev) => (prev ?? 0) + 1);
    triggerSuccess();
  };

  const takePicture = async () => {
    if (!cameraRef.current || limitReached) return;
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      triggerFlash();
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.8,
        base64: true,
      });
      if (photo?.base64) await uploadPhoto(photo.base64);
    } catch (error) {
      console.error("Failed to take picture:", error);
    }
  };

  const toggleFacing = () =>
    setFacing((current) => (current === "back" ? "front" : "back"));

  const toggleFlash = () => setFlash((current) => NEXT_FLASH_MODE[current]);

  const toggleZoom = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setZoomLevel((current) => (current === "1x" ? "0.5x" : "1x"));
  };

  if (!permission) {
    return (
      <Screen>
        <LoadingView />
      </Screen>
    );
  }

  if (!permission.granted) {
    return (
      <Screen edges={["top", "bottom"]}>
        <BackHeader title={recapTitle ?? "Recap"} />
        <CameraPermissionView onRequestPermission={requestPermission} />
      </Screen>
    );
  }

  return (
    <GestureHandlerRootView style={styles.root}>
      <Screen edges={["top", "bottom"]}>
        <BackHeader
          title={recapTitle ?? "Recap"}
          subtitle={
            timeLeft && photoCount !== null
              ? `${timeLeft}  ·  ${formatCount(photoCount, "moment")}`
              : (timeLeft ?? undefined)
          }
        />

        {limitReached ? (
          <View style={[styles.frame, styles.limitReached]}>
            <EmptyState
              icon={CheckCircle}
              title="All moments captured!"
              subtitle={`You've taken all ${MAX_PHOTOS_PER_RECAP} moments for this recap.`}
            />
          </View>
        ) : (
          <View style={[styles.frame, styles.cameraFrame]}>
            <TapGestureHandler numberOfTaps={2} onActivated={toggleFacing}>
              <CameraView
                ref={cameraRef}
                style={styles.camera}
                facing={facing}
                flash={flash}
                zoom={0}
                selectedLens={
                  zoomLevel === "0.5x"
                    ? "Back Ultra Wide Camera"
                    : "Back Camera"
                }
              >
                <FlashOverlay opacity={flashOpacity} />
                {isUploading && <UploadingOverlay />}
                {showSuccess && (
                  <SuccessOverlay
                    opacity={successOpacity}
                    scale={successScale}
                  />
                )}
                <CameraControls
                  flash={flash}
                  zoomLevel={zoomLevel}
                  isUploading={isUploading}
                  remaining={remaining}
                  onToggleFlash={toggleFlash}
                  onToggleZoom={toggleZoom}
                  onCapture={takePicture}
                  onToggleFacing={toggleFacing}
                />
              </CameraView>
            </TapGestureHandler>
          </View>
        )}
      </Screen>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  frame: {
    flex: 1,
    marginHorizontal: 12,
    marginTop: 4,
    borderRadius: 28,
  },
  cameraFrame: {
    overflow: "hidden",
    backgroundColor: Colors.background.black,
  },
  camera: {
    width: "100%",
    height: "100%",
  },
  limitReached: {
    backgroundColor: Colors.background.card,
    justifyContent: "center",
  },
});
