import FriendshipAction from "@/components/friends/FriendshipAction";
import UserRow from "@/components/friends/UserRow";
import MonthlyRecapBrowser from "@/components/recaps/MonthlyRecapBrowser";
import Avatar from "@/components/ui/avatar";
import EmptyState from "@/components/ui/empty-state";
import LoadingView from "@/components/ui/loading-view";
import { Colors } from "@/constants/colors";
import { SCREEN_PADDING } from "@/constants/layout";
import { Fonts } from "@/constants/typography";
import { useFriends } from "@/hooks/use-friends";
import { useMonthlyRecaps } from "@/hooks/use-monthly-recaps";
import { useSession } from "@/hooks/use-session";
import { formatCount } from "@/lib/format";
import { fetchAvatarUrl, fetchFriendsOfFriend } from "@/lib/profiles";
import { Friend } from "@/types";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

function SectionHeader({
  title,
  subtitle,
}: {
  title: string;
  subtitle: string;
}) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <Text style={styles.sectionSubtitle}>{subtitle}</Text>
    </View>
  );
}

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
      <SafeAreaView style={styles.container} edges={["top"]}>
        <LoadingView />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.headerButton}
          onPress={() => router.back()}
        >
          <Ionicons name="chevron-back" size={28} color={Colors.text.primary} />
        </TouchableOpacity>
        <View style={styles.headerInfo}>
          <Avatar url={avatarUrl} name={displayName} />
          <View style={styles.headerText}>
            <Text style={styles.headerTitle}>{displayName}</Text>
            {username ? (
              <Text style={styles.headerSubtitle}>@{username}</Text>
            ) : null}
          </View>
        </View>
        <TouchableOpacity
          style={styles.headerButton}
          onPress={confirmRemove}
          disabled={removing}
        >
          {removing ? (
            <ActivityIndicator size="small" color={Colors.semantic.danger} />
          ) : (
            <Ionicons
              name="person-remove"
              size={22}
              color={Colors.semantic.danger}
            />
          )}
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {recaps.length > 0 ? (
          <>
            <SectionHeader
              title="Past Recaps"
              subtitle={`${formatCount(recaps.length, "month")} shared`}
            />
            <MonthlyRecapBrowser {...monthlyRecaps} inset={SCREEN_PADDING} />
          </>
        ) : (
          <EmptyState
            icon={
              <Ionicons
                name="calendar-outline"
                size={64}
                color={Colors.border.muted}
              />
            }
            title="No recaps yet"
            subtitle={`${displayName} hasn't had any revealed recaps yet`}
            style={styles.empty}
            titleStyle={styles.emptyTitle}
          />
        )}

        {friendsOfFriend.length > 0 && (
          <View style={styles.friendsSection}>
            <SectionHeader
              title={`Friends of ${displayName}`}
              subtitle={formatCount(friendsOfFriend.length, "person", "people")}
            />
            {friendsOfFriend.map(({ friend_id, profiles }) => (
              <UserRow key={friend_id} profile={profiles} variant="light">
                <FriendshipAction
                  compact
                  status={getFriendshipStatus(friend_id)}
                  onAdd={() => sendFriendRequest(friend_id)}
                />
              </UserRow>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.primary,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerButton: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  headerInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    marginLeft: 8,
  },
  headerText: {
    marginLeft: 12,
    flex: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: Colors.text.primary,
  },
  headerSubtitle: {
    fontSize: 14,
    color: Colors.text.muted,
    marginTop: 2,
  },
  sectionHeader: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: Colors.text.primary,
    fontFamily: Fonts.serifItalic,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: Colors.text.muted,
    marginTop: 4,
    fontFamily: Fonts.serif,
  },
  empty: {
    flex: 1,
    justifyContent: "center",
    paddingVertical: 100,
  },
  emptyTitle: {
    fontFamily: Fonts.serifItalic,
  },
  friendsSection: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 24,
  },
});
