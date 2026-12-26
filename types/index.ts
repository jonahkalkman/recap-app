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

export type FriendshipStatus =
  | "friend"
  | "pending_sent"
  | "pending_received"
  | "none";

export interface Photo {
  id: string;
  url: string;
  created_at: string | null;
}

export interface FriendRecap {
  recapId: string;
  friend: Friend;
  photos: Photo[];
  photoCount: number;
}

/** A recap that is still open for new photos. */
export interface ActiveRecap {
  id: string;
  title: string | null;
  closes_at: string;
  photo_count: number;
}

/** A closed recap. Older monthly recaps have no title or closing date. */
export interface PastRecap {
  id: string;
  title: string | null;
  closes_at: string | null;
  month: number | null;
  year: number | null;
  photo_count: number;
  thumbnails: string[];
}

export interface MonthlyRecap {
  id: string;
  month: number;
  year: number;
  photoCount: number;
}
