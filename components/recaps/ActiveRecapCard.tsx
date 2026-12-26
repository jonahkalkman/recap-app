import Polaroid from "@/components/ui/polaroid";
import PressableScale from "@/components/ui/pressable-scale";
import { Colors } from "@/constants/colors";
import { CARD_RADIUS } from "@/constants/layout";
import { TextStyles } from "@/constants/typography";
import { formatCount, getTimeLeft } from "@/lib/format";
import { ActiveRecap } from "@/types";
import { Camera } from "phosphor-react-native";
import { StyleSheet, Text, View } from "react-native";
import PulseDot from "./PulseDot";

interface Props {
  recap: ActiveRecap;
  onPress: () => void;
}

export default function ActiveRecapCard({ recap, onPress }: Props) {
  return (
    <PressableScale style={styles.card} onPress={onPress}>
      {/* Photos stay hidden until the recap closes */}
      <View style={styles.photos}>
        <Polaroid width={58} rotation={-9} style={styles.backPhoto} />
        <Polaroid width={58} rotation={5} />
      </View>
      <View style={styles.info}>
        <View style={styles.status}>
          <PulseDot />
          <Text style={styles.timeLeft}>{getTimeLeft(recap.closes_at)}</Text>
        </View>
        <Text style={TextStyles.recapTitle} numberOfLines={1}>
          {recap.title ?? "Untitled Recap"}
        </Text>
        <Text style={TextStyles.meta}>
          {formatCount(recap.photo_count, "moment")}
        </Text>
      </View>
      <View style={styles.camera}>
        <Camera size={22} color={Colors.text.dark} weight="bold" />
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 18,
    backgroundColor: Colors.background.card,
    borderRadius: CARD_RADIUS,
    borderWidth: 1,
    borderColor: Colors.border.subtle,
    padding: 18,
  },
  photos: {
    paddingLeft: 4,
  },
  backPhoto: {
    position: "absolute",
    left: 0,
  },
  info: {
    flex: 1,
    gap: 1,
  },
  status: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  timeLeft: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.accent.primary,
  },
  camera: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: Colors.background.paper,
    alignItems: "center",
    justifyContent: "center",
  },
});
