import FriendshipAction from "@/components/friends/FriendshipAction";
import UserRow from "@/components/friends/UserRow";
import Appear from "@/components/ui/appear";
import EmptyState from "@/components/ui/empty-state";
import IconButton from "@/components/ui/icon-button";
import LoadingView from "@/components/ui/loading-view";
import Screen from "@/components/ui/screen";
import ScreenTitle from "@/components/ui/screen-title";
import SegmentedControl from "@/components/ui/segmented-control";
import { Colors } from "@/constants/colors";
import { CARD_RADIUS, SCREEN_PADDING } from "@/constants/layout";
import { LIST_LAYOUT } from "@/constants/motion";
import { TextStyles } from "@/constants/typography";
import { useFriends } from "@/hooks/use-friends";
import { useRefresh } from "@/hooks/use-refresh";
import { useSession } from "@/hooks/use-session";
import { getDisplayName } from "@/lib/format";
import { Friend, FriendRequest, Profile } from "@/types";
import { useScrollToTop } from "@react-navigation/native";
import { router, useLocalSearchParams } from "expo-router";
import {
  CaretRight,
  Check,
  EnvelopeSimple,
  MagnifyingGlass,
  Users,
  X,
  XCircle,
} from "phosphor-react-native";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  ListRenderItemInfo,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";

const MIN_SEARCH_LENGTH = 2;

const TABS = ["friends", "requests"] as const;

export default function FriendsScreen() {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Profile[]>([]);
  const [searching, setSearching] = useState(false);
  const [activeTab, setActiveTab] = useState<(typeof TABS)[number]>("friends");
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

  const handleSearch = useCallback(
    async (query: string) => {
      setSearchQuery(query);

      if (query.trim().length < MIN_SEARCH_LENGTH) {
        setSearchResults([]);
        return;
      }

      setSearching(true);
      setSearchResults(await searchUsers(query));
      setSearching(false);
    },
    [searchUsers],
  );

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

  const renderSearchResult = ({ item, index }: ListRenderItemInfo<Profile>) => (
    <Appear index={index}>
      <UserRow profile={item}>
        <FriendshipAction
          status={getFriendshipStatus(item.id)}
          onAdd={() => sendFriendRequest(item.id)}
        />
      </UserRow>
    </Appear>
  );

  const renderRequest = ({
    item,
    index,
  }: ListRenderItemInfo<FriendRequest>) => (
    <Appear index={index}>
      <UserRow profile={item.profiles}>
        <View style={styles.requestActions}>
          <IconButton
            icon={Check}
            label="Accept request"
            variant="accept"
            onPress={() => acceptFriendRequest(item.id)}
          />
          <IconButton
            icon={X}
            label="Decline request"
            onPress={() => rejectFriendRequest(item.id)}
          />
        </View>
      </UserRow>
    </Appear>
  );

  const renderFriend = ({ item, index }: ListRenderItemInfo<Friend>) => (
    <Appear index={index}>
      <UserRow
        profile={item.profiles}
        onPress={() => openFriend(item)}
        onLongPress={() => confirmRemoveFriend(item)}
      >
        <CaretRight size={18} color={Colors.text.muted} weight="bold" />
      </UserRow>
    </Appear>
  );

  if (loading) {
    return (
      <Screen>
        <LoadingView />
      </Screen>
    );
  }

  const refreshControl = (
    <RefreshControl
      refreshing={refreshing}
      onRefresh={onRefresh}
      tintColor={Colors.text.muted}
    />
  );

  return (
    <Screen>
      <ScreenTitle>Friends</ScreenTitle>

      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <MagnifyingGlass size={20} color={Colors.text.muted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by username..."
            placeholderTextColor={Colors.text.muted}
            selectionColor={Colors.text.primary}
            value={searchQuery}
            onChangeText={handleSearch}
            autoCapitalize="none"
            autoCorrect={false}
          />
          {searchQuery.length > 0 && (
            <Animated.View
              entering={FadeIn.duration(150)}
              exiting={FadeOut.duration(150)}
            >
              <TouchableOpacity
                onPress={() => handleSearch("")}
                hitSlop={12}
                accessibilityLabel="Clear search"
              >
                <XCircle size={20} color={Colors.text.muted} weight="fill" />
              </TouchableOpacity>
            </Animated.View>
          )}
        </View>
      </View>

      {searchQuery.length >= MIN_SEARCH_LENGTH ? (
        <View style={styles.searchResults}>
          {searching ? (
            <ActivityIndicator
              size="small"
              color={Colors.text.muted}
              style={styles.searchSpinner}
            />
          ) : searchResults.length > 0 ? (
            <Animated.FlatList
              data={searchResults}
              renderItem={renderSearchResult}
              keyExtractor={(item) => item.id}
              style={styles.resultsList}
            />
          ) : (
            <Appear>
              <Text style={styles.noResults}>No users found</Text>
            </Appear>
          )}
        </View>
      ) : (
        <>
          <SegmentedControl
            options={[
              `Friends (${friends.length})`,
              pendingRequests.length > 0
                ? `Requests (${pendingRequests.length})`
                : "Requests",
            ]}
            selectedIndex={TABS.indexOf(activeTab)}
            onSelect={(index) => setActiveTab(TABS[index])}
            style={styles.tabs}
          />

          {activeTab === "friends" ? (
            <Animated.FlatList
              key="friends"
              ref={listRef}
              data={friends}
              renderItem={renderFriend}
              keyExtractor={(item) => item.friend_id}
              contentContainerStyle={styles.listContent}
              itemLayoutAnimation={LIST_LAYOUT}
              refreshControl={refreshControl}
              ListEmptyComponent={
                <EmptyState
                  icon={Users}
                  title="No friends yet"
                  subtitle="Search for users to add them as friends"
                />
              }
            />
          ) : (
            <Animated.FlatList
              key="requests"
              ref={listRef}
              data={pendingRequests}
              renderItem={renderRequest}
              keyExtractor={(item) => item.id}
              contentContainerStyle={styles.listContent}
              itemLayoutAnimation={LIST_LAYOUT}
              refreshControl={refreshControl}
              ListEmptyComponent={
                <EmptyState
                  icon={EnvelopeSimple}
                  title="No pending requests"
                  subtitle="Friend requests will appear here"
                />
              }
            />
          )}
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  searchContainer: {
    paddingHorizontal: SCREEN_PADDING,
    paddingBottom: 12,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.background.card,
    borderRadius: CARD_RADIUS,
    borderWidth: 1,
    borderColor: Colors.border.subtle,
    paddingHorizontal: 18,
    height: 52,
    gap: 12,
  },
  searchInput: {
    flex: 1,
    height: "100%",
    fontSize: 16,
    color: Colors.text.primary,
  },
  searchResults: {
    flex: 1,
    paddingHorizontal: SCREEN_PADDING,
  },
  searchSpinner: {
    padding: 20,
  },
  resultsList: {
    flex: 1,
  },
  noResults: {
    ...TextStyles.body,
    textAlign: "center",
    marginTop: 40,
  },
  tabs: {
    marginHorizontal: SCREEN_PADDING,
    marginBottom: 16,
  },
  requestActions: {
    flexDirection: "row",
    gap: 8,
  },
  listContent: {
    paddingHorizontal: SCREEN_PADDING,
    paddingBottom: 24,
  },
});
