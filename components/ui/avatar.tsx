import { Colors } from "@/constants/colors";
import { Image } from "expo-image";
import { StyleSheet, Text, View } from "react-native";

const SIZES = {
  small: { size: 40, fontSize: 18 },
  medium: { size: 48, fontSize: 20 },
  large: { size: 80, fontSize: 32 },
} as const;

interface Props {
  url: string | null | undefined;
  /** Used for the initial that is shown when there is no image. */
  name: string;
  size?: keyof typeof SIZES;
}

export default function Avatar({ url, name, size = "medium" }: Props) {
  const { size: dimension, fontSize } = SIZES[size];
  const shape = {
    width: dimension,
    height: dimension,
    borderRadius: dimension / 2,
  };

  if (url) {
    return <Image source={{ uri: url }} style={shape} contentFit="cover" />;
  }

  return (
    <View style={[styles.fallback, shape]}>
      <Text style={[styles.initial, { fontSize }]}>
        {name.charAt(0).toUpperCase()}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  fallback: {
    backgroundColor: Colors.accent.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  initial: {
    fontWeight: "700",
    color: Colors.text.primary,
  },
});
