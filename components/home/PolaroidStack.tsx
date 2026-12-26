import { Colors } from "@/constants/colors";
import { SCREEN_WIDTH } from "@/constants/layout";
import { Image } from "expo-image";
import { StyleSheet, View } from "react-native";

const CARD_WIDTH = SCREEN_WIDTH * 0.52;
const CARD_HEIGHT = CARD_WIDTH * 1.6;
const MINI_CARD_WIDTH = 78;
const MINI_CARD_HEIGHT = 126;

const CARD_ROTATIONS = [-10.8, 1.55, -10.71, 6.24, -2.23, 1.08];

export interface PhotoCard {
  url: string;
  name: string;
}

interface Props {
  photos: PhotoCard[];
  variant?: "large" | "mini";
}

export default function PolaroidStack({ photos, variant = "large" }: Props) {
  const isMini = variant === "mini";
  const width = isMini ? MINI_CARD_WIDTH : CARD_WIDTH;
  const height = isMini ? MINI_CARD_HEIGHT : CARD_HEIGHT;

  return (
    <View style={[styles.stack, { width, height }]}>
      {CARD_ROTATIONS.map((rotation, i) => {
        const photo = photos[i];
        return (
          <View
            key={i}
            style={[
              isMini ? styles.miniPolaroid : styles.polaroid,
              { transform: [{ rotate: `${rotation}deg` }], zIndex: i },
            ]}
          >
            {photo ? (
              <Image
                source={{ uri: photo.url }}
                style={styles.image}
                contentFit="cover"
                cachePolicy="memory-disk"
              />
            ) : (
              <View style={styles.placeholder} />
            )}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  stack: {
    alignItems: "center",
    justifyContent: "center",
  },
  polaroid: {
    position: "absolute",
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    backgroundColor: Colors.background.paper,
    borderRadius: 4,
    paddingTop: 8,
    paddingHorizontal: 8,
    paddingBottom: 32,
    shadowColor: Colors.shadow.default,
    shadowOffset: { width: 10, height: 20 },
    shadowOpacity: 0.1,
    shadowRadius: 50,
    elevation: 6,
  },
  miniPolaroid: {
    position: "absolute",
    width: MINI_CARD_WIDTH,
    height: MINI_CARD_HEIGHT,
    backgroundColor: Colors.background.paper,
    borderRadius: 2,
    paddingTop: 4,
    paddingHorizontal: 4,
    paddingBottom: 16,
    shadowColor: Colors.shadow.default,
    shadowOffset: { width: 4, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 4,
  },
  image: {
    flex: 1,
    borderRadius: 2,
  },
  placeholder: {
    flex: 1,
    backgroundColor: Colors.background.placeholder,
    borderRadius: 2,
  },
});
