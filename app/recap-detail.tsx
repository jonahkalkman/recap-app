import BackHeader from "@/components/ui/back-header";
import LoadingView from "@/components/ui/loading-view";
import { Colors } from "@/constants/colors";
import { PHOTO_GRID_SIZE } from "@/constants/layout";
import { Fonts } from "@/constants/typography";
import { fetchRecapPhotos, ONE_DAY } from "@/lib/photos";
import { Photo } from "@/types";
import { Image } from "expo-image";
import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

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

  const renderPhoto = ({ item }: { item: Photo }) => (
    <Image
      source={{ uri: item.url }}
      style={styles.photo}
      contentFit="cover"
      cachePolicy="memory-disk"
      recyclingKey={item.id}
      transition={150}
    />
  );

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <BackHeader>
        <Text style={styles.title} numberOfLines={1}>
          {recapTitle ?? "Recap"}
        </Text>
      </BackHeader>

      {loading ? (
        <LoadingView color={Colors.text.subtle} />
      ) : photos.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>No moments captured</Text>
        </View>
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
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.primary,
  },
  title: {
    fontSize: 20,
    fontFamily: Fonts.serif,
    color: Colors.text.subtle,
  },
  empty: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyText: {
    fontSize: 18,
    color: Colors.text.subtle,
    fontFamily: Fonts.serif,
  },
  grid: {
    padding: 16,
    gap: 4,
  },
  row: {
    gap: 4,
  },
  photo: {
    width: PHOTO_GRID_SIZE,
    height: PHOTO_GRID_SIZE,
    borderRadius: 8,
  },
});
