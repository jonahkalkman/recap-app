import Appear from "@/components/ui/appear";
import BackHeader from "@/components/ui/back-header";
import EmptyState from "@/components/ui/empty-state";
import LoadingView from "@/components/ui/loading-view";
import Screen from "@/components/ui/screen";
import {
  PHOTO_GRID_GAP,
  PHOTO_GRID_SIZE,
  SCREEN_PADDING,
} from "@/constants/layout";
import { formatCount } from "@/lib/format";
import { fetchRecapPhotos, ONE_DAY } from "@/lib/photos";
import { Photo } from "@/types";
import { Image } from "expo-image";
import { useLocalSearchParams } from "expo-router";
import { ImagesSquare } from "phosphor-react-native";
import { useEffect, useState } from "react";
import { FlatList, ListRenderItemInfo, StyleSheet } from "react-native";

export default function RecapDetailScreen() {
  const { recapId, recapTitle } = useLocalSearchParams<{
    recapId: string;
    recapTitle: string;
  }>();
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!recapId) return;
    fetchRecapPhotos(recapId, { ascending: true, expiresIn: ONE_DAY })
      .then(setPhotos)
      .catch((error) => console.error("Error fetching photos:", error))
      .finally(() => setLoading(false));
  }, [recapId]);

  const renderPhoto = ({ item, index }: ListRenderItemInfo<Photo>) => (
    <Appear index={index}>
      <Image
        source={{ uri: item.url }}
        style={styles.photo}
        contentFit="cover"
        cachePolicy="memory-disk"
        recyclingKey={item.id}
        transition={250}
      />
    </Appear>
  );

  return (
    <Screen>
      <BackHeader
        title={recapTitle ?? "Recap"}
        subtitle={loading ? undefined : formatCount(photos.length, "moment")}
      />

      {loading ? (
        <LoadingView />
      ) : photos.length === 0 ? (
        <EmptyState
          icon={ImagesSquare}
          title="No moments captured"
          subtitle="This recap closed without any photos"
        />
      ) : (
        <FlatList
          data={photos}
          renderItem={renderPhoto}
          keyExtractor={(item) => item.id}
          numColumns={3}
          contentContainerStyle={styles.grid}
          columnWrapperStyle={styles.row}
          showsVerticalScrollIndicator={false}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  grid: {
    paddingHorizontal: SCREEN_PADDING,
    paddingVertical: 12,
    gap: PHOTO_GRID_GAP,
  },
  row: {
    gap: PHOTO_GRID_GAP,
  },
  photo: {
    width: PHOTO_GRID_SIZE,
    height: PHOTO_GRID_SIZE,
    borderRadius: 8,
  },
});
