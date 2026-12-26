import Polaroid from "@/components/ui/polaroid";
import PressableScale from "@/components/ui/pressable-scale";
import { Colors } from "@/constants/colors";
import { CARD_RADIUS, SCREEN_PADDING, SCREEN_WIDTH } from "@/constants/layout";
import { TextStyles } from "@/constants/typography";
import { formatCount, getClosedLabel, getRecapLabel } from "@/lib/format";
import { PastRecap } from "@/types";
import { CaretRight } from "phosphor-react-native";
import { StyleSheet, Text, View } from "react-native";

const CARD_PADDING = 18;
const PHOTO_OVERLAP = 6;
const PHOTO_ROTATIONS = [-4, 3, -2];
const PHOTO_WIDTH =
  (SCREEN_WIDTH - SCREEN_PADDING * 2 - CARD_PADDING * 2 + PHOTO_OVERLAP) / 3;

interface Props {
  recap: PastRecap;
  onPress: () => void;
}

export default function PastRecapCard({ recap, onPress }: Props) {
  const { thumbnails } = recap;
  return (
    <PressableScale style={styles.card} onPress={onPress}>
      <View style={styles.header}>
        <View style={styles.info}>
          <Text style={TextStyles.recapTitle} numberOfLines={1}>
            {getRecapLabel(recap)}
          </Text>
          <Text style={TextStyles.meta}>
            {getClosedLabel(recap)}
            {"  ·  "}
            {formatCount(recap.photo_count, "moment")}
          </Text>
        </View>
        <CaretRight size={18} color={Colors.text.muted} weight="bold" />
      </View>
      {thumbnails.length > 0 && (
        <View style={styles.photos}>
          {thumbnails.map((url, index) => (
            <Polaroid
              key={index}
              url={url}
              width={PHOTO_WIDTH}
              rotation={PHOTO_ROTATIONS[index % PHOTO_ROTATIONS.length]}
              style={index > 0 && styles.overlap}
            />
          ))}
        </View>
      )}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.background.card,
    borderRadius: CARD_RADIUS,
    borderWidth: 1,
    borderColor: Colors.border.subtle,
    padding: CARD_PADDING,
    gap: 18,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  info: {
    flex: 1,
    gap: 2,
  },
  photos: {
    flexDirection: "row",
    paddingBottom: 4,
  },
  overlap: {
    marginLeft: -PHOTO_OVERLAP,
  },
});
