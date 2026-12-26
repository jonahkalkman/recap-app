import FriendshipAction from "@/components/friends/FriendshipAction";
import RoundIconButton from "@/components/friends/RoundIconButton";
import UserRow from "@/components/friends/UserRow";
import EmptyState from "@/components/ui/empty-state";
import LoadingView from "@/components/ui/loading-view";
import ScreenTitle from "@/components/ui/screen-title";
import { Colors } from "@/constants/colors";
import { useFriends } from "@/hooks/use-friends";
import { useRefresh } from "@/hooks/use-refresh";
import { useSession } from "@/hooks/use-session";
import { getDisplayName } from "@/lib/format";
import { Friend, FriendRequest, Profile } from "@/types";
import { Ionicons } from "@expo/vector-icons";
import { useScrollToTop } from "@react-navigation/native";
import { router, useLocalSearchParams } from "expo-router";
import { ReactNode, useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const MIN_SEARCH_LENGTH = 2;

function TabButton({
  active,
  onPress,
  children,
}: {
  active: boolean;
  onPress: () => void;
  children: ReactNode;
}) {
  return (
    <TouchableOpacity
      style={[styles.tab, active && styles.activeTab]}
      onPress={onPress}
    >
      <Text style={[styles.tabText, active && styles.activeTabText]}>
        {children}
      </Text>
    </TouchableOpacity>
  );
}

export default function FriendsScreen() {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Profile[]>([]);
  const [searching, setSearching] = useState(false);
  const [activeTab, setActiveTab] = useState<"friends" | "requests">("friends");
  const listRef = useRef<FlatList>(null);
  useScrollToTop(listRef);

  const {
    friends,
    pendingRequests,
    loading,
    searchUsers,
    sendFriendRequest,
    acceptFriendRequest,
    rejectFriendRequest,
    removeFriend,
    getFriendshipStatus,
    refresh,
  } = useFriends(useSession()?.user.id);
  const { refreshing, onRefresh } = useRefresh(refresh);

  const handleSearch = useCallback(async (query: string) => {
    setSearchQuery(query);

    if (query.trim().length < MIN_SEARCH_LENGTH) {
      setSearchResults([]);
      return;
    }

    setSearching(true);
    setSearchResults(await searchUsers(query));
    setSearching(false);
  }, [searchUsers]);

  // Set when the screen is opened from a shared profile link
  const { search } = useLocalSearchParams<{ search?: string }>();
  useEffect(() => {
    if (!search || loading) return;
    handleSearch(search);
    // Clear it, so opening the same link again starts a new search
    router.setParams({ search: undefined });
  }, [search, loading, handleSearch]);

  const confirmRemoveFriend = (friend: Friend) => {
    Alert.alert(
      "Remove Friend",
      `Are you sure you want to remove ${getDisplayName(friend.profiles)} from your friends?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: () => removeFriend(friend.friend_id),
        },
      ],
    );
  };

  const openFriend = ({ friend_id, profiles }: Friend) =>
    router.push({
      pathname: "/friend-details",
      params: {
        friendId: friend_id,
        friendName: getDisplayName(profiles),
        friendUsername: profiles.username,
      },
    });

  const renderSearchResult = ({ item }: { item: Profile }) => (
    <UserRow profile={item}>
      <FriendshipAction
        status={getFriendshipStatus(item.id)}
        onAdd={() => sendFriendRequest(item.id)}
      />
    </UserRow>
  );

  const renderRequest = ({ item }: { item: FriendRequest }) => (
    <UserRow profile={item.profiles}>
      <View style={styles.requestActions}>
        <RoundIconButton
          icon="checkmark"
          onPress={() => acceptFriendRequest(item.id)}
        />
        <RoundIconButton
          icon="close"
          color={Colors.semantic.danger}
          onPress={() => rejectFriendRequest(item.id)}
        />
      </View>
    </UserRow>
  );

  const renderFriend = ({ item }: { item: Friend }) => (
    <UserRow
      profile={item.profiles}
      onPress={() => openFriend(item)}
      onLongPress={() => confirmRemoveFriend(item)}
    >
      <Ionicons
        name="chevron-forward"
        size={20}
        color={Colors.text.secondary}
      />
    </UserRow>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <LoadingView />
      </SafeAreaView>
    );
  }

  const refreshControl = (
    <RefreshControl
      refreshing={refreshing}
      onRefresh={onRefresh}
      tintColor={Colors.accent.primary}
    />
  );

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <ScreenTitle style={styles.header}>Friends</ScreenTitle>

      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={20} color={Colors.text.muted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by username..."
            placeholderTextColor={Colors.text.muted}
            value={searchQuery}
            onChangeText={handleSearch}
            autoCapitalize="none"
            autoCorrect={false}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => handleSearch("")}>
              <Ionicons
                name="close-circle"
                size={20}
                color={Colors.text.muted}
              />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {searchQuery.length >= MIN_SEARCH_LENGTH ? (
        <View style={styles.searchResults}>
          {searching ? (
            <ActivityIndicator
              size="small"
              color={Colors.accent.primary}
              style={styles.searchSpinner}
            />
          ) : searchResults.length > 0 ? (
            <FlatList
              data={searchResults}
              renderItem={renderSearchResult}
              keyExtractor={(item) => item.id}
              style={styles.resultsList}
            />
          ) : (
            <Text style={styles.noResults}>No users found</Text>
          )}
        </View>
      ) : (
        <>
          <View style={styles.tabs}>
            <TabButton
              active={activeTab === "friends"}
              onPress={() => setActiveTab("friends")}
            >
              Friends ({friends.length})
            </TabButton>
            <TabButton
              active={activeTab === "requests"}
              onPress={() => setActiveTab("requests")}
            >
              Requests
              {pendingRequests.length > 0 && (
                <Text style={styles.requestBadge}>
                  {" "}
                  ({pendingRequests.length})
                </Text>
              )}
            </TabButton>
          </View>

          {activeTab === "friends" ? (
            <FlatList
              key="friends"
              ref={listRef}
              data={friends}
              renderItem={renderFriend}
              keyExtractor={(item) => item.friend_id}
              contentContainerStyle={styles.listContent}
              refreshControl={refreshControl}
              ListEmptyComponent={
                <EmptyState
                  icon={
                    <Ionicons
                      name="people-outline"
                      size={64}
                      color={Colors.text.secondary}
                    />
                  }
                  title="No friends yet"
                  subtitle="Search for users to add them as friends"
                />
              }
            />
          ) : (
            <FlatList
              key="requests"
              ref={listRef}
              data={pendingRequests}
              renderItem={renderRequest}
              keyExtractor={(item) => item.id}
              contentContainerStyle={styles.listContent}
              refreshControl={refreshControl}
              ListEmptyComponent={
                <EmptyState
                  icon={
                    <Ionicons
                      name="mail-outline"
                      size={64}
                      color={Colors.text.secondary}
                    />
                  }
                  title="No pending requests"
                  subtitle="Friend requests will appear here"
                />
              }
            />
          )}
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.primary,
  },
  header: {
    paddingTop: 12,
    paddingBottom: 20,
  },
  searchContainer: {
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.background.card,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: Colors.text.primary,
  },
  searchResults: {
    flex: 1,
    paddingHorizontal: 16,
  },
  searchSpinner: {
    padding: 20,
  },
  resultsList: {
    flex: 1,
  },
  noResults: {
    textAlign: "center",
    color: Colors.text.muted,
    marginTop: 40,
    fontSize: 16,
  },
  tabs: {
    flexDirection: "row",
    paddingHorizontal: 16,
    gap: 8,
    marginBottom: 16,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: Colors.background.card,
    alignItems: "center",
  },
  activeTab: {
    backgroundColor: Colors.background.elevated,
  },
  tabText: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.text.mutedDark,
  },
  activeTabText: {
    color: Colors.text.primary,
  },
  requestBadge: {
    color: Colors.accent.primary,
  },
  requestActions: {
    flexDirection: "row",
    gap: 8,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
});
