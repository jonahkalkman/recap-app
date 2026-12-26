import { Colors } from "@/constants/colors";
import { getMonthName } from "@/lib/format";
import { MonthlyRecap } from "@/types";
import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

interface Props {
  recap: MonthlyRecap;
  selected: boolean;
  onPress: () => void;
}

export default function RecapMonthCard({ recap, selected, onPress }: Props) {
  return (
    <TouchableOpacity
      style={[styles.card, selected && styles.cardSelected]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <LinearGradient
        colors={
          selected
            ? [Colors.accent.primary, Colors.accent.primaryDark]
            : Colors.gradients.card
        }
        style={styles.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <Text style={styles.month}>{getMonthName(recap.month, "short")}</Text>
        <Text style={[styles.year, selected && styles.yearSelected]}>
          {recap.year}
        </Text>
        <View style={[styles.badge, selected && styles.badgeSelected]}>
          <Text style={styles.count}>{recap.photoCount}</Text>
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    overflow: "hidden",
  },
  cardSelected: {
    transform: [{ scale: 1.02 }],
  },
  gradient: {
    width: 80,
    height: 100,
    justifyContent: "center",
    alignItems: "center",
    padding: 12,
  },
  month: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.text.primary,
  },
  year: {
    fontSize: 12,
    color: Colors.text.muted,
    marginTop: 2,
  },
  yearSelected: {
    color: Colors.text.primary,
    opacity: 0.8,
  },
  badge: {
    marginTop: 8,
    backgroundColor: Colors.background.surface,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeSelected: {
    backgroundColor: Colors.overlay.whiteFaint,
  },
  count: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.text.primary,
  },
});
