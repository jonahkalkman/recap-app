import { Colors } from "@/constants/colors";
import { CARD_RADIUS, SCREEN_PADDING, SCREEN_WIDTH } from "@/constants/layout";
import { formatPhotoDate } from "@/lib/format";
import { Photo } from "@/types";
import { Image } from "expo-image";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  Extrapolation,
  FadeIn,
  interpolate,
  SharedValue,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";

export const SLIDE_WIDTH = SCREEN_WIDTH - SCREEN_PADDING * 2;
export const SLIDE_HEIGHT = SLIDE_WIDTH * 1.25;

interface SlideProps {
  photo: Photo;
  index: number;
  /** Scroll position, in slides. */
  position: SharedValue<number>;
}

function Slide({ photo, index, position }: SlideProps) {
  // Photos zoom out slightly while they slide into view
  const photoStyle = useAnimatedStyle(() => ({
    transform: [
      {
        scale: interpolate(
          position.value,
          [index - 1, index, index + 1],
          [1.15, 1, 1.15],
          Extrapolation.CLAMP,
        ),
      },
    ],
  }));

  return (
    <View style={styles.slide}>
      <Animated.View style={photoStyle}>
        <Image
          source={{ uri: photo.url }}
          style={styles.photo}
          contentFit="cover"
          transition={250}
        />
      </Animated.View>
      {photo.created_at ? (
        <View style={styles.date}>
          <Text style={styles.dateText}>
            {formatPhotoDate(photo.created_at)}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

function Dot({ index, position }: Omit<SlideProps, "photo">) {
  const dotStyle = useAnimatedStyle(() => {
    const distance = Math.min(1, Math.abs(position.value - index));
    return {
      width: interpolate(distance, [0, 1], [22, 7]),
      opacity: interpolate(distance, [0, 1], [1, 0.5]),
    };
  });
  return <Animated.View style={[styles.dot, dotStyle]} />;
}

/** Swipeable photos with pagination dots. */
export default function PhotoSlideshow({ photos }: { photos: Photo[] }) {
  const position = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler(({ contentOffset }) => {
    position.value = contentOffset.x / SLIDE_WIDTH;
  });

  return (
    <Animated.View entering={FadeIn.duration(300)} style={styles.container}>
      <Animated.FlatList
        data={photos}
        renderItem={({ item, index }) => (
          <Slide photo={item} index={index} position={position} />
        )}
        keyExtractor={(photo) => photo.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
        snapToInterval={SLIDE_WIDTH}
        decelerationRate="fast"
      />
      {photos.length > 1 && (
        <View style={styles.pagination}>
          {photos.map((photo, index) => (
            <Dot key={photo.id} index={index} position={position} />
          ))}
        </View>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "relative",
    marginBottom: 24,
    borderRadius: CARD_RADIUS,
    overflow: "hidden",
    backgroundColor: Colors.background.card,
  },
  slide: {
    width: SLIDE_WIDTH,
    aspectRatio: 4 / 5,
    justifyContent: "center",
    alignItems: "center",
    // Keeps the zoomed photo inside its own slide
    overflow: "hidden",
    backgroundColor: Colors.background.card,
  },
  photo: {
    width: SLIDE_WIDTH,
    height: SLIDE_HEIGHT,
  },
  date: {
    position: "absolute",
    top: 12,
    left: 12,
    backgroundColor: Colors.overlay.darker,
    borderRadius: 100,
    paddingHorizontal: 12,
    paddingVertical: 6,
    zIndex: 10,
  },
  dateText: {
    color: Colors.text.primary,
    fontSize: 13,
    fontWeight: "500",
  },
  pagination: {
    position: "absolute",
    bottom: 16,
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 9,
    paddingVertical: 7,
    borderRadius: 12,
    // Keeps the dots visible on bright photos
    backgroundColor: Colors.overlay.darker,
    zIndex: 10,
  },
  dot: {
    height: 7,
    borderRadius: 4,
    backgroundColor: Colors.background.paper,
  },
});
