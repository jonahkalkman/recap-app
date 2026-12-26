import Avatar from "@/components/ui/avatar";
import { Colors } from "@/constants/colors";
import { getDisplayName } from "@/lib/format";
import { Profile } from "@/types";
import { PropsWithChildren } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

interface Props {
  profile: Profile;
  variant?: "dark" | "light";
  onPress?: () => void;
  onLongPress?: () => void;
}

/** Card with a user's avatar and names. Children are shown on the right. */
export default function UserRow({
  profile,
  variant = "dark",
  onPress,
  onLongPress,
  children,
}: PropsWithChildren<Props>) {
  const isLight = variant === "light";
  const name = getDisplayName(profile);
  const cardStyle = [styles.card, isLight && styles.cardLight];

  const content = (
    <>
      <Avatar
        url={profile.avatar_url}
        name={name}
        size={isLight ? "small" : "medium"}
      />
      <View style={styles.info}>
        <Text style={[styles.name, isLight && styles.nameLight]}>{name}</Text>
        <Text style={styles.username}>@{profile.username}</Text>
      </View>
      {children}
    </>
  );

  if (!onPress) return <View style={cardStyle}>{content}</View>;

  return (
    <TouchableOpacity
      style={cardStyle}
      activeOpacity={0.7}
      onPress={onPress}
      onLongPress={onLongPress}
    >
      {content}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.background.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  cardLight: {
    backgroundColor: Colors.background.white,
    shadowColor: Colors.shadow.default,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  info: {
    flex: 1,
    marginLeft: 12,
  },
  name: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.text.primary,
  },
  nameLight: {
    color: Colors.text.dark,
  },
  username: {
    fontSize: 14,
    color: Colors.text.muted,
    marginTop: 2,
  },
});
