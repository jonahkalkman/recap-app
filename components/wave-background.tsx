import React, { useEffect, useMemo } from "react";
import { Dimensions, StyleSheet } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } =
  Dimensions.get("window");

interface WaveBackgroundProps {
  lineCount?: number;
  amplitude?: number;
  frequency?: number;
  speed?: number;
  opacity?: number;
}

export default function WaveBackground({
  lineCount = 20,
  amplitude = 30,
  frequency = 0.02,
  speed = 0.5,
  opacity = 0.1,
}: WaveBackgroundProps) {
  const wavelength = (2 * Math.PI) / frequency;
  const totalWidth = SCREEN_WIDTH + wavelength;

  const paths = useMemo(() => {
    const lineSpacing = SCREEN_HEIGHT / (lineCount + 1);
    const result: string[] = [];

    for (let i = 0; i < lineCount; i++) {
      const yBase = lineSpacing * (i + 1);
      const phase = (i / lineCount) * Math.PI * 2;
      let d = "";

      for (let x = 0; x <= totalWidth; x += 4) {
        const wave = Math.sin(x * frequency + phase) * amplitude;
        const y = yBase + wave;
        d += x === 0 ? `M${x},${y}` : ` L${x},${y}`;
      }

      result.push(d);
    }

    return result;
  }, [lineCount, amplitude, frequency, totalWidth]);

  const translateX = useSharedValue(0);

  useEffect(() => {
    const duration = ((2 * Math.PI) / (0.96 * speed)) * 1000;
    translateX.value = withRepeat(
      withTiming(-wavelength, { duration, easing: Easing.linear }),
      -1,
      false,
    );
  }, [wavelength, speed, translateX]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  const strokeColor = `rgba(255, 255, 255, ${opacity})`;

  return (
    <Animated.View
      style={[StyleSheet.absoluteFill, animatedStyle]}
      pointerEvents="none"
    >
      <Svg width={totalWidth} height={SCREEN_HEIGHT}>
        {paths.map((d, i) => (
          <Path
            key={i}
            d={d}
            stroke={strokeColor}
            strokeWidth={1.5}
            fill="none"
            strokeLinecap="round"
          />
        ))}
      </Svg>
    </Animated.View>
  );
}
