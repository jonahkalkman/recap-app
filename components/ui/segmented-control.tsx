import { Colors } from "@/constants/colors";
import { COLOR_TRANSITION, SETTLE_SPRING } from "@/constants/motion";
import { useState } from "react";
import {
  Pressable,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";

const PADDING = 4;

interface Props {
  options: string[];
  selectedIndex: number;
  onSelect: (index: number) => void;
  style?: StyleProp<ViewStyle>;
}

/** Tabs with a highlight that slides to the selected one. */
export default function SegmentedControl({
  options,
  selectedIndex,
  onSelect,
  style,
}: Props) {
  const [width, setWidth] = useState(0);
  const segmentWidth = Math.max(0, width - PADDING * 2) / options.length;

  const highlightStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: withSpring(selectedIndex * segmentWidth, SETTLE_SPRING) },
    ],
  }));

  return (
    <View
      style={[styles.container, style]}
      onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}
    >
      <Animated.View
        style={[styles.highlight, { width: segmentWidth }, highlightStyle]}
      />
      {options.map((label, index) => {
        const selected = index === selectedIndex;
        return (
          <Pressable
            key={index}
            style={styles.segment}
            onPress={() => onSelect(index)}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
          >
            <Animated.Text
              style={[
                styles.label,
                COLOR_TRANSITION,
                selected && styles.labelSelected,
              ]}
            >
              {label}
            </Animated.Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    padding: PADDING,
    borderRadius: 24,
    backgroundColor: Colors.background.card,
  },
  highlight: {
    position: "absolute",
    top: PADDING,
    left: PADDING,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.background.paper,
  },
  segment: {
    flex: 1,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  label: {
    fontSize: 15,
    fontWeight: "600",
    color: Colors.text.secondary,
  },
  labelSelected: {
    color: Colors.text.dark,
  },
});
