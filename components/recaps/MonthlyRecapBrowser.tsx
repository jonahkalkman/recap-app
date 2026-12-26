import { Colors } from "@/constants/colors";
import SectionHeader from "@/components/ui/section-header";
import { CARD_RADIUS } from "@/constants/layout";
import { useMonthlyRecaps } from "@/hooks/use-monthly-recaps";
import { formatCount, getMonthName } from "@/lib/format";
import { ActivityIndicator, FlatList, StyleSheet, View } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";
import PhotoSlideshow, { SLIDE_HEIGHT } from "./PhotoSlideshow";
import RecapMonthCard from "./RecapMonthCard";

type Props = Pick<
  ReturnType<typeof useMonthlyRecaps>,
  "recaps" | "selectedRecap" | "selectRecap" | "photos" | "loadingPhotos"
> & {
  /** Horizontal padding, for parents that do not have their own. */
  inset?: number;
};

/** Month selector with a slideshow of the selected month's photos. */
export default function MonthlyRecapBrowser({
  recaps,
  selectedRecap,
  selectRecap,
  photos,
  loadingPhotos,
  inset = 0,
}: Props) {
  return (
    <>
      <FlatList
        data={recaps}
        renderItem={({ item }) => (
          <RecapMonthCard
            recap={item}
            selected={item.id === selectedRecap?.id}
            onPress={() => selectRecap(item)}
          />
        )}
        keyExtractor={(recap) => recap.id}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={[
          styles.monthsContent,
          { paddingHorizontal: inset },
        ]}
        style={styles.months}
      />

      {selectedRecap && (
        <Animated.View key={selectedRecap.id} entering={FadeIn.duration(300)}>
          <SectionHeader
            title={`${getMonthName(selectedRecap.month)} ${selectedRecap.year}`}
            subtitle={formatCount(photos.length, "moment")}
            style={{ paddingHorizontal: inset }}
          />
        </Animated.View>
      )}

      {loadingPhotos ? (
        <View style={[styles.loading, { marginHorizontal: inset }]}>
          <ActivityIndicator size="large" color={Colors.text.muted} />
        </View>
      ) : photos.length > 0 ? (
        <View style={{ marginHorizontal: inset }}>
          <PhotoSlideshow key={selectedRecap?.id} photos={photos} />
        </View>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  months: {
    marginBottom: 24,
  },
  monthsContent: {
    gap: 10,
  },
  loading: {
    height: SLIDE_HEIGHT,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: CARD_RADIUS,
    backgroundColor: Colors.background.card,
  },
});
