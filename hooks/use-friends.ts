import { fetchRecapPhotos } from "@/lib/photos";
import { PROFILE_FIELDS } from "@/lib/profiles";
import { supabase } from "@/lib/supabase";
import {
  Friend,
  FriendRecap,
  FriendRequest,
  FriendshipStatus,
  Profile,
} from "@/types";
import { useCallback, useEffect, useState } from "react";

const SEARCH_LIMIT = 10;

/** Await a write and log its error. Returns whether it succeeded. */
async function succeeds(
  action: string,
  query: PromiseLike<{ error: unknown }>,
): Promise<boolean> {
  try {
    const { error } = await query;
    if (error) console.error(`Error ${action}:`, error);
    return !error;
  } catch (error) {
    console.error(`Error ${action}:`, error);
    return false;
  }
}

/** Accepted friendships where the user is on the given side. */
async function fetchFriendsAs(
  side: "requester_id" | "addressee_id",
  userId: string,
): Promise<Friend[]> {
  const friendColumn = side === "requester_id" ? "addressee_id" : "requester_id";
  const { data, error } = await supabase
    .from("friendships")
    .select(
      `friend_id:${friendColumn}, friends_since:created_at, profiles:${friendColumn} (${PROFILE_FIELDS})`,
    )
    .eq(side, userId)
    .eq("status", "accepted");
  if (error) throw error;

  return data as unknown as Friend[];
}

async function fetchFriendRecap(
  friend: Friend,
  month: number,
  year: number,
): Promise<FriendRecap | null> {
  const { data: recap } = await supabase
    .from("recaps")
    .select("id")
    .eq("user_id", friend.friend_id)
    .eq("month", month)
    .eq("year", year)
    .single();
  if (!recap) return null;

  const photos = await fetchRecapPhotos(recap.id);
  if (photos.length === 0) return null;
  return { recapId: recap.id, friend, photos, photoCount: photos.length };
}

export function useFriends(userId: string | undefined) {
  const [friends, setFriends] = useState<Friend[]>([]);
  const [pendingRequests, setPendingRequests] = useState<FriendRequest[]>([]);
  const [sentRequests, setSentRequests] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchFriends = useCallback(async (): Promise<Friend[] | undefined> => {
    if (!userId) return;
    try {
      const [asRequester, asAddressee] = await Promise.all([
        fetchFriendsAs("requester_id", userId),
        fetchFriendsAs("addressee_id", userId),
      ]);
      const allFriends = [...asRequester, ...asAddressee];
      setFriends(allFriends);
      return allFriends;
    } catch (error) {
      console.error("Error fetching friends:", error);
    }
  }, [userId]);

  /** Requests other users sent to this user. */
  const fetchPendingRequests = useCallback(async () => {
    if (!userId) return;
    try {
      const { data, error } = await supabase
        .from("friendships")
        .select(
          `id, requester_id, created_at, profiles:requester_id (${PROFILE_FIELDS})`,
        )
        .eq("addressee_id", userId)
        .eq("status", "pending");
      if (error) throw error;
      setPendingRequests(data as unknown as FriendRequest[]);
    } catch (error) {
      console.error("Error fetching pending requests:", error);
    }
  }, [userId]);

  /** Ids of users this user sent a request to. */
  const fetchSentRequests = useCallback(async () => {
    if (!userId) return;
    try {
      const { data, error } = await supabase
        .from("friendships")
        .select("addressee_id")
        .eq("requester_id", userId)
        .eq("status", "pending");
      if (error) throw error;
      setSentRequests(data.map((request) => request.addressee_id));
    } catch (error) {
      console.error("Error fetching sent requests:", error);
    }
  }, [userId]);

  const refresh = useCallback(async (): Promise<Friend[] | undefined> => {
    const [updatedFriends] = await Promise.all([
      fetchFriends(),
      fetchPendingRequests(),
      fetchSentRequests(),
    ]);
    return updatedFriends;
  }, [fetchFriends, fetchPendingRequests, fetchSentRequests]);

  useEffect(() => {
    if (!userId) return;
    setLoading(true);
    refresh().finally(() => setLoading(false));
  }, [userId, refresh]);

  const searchUsers = useCallback(async (query: string): Promise<Profile[]> => {
    if (!query.trim() || !userId) return [];
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select(PROFILE_FIELDS)
        .ilike("username", `%${query}%`)
        .neq("id", userId)
        .limit(SEARCH_LIMIT);
      if (error) throw error;
      return data;
    } catch (error) {
      console.error("Error searching users:", error);
      return [];
    }
  }, [userId]);

  const sendFriendRequest = async (addresseeId: string): Promise<boolean> => {
    if (!userId) return false;
    const success = await succeeds(
      "sending friend request",
      supabase.from("friendships").insert({
        requester_id: userId,
        addressee_id: addresseeId,
        status: "pending",
      }),
    );
    if (success) setSentRequests((prev) => [...prev, addresseeId]);
    return success;
  };

  const updateRequest = (
    friendshipId: string,
    status: "accepted" | "rejected",
  ) =>
    succeeds(
      `marking friend request as ${status}`,
      supabase
        .from("friendships")
        .update({ status, updated_at: new Date().toISOString() })
        .eq("id", friendshipId),
    );

  const acceptFriendRequest = async (
    friendshipId: string,
  ): Promise<boolean> => {
    const success = await updateRequest(friendshipId, "accepted");
    if (success) await Promise.all([fetchFriends(), fetchPendingRequests()]);
    return success;
  };

  const rejectFriendRequest = async (
    friendshipId: string,
  ): Promise<boolean> => {
    const success = await updateRequest(friendshipId, "rejected");
    if (success) await fetchPendingRequests();
    return success;
  };

  const removeFriend = async (friendId: string): Promise<boolean> => {
    if (!userId) return false;
    const success = await succeeds(
      "removing friend",
      supabase
        .from("friendships")
        .delete()
        .or(
          `and(requester_id.eq.${userId},addressee_id.eq.${friendId}),and(requester_id.eq.${friendId},addressee_id.eq.${userId})`,
        ),
    );
    if (success) await fetchFriends();
    return success;
  };

  /** Friends' recaps with photos for a month (1-12), by default the current. */
  const getFriendsRecaps = useCallback(
    async (
      friendsToUse: Friend[] = friends,
      month = new Date().getMonth() + 1,
      year = new Date().getFullYear(),
    ): Promise<FriendRecap[]> => {
      try {
        const recaps = await Promise.all(
          friendsToUse.map((friend) => fetchFriendRecap(friend, month, year)),
        );
        return recaps.filter((recap): recap is FriendRecap => recap !== null);
      } catch (error) {
        console.error("Error fetching friends' recaps:", error);
        return [];
      }
    },
    [friends],
  );

  const getFriendshipStatus = (targetUserId: string): FriendshipStatus => {
    if (friends.some((f) => f.friend_id === targetUserId)) return "friend";
    if (sentRequests.includes(targetUserId)) return "pending_sent";
    if (pendingRequests.some((r) => r.requester_id === targetUserId)) {
      return "pending_received";
    }
    return "none";
  };

  return {
    friends,
    pendingRequests,
    sentRequests,
    loading,
    searchUsers,
    sendFriendRequest,
    acceptFriendRequest,
    rejectFriendRequest,
    removeFriend,
    getFriendsRecaps,
    getFriendshipStatus,
    refresh,
  };
}
