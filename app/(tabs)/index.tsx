import {
  CameraControls,
  CameraPermissionView,
  FlashOverlay,
  SuccessOverlay,
  UploadingOverlay,
} from "@/components/camera";
import { Colors } from "@/constants/colors";
import { supabase } from "@/lib/supabase";
import { Session } from "@supabase/supabase-js";
import { decode } from "base64-arraybuffer";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as Haptics from "expo-haptics";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  StyleSheet,
  View,
} from "react-native";
import {
  GestureHandlerRootView,
  TapGestureHandler,
} from "react-native-gesture-handler";
import { SafeAreaView } from "react-native-safe-area-context";

export default function CameraScreen() {
  const [session, setSession] = useState<Session | null>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [isUploading, setIsUploading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [facing, setFacing] = useState<"front" | "back">("back");
  const [flash, setFlash] = useState<"off" | "on" | "auto">("off");
  const [zoomLevel, setZoomLevel] = useState<"1x" | "0.5x">("1x");
  const cameraRef = useRef<CameraView>(null);

  // Animation values
  const flashOpacity = useRef(new Animated.Value(0)).current;
  const successScale = useRef(new Animated.Value(0)).current;
  const successOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
  }, []);

  const triggerFlash = () => {
    flashOpacity.setValue(1);
    Animated.timing(flashOpacity, {
      toValue: 0,
      duration: 200,
      useNativeDriver: true,
    }).start();
  };

  const triggerSuccess = () => {
    setShowSuccess(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    // Reset values
    successScale.setValue(0);
    successOpacity.setValue(0);

    // Animate in
    Animated.parallel([
      Animated.spring(successScale, {
        toValue: 1,
        tension: 100,
        friction: 8,
        useNativeDriver: true,
      }),
      Animated.timing(successOpacity, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start();

    // Animate out after delay
    setTimeout(() => {
      Animated.parallel([
        Animated.timing(successScale, {
          toValue: 0.8,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(successOpacity, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start(() => setShowSuccess(false));
    }, 1500);
  };

  // Helper function to get or create recap for current month
  const getOrCreateRecap = async (userId: string) => {
    const now = new Date();
    const month = now.getMonth() + 1; // 1-12
    const year = now.getFullYear();

    // Try to find existing recap
    const { data: existingRecap } = await supabase
      .from("recaps")
      .select("id")
      .eq("user_id", userId)
      .eq("month", month)
      .eq("year", year)
      .single();

    if (existingRecap) {
      return existingRecap.id;
    }

    // Create new recap if not found
    const { data: newRecap, error: createError } = await supabase
      .from("recaps")
      .insert({
        user_id: userId,
        month,
        year,
      })
      .select("id")
      .single();

    if (createError) {
      console.error("Error creating recap:", createError);
      return null;
    }

    return newRecap?.id || null;
  };

  const uploadBase64ToSupabase = async (base64Data: string) => {
    if (!session?.user?.id) {
      console.error("No user session found");
      return null;
    }

    try {
      setIsUploading(true);

      // Get or create recap for current month
      const recapId = await getOrCreateRecap(session.user.id);
      if (!recapId) {
        console.error("Failed to get or create recap");
        return null;
      }

      const fileName = `${session.user.id}/${Date.now()}.jpg`;
      const storagePath = fileName;

      // Upload to storage
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from("photos")
        .upload(fileName, decode(base64Data), {
          contentType: "image/jpeg",
          upsert: false,
        });

      if (uploadError) {
        console.error("Upload error:", uploadError);
        return null;
      }

      // Create photo record in database
      const { error: photoError } = await supabase.from("photos").insert({
        recap_id: recapId,
        storage_path: storagePath,
        user_id: session.user.id,
      });

      if (photoError) {
        console.error("Error creating photo record:", photoError);
        // Note: Photo is uploaded but not linked. Could add cleanup logic here.
      }

      console.log("Upload successful:", uploadData);
      return uploadData;
    } catch (error) {
      console.error("Upload failed:", error);
      return null;
    } finally {
      setIsUploading(false);
    }
  };

  const takePicture = async () => {
    if (!cameraRef.current) return;

    try {
      // Haptic feedback on capture
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      triggerFlash();

      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.8,
        base64: true,
      });

      if (photo?.base64) {
        const result = await uploadBase64ToSupabase(photo.base64);
        if (result) {
          triggerSuccess();
        }
      }
    } catch (error) {
      console.error("Failed to take picture:", error);
    }
  };

  const toggleCameraFacing = () => {
    setFacing((current) => (current === "back" ? "front" : "back"));
  };

  const toggleFlash = () => {
    setFlash((current) => {
      if (current === "off") return "on";
      if (current === "on") return "auto";
      return "off";
    });
  };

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
      <GestureHandlerRootView style={styles.container}>
        <SafeAreaView style={styles.container}>
          <CameraPermissionView onRequestPermission={requestPermission} />
        </SafeAreaView>
      </GestureHandlerRootView>
    );
  }

  // Tab bar height (80) + bottom offset (24) + extra spacing (16) = 120
  const tabBarHeight = 80;

  return (
    <GestureHandlerRootView style={styles.container}>
      <SafeAreaView
        style={[styles.container, { paddingBottom: tabBarHeight }]}
        edges={["top"]}
      >
        <View style={styles.cameraWrapper}>
          <View style={styles.cameraContainer}>
            <TapGestureHandler
              numberOfTaps={2}
              onActivated={toggleCameraFacing}
            >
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
                  onToggleFlash={toggleFlash}
                  onToggleZoom={toggleZoom}
                  onCapture={takePicture}
                />
              </CameraView>
            </TapGestureHandler>
          </View>
        </View>
      </SafeAreaView>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.primary,
  },
  cameraWrapper: {
    flex: 0.95,
    marginHorizontal: 16,
  },
  cameraContainer: {
    flex: 1,
    borderRadius: 24,
    overflow: "hidden",
    backgroundColor: Colors.background.black,
    position: "relative",
  },
  camera: {
    width: "100%",
    height: "100%",
  },
});
