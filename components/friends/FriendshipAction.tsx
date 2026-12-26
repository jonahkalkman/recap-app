import { Colors } from "@/constants/colors";
import { FriendshipStatus } from "@/types";
import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import RoundIconButton from "./RoundIconButton";

interface Props {
  status: FriendshipStatus;
  onAdd: () => void;
  compact?: boolean;
}

/** Add button, or a badge when there already is a friendship or request. */
export default function FriendshipAction({
  status,
  onAdd,
  compact = false,
}: Props) {
  const size = compact ? 36 : 40;

  switch (status) {
    case "none":
      return (
        <RoundIconButton
          icon="person-add"
          iconSize={18}
          size={size}
          onPress={onAdd}
        />
      );
    case "pending_sent":
      return (
        <View style={[styles.pending, compact && styles.pendingCompact]}>
          <Text style={styles.pendingText}>Pending</Text>
        </View>
      );
    case "friend":
      return (
        <View style={[styles.friend, { width: size, height: size }]}>
          <Ionicons
            name="checkmark-circle"
            size={20}
            color={Colors.accent.primary}
          />
        </View>
      );
    default:
      return null;
  }
}

const styles = StyleSheet.create({
  pending: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: Colors.background.surface,
  },
  pendingCompact: {
    paddingHorizontal: 10,
  },
  pendingText: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.text.muted,
  },
  friend: {
    justifyContent: "center",
    alignItems: "center",
  },
});
