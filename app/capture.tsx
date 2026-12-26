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
import { Colors } from "@/constants/colors";
import { Fonts } from "@/constants/typography";
import { useCaptureAnimations } from "@/hooks/use-capture-animations";
import { useSession } from "@/hooks/use-session";
import { formatCount, getTimeLeft } from "@/lib/format";
import { countRecapPhotos, uploadRecapPhoto } from "@/lib/photos";
import { MAX_PHOTOS_PER_RECAP } from "@/lib/recaps";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as Haptics from "expo-haptics";
import { useLocalSearchParams } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, Alert, StyleSheet, Text, View } from "react-native";
import {
  GestureHandlerRootView,
  TapGestureHandler,
} from "react-native-gesture-handler";
import { SafeAreaView } from "react-native-safe-area-context";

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
      <View style={styles.container}>
        <ActivityIndicator size="large" color={Colors.accent.primary} />
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <SafeAreaView style={styles.container}>
        <CameraPermissionView onRequestPermission={requestPermission} />
      </SafeAreaView>
    );
  }

  return (
    <GestureHandlerRootView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={["top"]}>
        <BackHeader>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {recapTitle ?? "Recap"}
          </Text>
          {timeLeft ? (
            <Text style={styles.headerMeta}>
              {timeLeft}
              {photoCount !== null &&
                `  ·  ${formatCount(photoCount, "moment")}`}
            </Text>
          ) : null}
        </BackHeader>

        {limitReached ? (
          <View style={[styles.frame, styles.limitReached]}>
            <Text style={styles.limitReachedTitle}>All moments captured!</Text>
            <Text style={styles.limitReachedSubtitle}>
              You&apos;ve taken all {MAX_PHOTOS_PER_RECAP} moments for this
              recap.
            </Text>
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
      </SafeAreaView>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.primary,
  },
  safeArea: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: "600",
    color: Colors.text.primary,
  },
  headerMeta: {
    fontSize: 12,
    color: Colors.text.subtle,
    marginTop: 2,
  },
  frame: {
    flex: 1,
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 24,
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
    alignItems: "center",
    paddingHorizontal: 40,
    gap: 12,
  },
  limitReachedTitle: {
    fontSize: 22,
    fontFamily: Fonts.serif,
    color: Colors.text.primary,
    textAlign: "center",
  },
  limitReachedSubtitle: {
    fontSize: 15,
    color: Colors.text.subtle,
    textAlign: "center",
    lineHeight: 22,
  },
});
