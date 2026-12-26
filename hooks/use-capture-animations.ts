import * as Haptics from "expo-haptics";
import { useRef, useState } from "react";
import { Animated } from "react-native";

const FADE_DURATION = 200;
const SUCCESS_DURATION = 1500;

const fade = (value: Animated.Value, toValue: number) =>
  Animated.timing(value, {
    toValue,
    duration: FADE_DURATION,
    useNativeDriver: true,
  });

/** Animation values and triggers for the camera flash and success overlays. */
export function useCaptureAnimations() {
  const flashOpacity = useRef(new Animated.Value(0)).current;
  const successScale = useRef(new Animated.Value(0)).current;
  const successOpacity = useRef(new Animated.Value(0)).current;
  const [showSuccess, setShowSuccess] = useState(false);

  const triggerFlash = () => {
    flashOpacity.setValue(1);
    fade(flashOpacity, 0).start();
  };

  const triggerSuccess = () => {
    setShowSuccess(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    successScale.setValue(0);
    successOpacity.setValue(0);
    Animated.parallel([
      Animated.spring(successScale, {
        toValue: 1,
        tension: 100,
        friction: 8,
        useNativeDriver: true,
      }),
      fade(successOpacity, 1),
    ]).start();

    setTimeout(() => {
      Animated.parallel([
        fade(successScale, 0.8),
        fade(successOpacity, 0),
      ]).start(() => setShowSuccess(false));
    }, SUCCESS_DURATION);
  };

  return {
    flashOpacity,
    successScale,
    successOpacity,
    showSuccess,
    triggerFlash,
    triggerSuccess,
  };
}
