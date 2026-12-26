import { Colors } from "@/constants/colors";
import { Fonts } from "@/constants/typography";
import { useMonthlyRecaps } from "@/hooks/use-monthly-recaps";
import { formatCount, getMonthName } from "@/lib/format";
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from "react-native";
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
        <View style={[styles.header, { paddingHorizontal: inset }]}>
          <Text style={styles.title}>
            {getMonthName(selectedRecap.month)} {selectedRecap.year}
          </Text>
          <Text style={styles.count}>
            {formatCount(photos.length, "moment")}
          </Text>
        </View>
      )}

      {loadingPhotos ? (
        <View style={styles.loading}>
          <ActivityIndicator size="large" color={Colors.accent.primary} />
        </View>
      ) : photos.length > 0 ? (
        <View style={{ marginHorizontal: inset }}>
          <PhotoSlideshow photos={photos} />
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
    gap: 12,
  },
  header: {
    marginBottom: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    color: Colors.text.primary,
    fontFamily: Fonts.serifItalic,
  },
  count: {
    fontSize: 14,
    color: Colors.text.muted,
    marginTop: 4,
    fontFamily: Fonts.serif,
  },
  loading: {
    height: SLIDE_HEIGHT,
    justifyContent: "center",
    alignItems: "center",
    marginHorizontal: 16,
    borderRadius: 24,
    backgroundColor: Colors.background.surface,
  },
});
