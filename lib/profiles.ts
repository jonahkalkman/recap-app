import { supabase } from "@/lib/supabase";
import { Friend, Profile } from "@/types";
import { User } from "@supabase/supabase-js";
import { decode } from "base64-arraybuffer";

const AVATARS_BUCKET = "avatars";
const ONE_YEAR = 60 * 60 * 24 * 365;
const NO_ROWS_ERROR = "PGRST116";

export const PROFILE_FIELDS = "id, username, display_name, avatar_url";

async function createDefaultProfile(user: User): Promise<Profile> {
  const emailName = (user.email ?? "").split("@")[0];
  const profile = {
    id: user.id,
    username: `${emailName
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "")}_${user.id.substring(0, 4)}`,
    display_name: emailName,
  };

  const { data, error } = await supabase
    .from("profiles")
    .insert(profile)
    .select(PROFILE_FIELDS)
    .single();

  if (error) {
    console.error("Error creating profile:", error);
    // Still show a profile based on the session data
    return { ...profile, avatar_url: null };
  }
  return data;
}

/** Fetch the user's own profile, creating it when it does not exist yet. */
export async function fetchOrCreateProfile(
  user: User,
): Promise<Profile | null> {
  const { data, error } = await supabase
    .from("profiles")
    .select(PROFILE_FIELDS)
    .eq("id", user.id)
    .single();

  if (error?.code === NO_ROWS_ERROR) return createDefaultProfile(user);
  if (error) {
    console.error("Error fetching profile:", error);
    return null;
  }
  return data;
}

export async function fetchAvatarUrl(userId: string): Promise<string | null> {
  const { data } = await supabase
    .from("profiles")
    .select("avatar_url")
    .eq("id", userId)
    .single();
  return data?.avatar_url ?? null;
}

export async function fetchFriendsOfFriend(
  friendId: string,
): Promise<Friend[]> {
  const { data, error } = await supabase.rpc("get_friends_of_friend", {
    target_user_id: friendId,
  });

  if (error) {
    console.error("Error fetching friend's friends:", error);
    return [];
  }

  return ((data ?? []) as (Profile & Omit<Friend, "profiles">)[]).map(
    ({ friend_id, friends_since, ...profile }) => ({
      friend_id,
      friends_since,
      profiles: profile,
    }),
  );
}

/** Best effort: a leftover file is harmless, so failures are only logged. */
async function removeAvatarFile(avatarUrl: string): Promise<void> {
  // Public and signed URLs both contain ".../avatars/{user_id}/{file}.jpg"
  const path = avatarUrl.split(`${AVATARS_BUCKET}/`)[1]?.split("?")[0];
  if (!path) return;
  try {
    await supabase.storage.from(AVATARS_BUCKET).remove([path]);
  } catch (error) {
    console.log("Could not delete old avatar:", error);
  }
}

/** A signed URL works for private buckets; fall back to the public URL. */
async function getAvatarUrl(path: string): Promise<string> {
  const bucket = supabase.storage.from(AVATARS_BUCKET);
  try {
    const { data } = await bucket.createSignedUrl(path, ONE_YEAR);
    if (data?.signedUrl) return data.signedUrl;
  } catch {
    console.log("Using public URL for avatar");
  }
  return bucket.getPublicUrl(path).data.publicUrl;
}

/** Replace the user's avatar and return its new URL. Throws on failure. */
export async function replaceAvatar(
  userId: string,
  base64: string,
  currentUrl: string | null | undefined,
): Promise<string> {
  const path = `${userId}/${Date.now()}.jpg`;
  const { error: uploadError } = await supabase.storage
    .from(AVATARS_BUCKET)
    .upload(path, decode(base64), { contentType: "image/jpeg", upsert: true });

  if (uploadError) {
    console.error("Upload error:", uploadError);
    throw new Error(
      uploadError.message || "Failed to upload avatar. Please try again.",
    );
  }

  const avatarUrl = await getAvatarUrl(path);
  const { error: updateError } = await supabase
    .from("profiles")
    .update({ avatar_url: avatarUrl })
    .eq("id", userId);

  if (updateError) {
    console.error("Error updating profile:", updateError);
    throw new Error("Failed to update profile");
  }

  // Only now is the old file no longer in use
  if (currentUrl) await removeAvatarFile(currentUrl);
  return avatarUrl;
}
