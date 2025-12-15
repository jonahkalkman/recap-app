import { Colors } from "@/constants/colors";
import { supabase } from "@/lib/supabase";
import { Session } from "@supabase/supabase-js";
import { decode } from "base64-arraybuffer";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as Haptics from "expo-haptics";
import * as ImagePicker from "expo-image-picker";
import {
  Camera,
  CameraRotate,
  Check,
  ImagesSquareIcon,
  Lightning,
} from "phosphor-react-native";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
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

  const uploadUriToSupabase = async (uri: string) => {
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

      // Fetch the image and convert to blob
      const response = await fetch(uri);
      const blob = await response.blob();

      const fileName = `${session.user.id}/${Date.now()}.jpg`;
      const storagePath = fileName;

      // Upload to storage
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from("photos")
        .upload(fileName, blob, {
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

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.8,
      allowsEditing: true,
      aspect: [1, 1],
      base64: true,
    });

    if (!result.canceled && result.assets[0]) {
      let uploadResult;
      if (result.assets[0].base64) {
        uploadResult = await uploadBase64ToSupabase(result.assets[0].base64);
      } else {
        uploadResult = await uploadUriToSupabase(result.assets[0].uri);
      }
      if (uploadResult) {
        triggerSuccess();
      }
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

  // Map zoom level to actual camera zoom value
  // On iOS: 0 = widest (ultra-wide/0.5x), higher values zoom in
  const getZoomValue = () => {
    return zoomLevel === "0.5x" ? 0 : 0.1;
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
          <View style={styles.permissionContainer}>
            <Camera size={64} color={Colors.text.dark} weight="regular" />
            <Text style={styles.permissionTitle}>Camera Access Required</Text>
            <Text style={styles.permissionText}>
              We need camera access to take photos for your recap.
            </Text>
            <TouchableOpacity
              style={styles.permissionButton}
              onPress={requestPermission}
            >
              <Text style={styles.permissionButtonText}>Grant Permission</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </GestureHandlerRootView>
    );
  }

  return (
    <GestureHandlerRootView style={styles.container}>
      <SafeAreaView style={styles.container} edges={["top"]}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Recap</Text>
        </View>

        {/* Camera Preview */}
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
                zoom={getZoomValue()}
              >
                {/* Flash effect */}
                <Animated.View
                  style={[styles.flashOverlay, { opacity: flashOpacity }]}
                  pointerEvents="none"
                />

                {/* Uploading indicator */}
                {isUploading && (
                  <View style={styles.uploadingOverlay}>
                    <ActivityIndicator
                      size="large"
                      color={Colors.text.primary}
                    />
                    <Text style={styles.uploadingText}>Uploading...</Text>
                  </View>
                )}

                {/* Success animation */}
                {showSuccess && (
                  <Animated.View
                    style={[
                      styles.successOverlay,
                      {
                        opacity: successOpacity,
                        transform: [{ scale: successScale }],
                      },
                    ]}
                  >
                    <View style={styles.successCircle}>
                      <Check
                        size={48}
                        color={Colors.text.primary}
                        weight="bold"
                      />
                    </View>
                    <Text style={styles.successText}>Photo saved!</Text>
                  </Animated.View>
                )}

                {/* Camera Controls Overlay */}
                {/* Flash Button - Upper Left */}
                <TouchableOpacity
                  style={styles.flashButton}
                  onPress={toggleFlash}
                  disabled={isUploading}
                >
                  <Lightning
                    size={24}
                    color={
                      flash === "off"
                        ? Colors.text.primary
                        : Colors.accent.active
                    }
                    weight={flash === "off" ? "regular" : "fill"}
                  />
                </TouchableOpacity>

                {/* Zoom Button - Right */}
                <TouchableOpacity
                  style={styles.zoomButton}
                  onPress={toggleZoom}
                  disabled={isUploading}
                >
                  <Text style={styles.zoomText}>{zoomLevel}</Text>
                </TouchableOpacity>

                {/* Bottom Controls */}
                <View style={styles.bottomControls}>
                  {/* Gallery Button - Left */}
                  <TouchableOpacity
                    style={styles.flipButton}
                    onPress={pickImage}
                    disabled={isUploading}
                  >
                    <ImagesSquareIcon
                      size={24}
                      color={Colors.text.primary}
                      weight="regular"
                    />
                  </TouchableOpacity>

                  {/* Capture Button - Center */}
                  <TouchableOpacity
                    style={styles.captureButtonOuter}
                    onPress={takePicture}
                    disabled={isUploading}
                    activeOpacity={0.7}
                  >
                    <View style={styles.captureButtonInner} />
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.flipButton}
                    onPress={toggleCameraFacing}
                    disabled={isUploading}
                  >
                    <CameraRotate
                      size={24}
                      color={Colors.text.primary}
                      weight="regular"
                    />
                  </TouchableOpacity>
                </View>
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
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: Colors.text.primary,
    fontFamily: "InstrumentSerif_400Regular_Italic",
  },
  headerSpacer: {
    width: 40,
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
  bottomControls: {
    position: "absolute",
    bottom: 24,
    left: 0,
    right: 0,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    zIndex: 10,
  },
  flashOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: Colors.background.white,
  },
  uploadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: Colors.overlay.darker,
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
  },
  uploadingText: {
    color: Colors.text.primary,
    fontSize: 16,
    fontWeight: "500",
  },
  successOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: Colors.overlay.dark,
    justifyContent: "center",
    alignItems: "center",
    gap: 16,
  },
  successCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: Colors.accent.primary,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: Colors.shadow.glow,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 10,
  },
  successText: {
    color: Colors.text.primary,
    fontSize: 20,
    fontWeight: "600",
  },
  flipButton: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  zoomText: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.text.primary,
  },
  captureButtonOuter: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 4,
    borderColor: Colors.border.default,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "transparent",
  },
  captureButtonInner: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.background.white,
  },
  permissionContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 40,
    gap: 16,
  },
  permissionTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: Colors.text.primary,
    fontFamily: "InstrumentSerif_400Regular_Italic",
    marginTop: 8,
  },
  permissionText: {
    fontSize: 16,
    textAlign: "center",
    lineHeight: 24,
    color: Colors.text.secondary,
  },
  permissionButton: {
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 16,
    marginTop: 16,
    backgroundColor: Colors.background.surface,
  },
  permissionButtonText: {
    color: Colors.text.black,
    fontSize: 16,
    fontWeight: "600",
  },
});
