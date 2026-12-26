import FriendshipAction from "@/components/friends/FriendshipAction";
import UserRow from "@/components/friends/UserRow";
import MonthlyRecapBrowser from "@/components/recaps/MonthlyRecapBrowser";
import Appear from "@/components/ui/appear";
import Avatar from "@/components/ui/avatar";
import BackHeader from "@/components/ui/back-header";
import EmptyState from "@/components/ui/empty-state";
import IconButton from "@/components/ui/icon-button";
import LoadingView from "@/components/ui/loading-view";
import Screen from "@/components/ui/screen";
import SectionHeader from "@/components/ui/section-header";
import { SCREEN_PADDING } from "@/constants/layout";
import { useFriends } from "@/hooks/use-friends";
import { useMonthlyRecaps } from "@/hooks/use-monthly-recaps";
import { useSession } from "@/hooks/use-session";
import { formatCount } from "@/lib/format";
import { fetchAvatarUrl, fetchFriendsOfFriend } from "@/lib/profiles";
import { Friend } from "@/types";
import { useLocalSearchParams, useRouter } from "expo-router";
import { CalendarBlank, UserMinus } from "phosphor-react-native";
import { useEffect, useState } from "react";
import { Alert, ScrollView, StyleSheet } from "react-native";

export default function FriendDetailsScreen() {
  const router = useRouter();
  const {
    friendId,
    friendName,
    friendUsername: username,
  } = useLocalSearchParams<{
    friendId: string;
    friendName: string;
    friendUsername: string;
  }>();
  const displayName = friendName || username || "Friend";

  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [friendsOfFriend, setFriendsOfFriend] = useState<Friend[]>([]);
  const [removing, setRemoving] = useState(false);
  const { sendFriendRequest, getFriendshipStatus, removeFriend } = useFriends(
    useSession()?.user.id,
  );
  const { loading, ...monthlyRecaps } = useMonthlyRecaps(friendId);
  const { recaps } = monthlyRecaps;

  useEffect(() => {
    if (!friendId) return;
    fetchAvatarUrl(friendId)
      .then(setAvatarUrl)
      .catch((error) => console.error("Error fetching avatar:", error));
    fetchFriendsOfFriend(friendId)
      .then(setFriendsOfFriend)
      .catch((error) =>
        console.error("Error fetching friend's friends:", error),
      );
  }, [friendId]);

  const handleRemove = async () => {
    setRemoving(true);
    const success = await removeFriend(friendId);
    setRemoving(false);
    if (success) {
      router.back();
    } else {
      Alert.alert("Error", "Failed to remove friend. Please try again.");
    }
  };

  const confirmRemove = () => {
    Alert.alert(
      "Remove Friend",
      `Are you sure you want to remove ${displayName} as a friend? This will also remove you from their friends list.`,
      [
        { text: "Cancel", style: "cancel" },
        { text: "Remove", style: "destructive", onPress: handleRemove },
      ],
    );
  };

  if (loading) {
    return (
      <Screen>
        <LoadingView />
      </Screen>
    );
  }

  return (
    <Screen>
      <BackHeader
        title={displayName}
        subtitle={username ? `@${username}` : undefined}
        action={
          <IconButton
            icon={UserMinus}
            label="Remove friend"
            variant="danger"
            onPress={confirmRemove}
            loading={removing}
          />
        }
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Appear style={styles.avatar}>
          <Avatar url={avatarUrl} name={displayName} size="large" />
        </Appear>

        {recaps.length > 0 ? (
          <Appear index={1}>
            <SectionHeader
              title="Past recaps"
              subtitle={`${formatCount(recaps.length, "month")} shared`}
              style={styles.section}
            />
            <MonthlyRecapBrowser {...monthlyRecaps} inset={SCREEN_PADDING} />
          </Appear>
        ) : (
          <EmptyState
            icon={CalendarBlank}
            title="No recaps yet"
            subtitle={`${displayName} has no closed recaps yet`}
          />
        )}

        {friendsOfFriend.length > 0 && (
          <Appear index={2} style={styles.friendsSection}>
            <SectionHeader
              title={`Friends of ${displayName}`}
              subtitle={formatCount(friendsOfFriend.length, "person", "people")}
            />
            {friendsOfFriend.map(({ friend_id, profiles }) => (
              <UserRow key={friend_id} profile={profiles}>
                <FriendshipAction
                  status={getFriendshipStatus(friend_id)}
                  onAdd={() => sendFriendRequest(friend_id)}
                />
              </UserRow>
            ))}
          </Appear>
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: 40,
  },
  avatar: {
    alignItems: "center",
    marginTop: 8,
    marginBottom: 24,
  },
  section: {
    paddingHorizontal: SCREEN_PADDING,
  },
  friendsSection: {
    paddingHorizontal: SCREEN_PADDING,
    paddingTop: 12,
  },
});
