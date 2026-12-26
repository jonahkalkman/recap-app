import Avatar from "@/components/ui/avatar";
import PressableScale from "@/components/ui/pressable-scale";
import { Colors } from "@/constants/colors";
import { CARD_RADIUS } from "@/constants/layout";
import { TextStyles } from "@/constants/typography";
import { getDisplayName } from "@/lib/format";
import { Profile } from "@/types";
import { PropsWithChildren } from "react";
import { StyleSheet, Text, View } from "react-native";

interface Props {
  profile: Profile;
  onPress?: () => void;
  onLongPress?: () => void;
}

/** Card with a user's avatar and names. Children are shown on the right. */
export default function UserRow({
  profile,
  onPress,
  onLongPress,
  children,
}: PropsWithChildren<Props>) {
  const name = getDisplayName(profile);

  const content = (
    <>
      <Avatar url={profile.avatar_url} name={name} />
      <View style={styles.info}>
        <Text style={TextStyles.label} numberOfLines={1}>
          {name}
        </Text>
        <Text style={TextStyles.meta} numberOfLines={1}>
          @{profile.username}
        </Text>
      </View>
      {children}
    </>
  );

  if (!onPress) return <View style={styles.card}>{content}</View>;

  return (
    <PressableScale
      style={styles.card}
      onPress={onPress}
      onLongPress={onLongPress}
    >
      {content}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: Colors.background.card,
    borderRadius: CARD_RADIUS,
    borderWidth: 1,
    borderColor: Colors.border.subtle,
    padding: 14,
    marginBottom: 10,
  },
  info: {
    flex: 1,
    gap: 1,
  },
});
