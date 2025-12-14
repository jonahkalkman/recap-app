import { supabase } from "@/lib/supabase";
import { useCallback, useEffect, useState } from "react";

export interface Profile {
  id: string;
  username: string;
  display_name: string | null;
  avatar_url: string | null;
}

export interface FriendRequest {
  id: string;
  requester_id: string;
  created_at: string;
  profiles: Profile;
}

export interface Friend {
  friend_id: string;
  friends_since: string;
  profiles: Profile;
}

export interface FriendRecap {
  friend: Friend;
  photos: {
    name: string;
    url: string;
    created_at?: string;
  }[];
  photoCount: number;
}

export function useFriends(userId: string | undefined) {
  // #region agent log
  fetch("http://127.0.0.1:7242/ingest/e3cc1c57-319b-41d9-bd9e-95cec54498a7", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      location: "use-friends.ts:33",
      message: "useFriends hook called",
      data: { userId: userId || "none" },
      timestamp: Date.now(),
      sessionId: "debug-session",
      runId: "run1",
      hypothesisId: "E",
    }),
  }).catch(() => {});
  // #endregion
  const [friends, setFriends] = useState<Friend[]>([]);
  const [pendingRequests, setPendingRequests] = useState<FriendRequest[]>([]);
  const [sentRequests, setSentRequests] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch all accepted friends
  const fetchFriends = useCallback(async () => {
    if (!userId) return;

    try {
      // Get friendships where user is requester
      const { data: asRequester, error: error1 } = await supabase
        .from("friendships")
        .select(
          `
          addressee_id,
          created_at,
          profiles:addressee_id (id, username, display_name, avatar_url)
        `
        )
        .eq("requester_id", userId)
        .eq("status", "accepted");

      // Get friendships where user is addressee
      const { data: asAddressee, error: error2 } = await supabase
        .from("friendships")
        .select(
          `
          requester_id,
          created_at,
          profiles:requester_id (id, username, display_name, avatar_url)
        `
        )
        .eq("addressee_id", userId)
        .eq("status", "accepted");

      if (error1 || error2) {
        console.error("Error fetching friends:", error1 || error2);
        return;
      }

      const allFriends: Friend[] = [
        ...(asRequester || []).map((f: any) => ({
          friend_id: f.addressee_id,
          friends_since: f.created_at,
          profiles: f.profiles,
        })),
        ...(asAddressee || []).map((f: any) => ({
          friend_id: f.requester_id,
          friends_since: f.created_at,
          profiles: f.profiles,
        })),
      ];

      // #region agent log
      fetch(
        "http://127.0.0.1:7242/ingest/e3cc1c57-319b-41d9-bd9e-95cec54498a7",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            location: "use-friends.ts:89",
            message: "setFriends called",
            data: { friendsCount: allFriends.length },
            timestamp: Date.now(),
            sessionId: "debug-session",
            runId: "run1",
            hypothesisId: "D",
          }),
        }
      ).catch(() => {});
      // #endregion
      setFriends(allFriends);
    } catch (err) {
      console.error("Error:", err);
      setError("Failed to fetch friends");
    }
  }, [userId]);

  // Fetch pending friend requests received
  const fetchPendingRequests = useCallback(async () => {
    if (!userId) return;

    try {
      const { data, error } = await supabase
        .from("friendships")
        .select(
          `
          id,
          requester_id,
          created_at,
          profiles:requester_id (id, username, display_name, avatar_url)
        `
        )
        .eq("addressee_id", userId)
        .eq("status", "pending");

      if (error) {
        console.error("Error fetching pending requests:", error);
        return;
      }

      setPendingRequests(data as unknown as FriendRequest[]);
    } catch (err) {
      console.error("Error:", err);
    }
  }, [userId]);

  // Fetch sent requests (to show pending status on search)
  const fetchSentRequests = useCallback(async () => {
    if (!userId) return;

    try {
      const { data, error } = await supabase
        .from("friendships")
        .select("addressee_id")
        .eq("requester_id", userId)
        .eq("status", "pending");

      if (error) {
        console.error("Error fetching sent requests:", error);
        return;
      }

      setSentRequests(data?.map((r) => r.addressee_id) || []);
    } catch (err) {
      console.error("Error:", err);
    }
  }, [userId]);

  // Search users by username
  const searchUsers = async (query: string): Promise<Profile[]> => {
    if (!query.trim() || !userId) return [];

    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("id, username, display_name, avatar_url")
        .ilike("username", `%${query}%`)
        .neq("id", userId)
        .limit(10);

      if (error) {
        console.error("Error searching users:", error);
        return [];
      }

      return data || [];
    } catch (err) {
      console.error("Error:", err);
      return [];
    }
  };

  // Send friend request
  const sendFriendRequest = async (addresseeId: string): Promise<boolean> => {
    if (!userId) return false;

    try {
      const { error } = await supabase.from("friendships").insert({
        requester_id: userId,
        addressee_id: addresseeId,
        status: "pending",
      });

      if (error) {
        console.error("Error sending friend request:", error);
        return false;
      }

      setSentRequests((prev) => [...prev, addresseeId]);
      return true;
    } catch (err) {
      console.error("Error:", err);
      return false;
    }
  };

  // Accept friend request
  const acceptFriendRequest = async (
    friendshipId: string
  ): Promise<boolean> => {
    try {
      const { error } = await supabase
        .from("friendships")
        .update({ status: "accepted", updated_at: new Date().toISOString() })
        .eq("id", friendshipId);

      if (error) {
        console.error("Error accepting friend request:", error);
        return false;
      }

      // Refresh lists
      await Promise.all([fetchFriends(), fetchPendingRequests()]);
      return true;
    } catch (err) {
      console.error("Error:", err);
      return false;
    }
  };

  // Reject friend request
  const rejectFriendRequest = async (
    friendshipId: string
  ): Promise<boolean> => {
    try {
      const { error } = await supabase
        .from("friendships")
        .update({ status: "rejected", updated_at: new Date().toISOString() })
        .eq("id", friendshipId);

      if (error) {
        console.error("Error rejecting friend request:", error);
        return false;
      }

      await fetchPendingRequests();
      return true;
    } catch (err) {
      console.error("Error:", err);
      return false;
    }
  };

  // Remove friend
  const removeFriend = async (friendId: string): Promise<boolean> => {
    if (!userId) return false;

    try {
      const { error } = await supabase
        .from("friendships")
        .delete()
        .or(
          `and(requester_id.eq.${userId},addressee_id.eq.${friendId}),and(requester_id.eq.${friendId},addressee_id.eq.${userId})`
        );

      if (error) {
        console.error("Error removing friend:", error);
        return false;
      }

      await fetchFriends();
      return true;
    } catch (err) {
      console.error("Error:", err);
      return false;
    }
  };

  // Get friends' recaps (photos) for current month
  const getFriendsRecaps = useCallback(async (): Promise<FriendRecap[]> => {
    if (!friends.length) return [];

    try {
      // Get current month and year
      const now = new Date();
      const month = now.getMonth() + 1; // 1-12
      const year = now.getFullYear();

      const recaps = await Promise.all(
        friends.map(async (friend) => {
          // Find recap for current month
          const { data: recap, error: recapError } = await supabase
            .from("recaps")
            .select("id")
            .eq("user_id", friend.friend_id)
            .eq("month", month)
            .eq("year", year)
            .single();

          if (recapError || !recap) {
            return {
              friend,
              photos: [],
              photoCount: 0,
            };
          }

          // Get all photos for this recap from database
          const { data: photosData, error: photosError } = await supabase
            .from("photos")
            .select("storage_path, created_at")
            .eq("recap_id", recap.id)
            .order("created_at", { ascending: false });

          if (photosError || !photosData || photosData.length === 0) {
            return {
              friend,
              photos: [],
              photoCount: 0,
            };
          }

          // Get signed URLs for each photo
          const photoPromises = photosData.map(
            async (
              photo
            ): Promise<{
              name: string;
              url: string;
              created_at?: string;
            } | null> => {
              const { data: signedUrlData, error: urlError } =
                await supabase.storage
                  .from("photos")
                  .createSignedUrl(photo.storage_path, 60 * 60 * 24 * 7); // 7 days

              if (urlError) {
                console.error("Error creating signed URL:", urlError);
                return null;
              }

              const fileName = photo.storage_path.split("/").pop() || "";

              return {
                name: fileName,
                url: signedUrlData.signedUrl,
                created_at: photo.created_at || undefined,
              };
            }
          );

          const photos = (await Promise.all(photoPromises)).filter(
            (p): p is { name: string; url: string; created_at?: string } =>
              p !== null
          );

          return {
            friend,
            photos,
            photoCount: photos.length,
          };
        })
      );

      return recaps.filter((r) => r.photoCount > 0) as FriendRecap[];
    } catch (err) {
      console.error("Error:", err);
      return [];
    }
  }, [friends]);

  // Check if user is already a friend or has pending request
  const getFriendshipStatus = (
    targetUserId: string
  ): "friend" | "pending_sent" | "pending_received" | "none" => {
    if (friends.some((f) => f.friend_id === targetUserId)) {
      return "friend";
    }
    if (sentRequests.includes(targetUserId)) {
      return "pending_sent";
    }
    if (pendingRequests.some((r) => r.requester_id === targetUserId)) {
      return "pending_received";
    }
    return "none";
  };

  // Initial fetch
  useEffect(() => {
    // #region agent log
    fetch("http://127.0.0.1:7242/ingest/e3cc1c57-319b-41d9-bd9e-95cec54498a7", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        location: "use-friends.ts:333",
        message: "Initial fetch useEffect triggered",
        data: { hasUserId: !!userId, friendsCount: friends.length },
        timestamp: Date.now(),
        sessionId: "debug-session",
        runId: "run1",
        hypothesisId: "C",
      }),
    }).catch(() => {});
    // #endregion
    const fetchAll = async () => {
      setLoading(true);
      await Promise.all([
        fetchFriends(),
        fetchPendingRequests(),
        fetchSentRequests(),
      ]);
      setLoading(false);
    };

    if (userId) {
      fetchAll();
    }
  }, [userId, fetchFriends, fetchPendingRequests, fetchSentRequests]);

  return {
    friends,
    pendingRequests,
    sentRequests,
    loading,
    error,
    searchUsers,
    sendFriendRequest,
    acceptFriendRequest,
    rejectFriendRequest,
    removeFriend,
    getFriendsRecaps,
    getFriendshipStatus,
    refresh: async () => {
      await Promise.all([
        fetchFriends(),
        fetchPendingRequests(),
        fetchSentRequests(),
      ]);
    },
  };
}
