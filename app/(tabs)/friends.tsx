import { Colors } from "@/constants/colors";
import { Profile, useFriends } from "@/hooks/use-friends";
import { supabase } from "@/lib/supabase";
import { Ionicons } from "@expo/vector-icons";
import { Session } from "@supabase/supabase-js";
import { Image } from "expo-image";
import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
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
import { useScrollToTop } from "@react-navigation/native";

export default function FriendsScreen() {
  const [session, setSession] = useState<Session | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Profile[]>([]);
  const [searching, setSearching] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<"friends" | "requests">("friends");
  const listRef = useRef<FlatList>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
    });
  }, []);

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
  } = useFriends(session?.user?.id);

  useScrollToTop(listRef);

  const handleSearch = async (query: string) => {
    setSearchQuery(query);

    if (query.trim().length < 2) {
      setSearchResults([]);
      return;
    }

    setSearching(true);
    const results = await searchUsers(query);
    setSearchResults(results);
    setSearching(false);
  };

  const handleSendRequest = async (userId: string) => {
    const success = await sendFriendRequest(userId);
    if (success) {
      // Update search results to reflect new status
      setSearchResults((prev) => [...prev]);
    }
  };

  const handleAcceptRequest = async (friendshipId: string) => {
    await acceptFriendRequest(friendshipId);
  };

  const handleRejectRequest = async (friendshipId: string) => {
    await rejectFriendRequest(friendshipId);
  };

  const handleRemoveFriend = async (friendId: string, name: string) => {
    Alert.alert(
      "Remove Friend",
      `Are you sure you want to remove ${name} from your friends?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: () => removeFriend(friendId),
        },
      ]
    );
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  };

  const renderSearchResult = ({ item }: { item: Profile }) => {
    const status = getFriendshipStatus(item.id);

    return (
      <View style={styles.userCard}>
        {item.avatar_url ? (
          <Image
            source={{ uri: item.avatar_url }}
            style={styles.avatarImage}
            contentFit="cover"
          />
        ) : (
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {(item.display_name || item.username).charAt(0).toUpperCase()}
            </Text>
          </View>
        )}
        <View style={styles.userInfo}>
          <Text style={styles.userName}>
            {item.display_name || item.username}
          </Text>
          <Text style={styles.userUsername}>@{item.username}</Text>
        </View>
        {status === "none" && (
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => handleSendRequest(item.id)}
          >
            <Ionicons name="person-add" size={18} color={Colors.text.primary} />
          </TouchableOpacity>
        )}
        {status === "pending_sent" && (
          <View style={styles.pendingBadge}>
            <Text style={styles.pendingText}>Pending</Text>
          </View>
        )}
        {status === "friend" && (
          <View style={styles.friendBadge}>
            <Ionicons
              name="checkmark-circle"
              size={20}
              color={Colors.accent.primary}
            />
          </View>
        )}
      </View>
    );
  };

  const renderFriendRequest = ({
    item,
  }: {
    item: {
      id: string;
      requester_id: string;
      created_at: string;
      profiles: Profile;
    };
  }) => (
    <View style={styles.requestCard}>
      {item.profiles.avatar_url ? (
        <Image
          source={{ uri: item.profiles.avatar_url }}
          style={styles.avatarImage}
          contentFit="cover"
        />
      ) : (
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {(item.profiles.display_name || item.profiles.username)
              .charAt(0)
              .toUpperCase()}
          </Text>
        </View>
      )}
      <View style={styles.userInfo}>
        <Text style={styles.userName}>
          {item.profiles.display_name || item.profiles.username}
        </Text>
        <Text style={styles.userUsername}>@{item.profiles.username}</Text>
      </View>
      <View style={styles.requestActions}>
        <TouchableOpacity
          style={styles.acceptButton}
          onPress={() => handleAcceptRequest(item.id)}
        >
          <Ionicons name="checkmark" size={20} color={Colors.text.primary} />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.rejectButton}
          onPress={() => handleRejectRequest(item.id)}
        >
          <Ionicons name="close" size={20} color={Colors.text.primary} />
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderFriend = ({
    item,
  }: {
    item: { friend_id: string; friends_since: string; profiles: Profile };
  }) => {
    const friendName = item.profiles.display_name || item.profiles.username;
    return (
      <TouchableOpacity
        style={styles.friendCard}
        activeOpacity={0.7}
        onPress={() => {
          router.push(
            `/friend-details?friendId=${encodeURIComponent(
              item.friend_id
            )}&friendName=${encodeURIComponent(
              friendName
            )}&friendUsername=${encodeURIComponent(item.profiles.username)}`
          );
        }}
        onLongPress={() => handleRemoveFriend(item.friend_id, friendName)}
      >
        {item.profiles.avatar_url ? (
          <Image
            source={{ uri: item.profiles.avatar_url }}
            style={styles.avatarImage}
            contentFit="cover"
          />
        ) : (
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {friendName.charAt(0).toUpperCase()}
            </Text>
          </View>
        )}
        <View style={styles.userInfo}>
          <Text style={styles.userName}>{friendName}</Text>
          <Text style={styles.userUsername}>@{item.profiles.username}</Text>
        </View>
        <Ionicons
          name="chevron-forward"
          size={20}
          color={Colors.text.secondary}
        />
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.accent.primary} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Friends</Text>
      </View>

      {/* Search Bar */}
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

      {/* Search Results */}
      {searchQuery.length >= 2 && (
        <View style={styles.searchResults}>
          {searching ? (
            <ActivityIndicator
              size="small"
              color={Colors.accent.primary}
              style={{ padding: 20 }}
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
      )}

      {/* Tabs */}
      {searchQuery.length < 2 && (
        <>
          <View style={styles.tabs}>
            <TouchableOpacity
              style={[styles.tab, activeTab === "friends" && styles.activeTab]}
              onPress={() => setActiveTab("friends")}
            >
              <Text
                style={[
                  styles.tabText,
                  activeTab === "friends" && styles.activeTabText,
                ]}
              >
                Friends ({friends.length})
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tab, activeTab === "requests" && styles.activeTab]}
              onPress={() => setActiveTab("requests")}
            >
              <Text
                style={[
                  styles.tabText,
                  activeTab === "requests" && styles.activeTabText,
                ]}
              >
                Requests
                {pendingRequests.length > 0 && (
                  <Text style={styles.requestBadge}>
                    {" "}
                    ({pendingRequests.length})
                  </Text>
                )}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Content */}
          {activeTab === "friends" ? (
            <FlatList
              ref={listRef}
              data={friends}
              renderItem={renderFriend}
              keyExtractor={(item) => item.friend_id}
              contentContainerStyle={styles.listContent}
              refreshControl={
                <RefreshControl
                  refreshing={refreshing}
                  onRefresh={onRefresh}
                  tintColor={Colors.accent.primary}
                />
              }
              ListEmptyComponent={
                <View style={styles.emptyContainer}>
                  <Ionicons
                    name="people-outline"
                    size={64}
                    color={Colors.text.secondary}
                  />
                  <Text style={styles.emptyTitle}>No friends yet</Text>
                  <Text style={styles.emptySubtitle}>
                    Search for users to add them as friends
                  </Text>
                </View>
              }
            />
          ) : (
            <FlatList
              ref={listRef}
              data={pendingRequests}
              renderItem={renderFriendRequest}
              keyExtractor={(item) => item.id}
              contentContainerStyle={styles.listContent}
              refreshControl={
                <RefreshControl
                  refreshing={refreshing}
                  onRefresh={onRefresh}
                  tintColor={Colors.accent.primary}
                />
              }
              ListEmptyComponent={
                <View style={styles.emptyContainer}>
                  <Ionicons
                    name="mail-outline"
                    size={64}
                    color={Colors.text.secondary}
                  />
                  <Text style={styles.emptyTitle}>No pending requests</Text>
                  <Text style={styles.emptySubtitle}>
                    Friend requests will appear here
                  </Text>
                </View>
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
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: "800",
    color: Colors.text.primary,
    fontFamily: "InstrumentSerif_400Regular_Italic",
    marginBottom: 8,
  },
  headerSpacer: {
    width: 40,
  },
  searchContainer: {
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.background.surface,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: Colors.text.dark,
  },
  searchResults: {
    flex: 1,
    paddingHorizontal: 16,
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
    backgroundColor: Colors.background.primary,
    alignItems: "center",
  },
  activeTab: {
    backgroundColor: Colors.background.white,
  },
  tabText: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.text.mutedDark,
  },
  activeTabText: {
    color: Colors.background.primary,
  },
  requestBadge: {
    color: Colors.accent.primary,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 100,
  },
  userCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.background.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: Colors.shadow.default,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  requestCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.background.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: Colors.shadow.default,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  friendCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.background.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: Colors.shadow.default,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.accent.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarImage: {
    width: 48,
    height: 48,
    borderRadius: 24,
  },
  avatarText: {
    fontSize: 20,
    fontWeight: "700",
    color: Colors.text.primary,
  },
  userInfo: {
    flex: 1,
    marginLeft: 12,
  },
  userName: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.text.dark,
  },
  userUsername: {
    fontSize: 14,
    color: Colors.text.muted,
    marginTop: 2,
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.accent.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  pendingBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: Colors.background.surface,
  },
  pendingText: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.text.muted,
  },
  friendBadge: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  requestActions: {
    flexDirection: "row",
    gap: 8,
  },
  acceptButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.accent.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  rejectButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.semantic.danger,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyContainer: {
    alignItems: "center",
    paddingVertical: 60,
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: Colors.text.primary,
    marginTop: 16,
  },
  emptySubtitle: {
    fontSize: 14,
    color: Colors.text.mutedDark,
    textAlign: "center",
    marginTop: 8,
    lineHeight: 20,
  },
});
