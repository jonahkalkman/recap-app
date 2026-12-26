import { Colors } from "@/constants/colors";
import { SCREEN_PADDING, SCREEN_WIDTH } from "@/constants/layout";
import { Fonts } from "@/constants/typography";
import { formatPhotoDate } from "@/lib/format";
import { Photo } from "@/types";
import { Image } from "expo-image";
import { useState } from "react";
import {
  FlatList,
  NativeScrollEvent,
  NativeSyntheticEvent,
  StyleSheet,
  Text,
  View,
} from "react-native";

export const SLIDE_WIDTH = SCREEN_WIDTH - SCREEN_PADDING * 2;
export const SLIDE_HEIGHT = SLIDE_WIDTH * 1.25;

function Slide({ photo }: { photo: Photo }) {
  return (
    <View style={styles.slide}>
      <Image
        source={{ uri: photo.url }}
        style={styles.photo}
        contentFit="cover"
      />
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

/** Swipeable photos with pagination dots. */
export default function PhotoSlideshow({ photos }: { photos: Photo[] }) {
  const [currentIndex, setCurrentIndex] = useState(0);

  const onScroll = ({
    nativeEvent,
  }: NativeSyntheticEvent<NativeScrollEvent>) => {
    setCurrentIndex(Math.round(nativeEvent.contentOffset.x / SLIDE_WIDTH));
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={photos}
        renderItem={({ item }) => <Slide photo={item} />}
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
            <View
              key={photo.id}
              style={[styles.dot, index === currentIndex && styles.dotActive]}
            />
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "relative",
    marginBottom: 24,
    borderRadius: 24,
    overflow: "hidden",
    backgroundColor: Colors.background.black,
  },
  slide: {
    width: SLIDE_WIDTH,
    aspectRatio: 4 / 5,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.background.black,
  },
  photo: {
    width: SLIDE_WIDTH,
    height: SLIDE_HEIGHT,
  },
  date: {
    position: "absolute",
    top: 8,
    left: 8,
    backgroundColor: Colors.overlay.darker,
    borderRadius: 100,
    paddingHorizontal: 16,
    paddingVertical: 8,
    zIndex: 10,
  },
  dateText: {
    color: Colors.text.primary,
    fontSize: 14,
    fontWeight: "600",
    fontFamily: Fonts.serif,
  },
  pagination: {
    position: "absolute",
    bottom: 16,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    zIndex: 10,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.border.muted,
  },
  dotActive: {
    width: 24,
    backgroundColor: Colors.accent.primary,
  },
});
