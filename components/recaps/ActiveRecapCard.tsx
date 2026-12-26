import { Colors } from "@/constants/colors";
import { formatCount, getTimeLeft } from "@/lib/format";
import { ActiveRecap } from "@/types";
import { ArrowRight } from "phosphor-react-native";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

interface Props {
  recap: ActiveRecap;
  onPress: () => void;
}

export default function ActiveRecapCard({ recap, onPress }: Props) {
  return (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.7}
      onPress={onPress}
    >
      <View style={styles.left}>
        <View style={styles.activeDot} />
        <View style={styles.info}>
          <Text style={styles.title} numberOfLines={1}>
            {recap.title ?? "Untitled Recap"}
          </Text>
          <Text style={styles.meta}>
            {getTimeLeft(recap.closes_at)}
            {"  ·  "}
            {formatCount(recap.photo_count, "moment")}
          </Text>
        </View>
      </View>
      <ArrowRight size={18} color={Colors.text.subtle} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: Colors.background.card,
    borderRadius: 20,
    padding: 20,
  },
  left: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    flex: 1,
    marginRight: 12,
  },
  activeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.accent.primary,
    flexShrink: 0,
  },
  info: {
    flex: 1,
  },
  title: {
    fontSize: 17,
    fontWeight: "600",
    color: Colors.text.primary,
    marginBottom: 4,
  },
  meta: {
    fontSize: 13,
    color: Colors.text.subtle,
  },
});
