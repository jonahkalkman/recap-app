import { Colors } from "@/constants/colors";
import { LinearGradient } from "expo-linear-gradient";
import { useEffect, useRef } from "react";
import { Animated, Dimensions, StyleSheet, View } from "react-native";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

export default function ExploreSkeleton() {
  const shimmerAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const shimmer = Animated.loop(
      Animated.sequence([
        Animated.timing(shimmerAnim, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.timing(shimmerAnim, {
          toValue: 0,
          duration: 1500,
          useNativeDriver: true,
        }),
      ])
    );
    shimmer.start();
    return () => shimmer.stop();
  }, [shimmerAnim]);

  const shimmerOpacity = shimmerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.7],
  });

  const SkeletonBox = ({
    width,
    height,
    borderRadius = 8,
    style,
  }: {
    width: number | string;
    height: number;
    borderRadius?: number;
    style?: any;
  }) => (
    <Animated.View
      style={[
        {
          width,
          height,
          borderRadius,
          backgroundColor: Colors.border.strong,
          opacity: shimmerOpacity,
        },
        style,
      ]}
    />
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        {/* Top Row with Title and Action Buttons */}
        <View style={styles.headerRow}>
          <View>
            <SkeletonBox width={180} height={40} borderRadius={4} />
            <SkeletonBox
              width={120}
              height={20}
              borderRadius={4}
              style={{ marginTop: 4 }}
            />
          </View>
          <View style={styles.headerButtons}>
            <SkeletonBox width={44} height={44} borderRadius={22} />
            <SkeletonBox width={44} height={44} borderRadius={22} />
          </View>
        </View>

        {/* Countdown Section */}
        <View style={styles.countdownContainer}>
          <LinearGradient
            colors={Colors.gradients.undeveloped}
            style={styles.countdownGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <SkeletonBox
              width={80}
              height={14}
              borderRadius={4}
              style={{ marginBottom: 16 }}
            />
            <View style={styles.countdownRow}>
              <View style={styles.countdownUnit}>
                <SkeletonBox width={56} height={44} borderRadius={12} />
                <SkeletonBox
                  width={40}
                  height={13}
                  borderRadius={4}
                  style={{ marginTop: 6 }}
                />
              </View>
              <SkeletonBox
                width={8}
                height={28}
                borderRadius={4}
                style={{ marginHorizontal: 8 }}
              />
              <View style={styles.countdownUnit}>
                <SkeletonBox width={56} height={44} borderRadius={12} />
                <SkeletonBox
                  width={30}
                  height={13}
                  borderRadius={4}
                  style={{ marginTop: 6 }}
                />
              </View>
              <SkeletonBox
                width={8}
                height={28}
                borderRadius={4}
                style={{ marginHorizontal: 8 }}
              />
              <View style={styles.countdownUnit}>
                <SkeletonBox width={56} height={44} borderRadius={12} />
                <SkeletonBox
                  width={35}
                  height={13}
                  borderRadius={4}
                  style={{ marginTop: 6 }}
                />
              </View>
              <SkeletonBox
                width={8}
                height={28}
                borderRadius={4}
                style={{ marginHorizontal: 8 }}
              />
              <View style={styles.countdownUnit}>
                <SkeletonBox width={56} height={44} borderRadius={12} />
                <SkeletonBox
                  width={30}
                  height={13}
                  borderRadius={4}
                  style={{ marginTop: 6 }}
                />
              </View>
            </View>
            <SkeletonBox
              width={140}
              height={18}
              borderRadius={4}
              style={{ marginTop: 20 }}
            />
          </LinearGradient>
        </View>
      </View>

      <View style={styles.slideshowTitleContainer}>
        <SkeletonBox width={200} height={30} borderRadius={4} />
      </View>

      {/* Slideshow Skeleton */}
      <View style={styles.slideshowWrapper}>
        <SkeletonBox
          width={SCREEN_WIDTH - 32}
          height={(SCREEN_WIDTH - 32) * 1.25}
          borderRadius={24}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.primary,
  },
  header: {
    paddingHorizontal: 16,
    marginBottom: 16,
    paddingTop: 8,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginTop: 16,
  },
  headerButtons: {
    flexDirection: "row",
    gap: 8,
  },
  countdownContainer: {
    marginTop: 24,
    borderRadius: 20,
    overflow: "hidden",
  },
  countdownGradient: {
    padding: 24,
    alignItems: "center",
  },
  countdownRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  countdownUnit: {
    alignItems: "center",
  },
  slideshowTitleContainer: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  slideshowWrapper: {
    marginHorizontal: 16,
    borderRadius: 24,
    overflow: "hidden",
    backgroundColor: Colors.background.black,
  },
});
