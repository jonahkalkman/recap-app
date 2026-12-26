import { Colors } from "@/constants/colors";
import { SETTLE_SPRING } from "@/constants/motion";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useEffect } from "react";
import { StyleProp, StyleSheet, ViewStyle } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
} from "react-native-reanimated";

/** Lets the photo appear before it tilts. */
const SETTLE_DELAY = 180;

interface Props {
  /** Leave out for a photo that has not been revealed yet. */
  url?: string;
  width: number;
  /** Degrees. */
  rotation?: number;
  style?: StyleProp<ViewStyle>;
}

/** A photo in a paper frame, which tilts into place when it is first shown. */
export default function Polaroid({ url, width, rotation = 0, style }: Props) {
  const border = Math.max(3, Math.round(width * 0.06));
  const angle = useSharedValue(0);
  useEffect(() => {
    angle.value = withDelay(SETTLE_DELAY, withSpring(rotation, SETTLE_SPRING));
  }, [angle, rotation]);
  const tiltStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${angle.value}deg` }],
  }));

  return (
    <Animated.View
      style={[
        styles.frame,
        {
          width,
          padding: border,
          paddingBottom: border * 3,
        },
        style,
        tiltStyle,
      ]}
    >
      {url ? (
        <Image
          source={{ uri: url }}
          style={styles.photo}
          contentFit="cover"
          cachePolicy="memory-disk"
          transition={250}
        />
      ) : (
        <LinearGradient
          colors={Colors.gradients.undeveloped}
          style={styles.photo}
        />
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  frame: {
    backgroundColor: Colors.background.paper,
    borderRadius: 4,
    shadowColor: Colors.shadow.default,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 4,
  },
  photo: {
    width: "100%",
    aspectRatio: 0.85,
    borderRadius: 2,
  },
});
