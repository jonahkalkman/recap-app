import { Colors } from "@/constants/colors";
import { PHOTO_GRID_SIZE } from "@/constants/layout";
import { formatCount, getClosedLabel, getRecapLabel } from "@/lib/format";
import { THUMBNAILS_PER_RECAP } from "@/lib/recaps";
import { PastRecap } from "@/types";
import { Image } from "expo-image";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

interface Props {
  recap: PastRecap;
  onPress: () => void;
}

export default function PastRecapCard({ recap, onPress }: Props) {
  const { thumbnails } = recap;
  return (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.7}
      onPress={onPress}
    >
      <View style={styles.header}>
        <Text style={styles.title} numberOfLines={1}>
          {getRecapLabel(recap)}
        </Text>
        <Text style={styles.meta}>
          {getClosedLabel(recap)}
          {"  ·  "}
          {formatCount(recap.photo_count, "moment")}
        </Text>
      </View>
      {thumbnails.length > 0 ? (
        <View style={styles.thumbnails}>
          {Array.from({ length: THUMBNAILS_PER_RECAP }, (_, i) =>
            thumbnails[i] ? (
              <Image
                key={i}
                source={{ uri: thumbnails[i] }}
                style={styles.thumbnail}
                contentFit="cover"
                cachePolicy="memory-disk"
              />
            ) : (
              <View key={i} style={[styles.thumbnail, styles.thumbnailEmpty]} />
            ),
          )}
        </View>
      ) : (
        <Text style={styles.noPhotos}>No moments captured</Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.background.card,
    borderRadius: 20,
    overflow: "hidden",
  },
  header: {
    padding: 20,
    paddingBottom: 12,
    gap: 4,
  },
  title: {
    fontSize: 17,
    fontWeight: "600",
    color: Colors.text.primary,
  },
  meta: {
    fontSize: 13,
    color: Colors.text.subtle,
  },
  thumbnails: {
    flexDirection: "row",
    gap: 2,
    paddingHorizontal: 2,
    paddingBottom: 2,
  },
  thumbnail: {
    flex: 1,
    height: PHOTO_GRID_SIZE,
    borderRadius: 4,
  },
  thumbnailEmpty: {
    backgroundColor: Colors.background.elevated,
  },
  noPhotos: {
    fontSize: 13,
    color: Colors.text.faint,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
});
