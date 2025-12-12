import React from "react";
import { StyleSheet, View } from "react-native";
import Svg, { Defs, Filter, Rect, FeTurbulence } from "react-native-svg";

interface GrainOverlayProps {
  opacity?: number;
}

export default function GrainOverlay({ opacity = 0.35 }: GrainOverlayProps) {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Svg style={[StyleSheet.absoluteFill, { opacity }]}>
        <Defs>
          <Filter id="grain" x="0%" y="0%" width="100%" height="100%">
            <FeTurbulence
              type="fractalNoise"
              baseFrequency="0.8"
              numOctaves="4"
              stitchTiles="stitch"
            />
          </Filter>
        </Defs>
        <Rect width="100%" height="100%" filter="url(#grain)" fill="#000" />
      </Svg>
    </View>
  );
}

