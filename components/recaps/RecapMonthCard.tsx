import PressableScale from "@/components/ui/pressable-scale";
import { Colors } from "@/constants/colors";
import { COLOR_TRANSITION } from "@/constants/motion";
import { TextStyles } from "@/constants/typography";
import { formatCount, getMonthName } from "@/lib/format";
import { MonthlyRecap } from "@/types";
import { StyleSheet } from "react-native";
import Animated from "react-native-reanimated";

interface Props {
  recap: MonthlyRecap;
  selected: boolean;
  onPress: () => void;
}

export default function RecapMonthCard({ recap, selected, onPress }: Props) {
  return (
    <PressableScale
      style={[styles.card, COLOR_TRANSITION, selected && styles.cardSelected]}
      onPress={onPress}
      pressedScale={0.94}
      accessibilityState={{ selected }}
    >
      <Animated.Text
        style={[
          styles.month,
          COLOR_TRANSITION,
          selected && styles.textSelected,
        ]}
      >
        {getMonthName(recap.month, "short")} {recap.year}
      </Animated.Text>
      <Animated.Text
        style={[
          styles.count,
          COLOR_TRANSITION,
          selected && styles.countSelected,
        ]}
      >
        {formatCount(recap.photoCount, "moment")}
      </Animated.Text>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  card: {
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border.subtle,
    backgroundColor: Colors.background.card,
  },
  cardSelected: {
    backgroundColor: Colors.background.paper,
    borderColor: Colors.background.paper,
  },
  month: {
    ...TextStyles.recapTitle,
    fontSize: 21,
    lineHeight: 26,
  },
  textSelected: {
    color: Colors.text.dark,
  },
  count: {
    fontSize: 13,
    color: Colors.text.muted,
  },
  countSelected: {
    color: Colors.text.darkMuted,
  },
});
