import IconButton from "@/components/ui/icon-button";
import { Colors } from "@/constants/colors";
import { FriendshipStatus } from "@/types";
import { CheckCircle, UserPlus } from "phosphor-react-native";
import { StyleSheet, Text } from "react-native";
import Animated, { ZoomIn } from "react-native-reanimated";

interface Props {
  status: FriendshipStatus;
  onAdd: () => void;
}

/** Add button, or a badge when there already is a friendship or request. */
export default function FriendshipAction({ status, onAdd }: Props) {
  switch (status) {
    case "none":
      return (
        <IconButton
          icon={UserPlus}
          label="Add friend"
          variant="paper"
          onPress={onAdd}
        />
      );
    case "pending_sent":
      return (
        <Animated.View entering={ZoomIn.duration(220)} style={styles.pending}>
          <Text style={styles.pendingText}>Pending</Text>
        </Animated.View>
      );
    case "friend":
      return (
        <Animated.View entering={ZoomIn.duration(220)} style={styles.friend}>
          <CheckCircle size={24} color={Colors.accent.primary} weight="fill" />
        </Animated.View>
      );
    default:
      return null;
  }
}

const styles = StyleSheet.create({
  pending: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 16,
    backgroundColor: Colors.background.elevated,
  },
  pendingText: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.text.secondary,
  },
  friend: {
    width: 44,
    height: 44,
    justifyContent: "center",
    alignItems: "center",
  },
});
