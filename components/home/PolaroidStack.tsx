import Polaroid from "@/components/ui/polaroid";
import { StyleSheet, View } from "react-native";

const PHOTO_WIDTH = 84;
const ROTATIONS = [-12, 9, -3];

export interface PhotoCard {
  url: string;
  name: string;
}

/** Pile of polaroids. Missing photos are shown as not yet revealed. */
export default function PolaroidStack({ photos }: { photos: PhotoCard[] }) {
  return (
    <View style={styles.stack}>
      {ROTATIONS.map((rotation, index) => (
        <Polaroid
          key={rotation}
          url={photos[index]?.url}
          width={PHOTO_WIDTH}
          rotation={rotation}
          // The last one keeps its place, so it gives the stack its size
          style={index < ROTATIONS.length - 1 && styles.behind}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  stack: {
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 8,
  },
  behind: {
    position: "absolute",
  },
});
