import { fetchOrCreateProfile, replaceAvatar } from "@/lib/profiles";
import { supabase } from "@/lib/supabase";
import { Profile } from "@/types";
import { User } from "@supabase/supabase-js";
import * as ImagePicker from "expo-image-picker";
import { useEffect, useState } from "react";
import { Alert } from "react-native";

const USERNAME_PATTERN = /^[a-zA-Z0-9_]+$/;
const UNIQUE_VIOLATION = "23505";

/** Ask for a square image from the library. Null when denied or canceled. */
async function pickAvatar(): Promise<string | null> {
  const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (status !== "granted") {
    Alert.alert(
      "Permission Required",
      "We need access to your photo library to upload an avatar.",
    );
    return null;
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ["images"],
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.8,
    base64: true,
  });
  return result.assets?.[0]?.base64 ?? null;
}

/** The signed-in user's profile. Update functions return whether they saved. */
export function useProfile(user: User | undefined) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  useEffect(() => {
    if (!user) return;
    fetchOrCreateProfile(user)
      .then(setProfile)
      .catch((error) => console.error("Error fetching profile:", error))
      .finally(() => setLoading(false));
  }, [user]);

  const patchProfile = (changes: Partial<Profile>) =>
    setProfile((prev) => (prev ? { ...prev, ...changes } : null));

  const updateDisplayName = async (value: string): Promise<boolean> => {
    const display_name = value.trim();
    if (!user || !display_name) return false;

    const { error } = await supabase
      .from("profiles")
      .upsert({
        id: user.id,
        display_name,
        username: profile?.username || user.email?.split("@")[0] || "user",
      })
      .eq("id", user.id);

    if (error) {
      console.error("Error updating profile:", error);
      Alert.alert("Error", "Failed to update profile");
      return false;
    }

    patchProfile({ display_name });
    return true;
  };

  const updateUsername = async (value: string): Promise<boolean> => {
    const username = value.trim().toLowerCase();
    if (!user || !username) return false;

    if (!USERNAME_PATTERN.test(username)) {
      Alert.alert(
        "Invalid Username",
        "Username can only contain letters, numbers, and underscores.",
      );
      return false;
    }

    const { error } = await supabase
      .from("profiles")
      .update({ username })
      .eq("id", user.id);

    if (error?.code === UNIQUE_VIOLATION) {
      Alert.alert("Error", "This username is already taken.");
      return false;
    }
    if (error) {
      console.error("Error updating username:", error);
      Alert.alert("Error", "Failed to update username");
      return false;
    }

    patchProfile({ username });
    Alert.alert("Success", "Username updated successfully!");
    return true;
  };

  const changeAvatar = async () => {
    if (!user) return;
    try {
      const base64 = await pickAvatar();
      if (!base64) return;

      setUploadingAvatar(true);
      const avatar_url = await replaceAvatar(
        user.id,
        base64,
        profile?.avatar_url,
      );
      patchProfile({ avatar_url });
      Alert.alert("Success", "Avatar updated successfully!");
    } catch (error) {
      console.error("Error updating avatar:", error);
      Alert.alert(
        "Error",
        error instanceof Error ? error.message : "Failed to upload avatar",
      );
    } finally {
      setUploadingAvatar(false);
    }
  };

  return {
    profile,
    loading,
    uploadingAvatar,
    updateDisplayName,
    updateUsername,
    changeAvatar,
  };
}
