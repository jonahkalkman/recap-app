import { Colors } from "@/constants/colors";
import { supabase } from "@/lib/supabase";
import { Ionicons } from "@expo/vector-icons";
import { Session } from "@supabase/supabase-js";
import { decode } from "base64-arraybuffer";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  FlatList,
  NativeScrollEvent,
  NativeSyntheticEvent,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

interface Profile {
  id: string;
  username: string;
  display_name: string | null;
  avatar_url: string | null;
}

interface PhotoItem {
  name: string;
  url: string;
  created_at?: string;
}

interface RecapMonth {
  id: string;
  month: number;
  year: number;
  photoCount: number;
}

export default function ProfileScreen() {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [editingUsername, setEditingUsername] = useState(false);
  const [displayName, setDisplayName] = useState("");
  const [username, setUsername] = useState("");
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  // Recaps state
  const [recaps, setRecaps] = useState<RecapMonth[]>([]);
  const [selectedRecap, setSelectedRecap] = useState<RecapMonth | null>(null);
  const [photos, setPhotos] = useState<PhotoItem[]>([]);
  const [loadingRecaps, setLoadingRecaps] = useState(false);
  const [loadingPhotos, setLoadingPhotos] = useState(false);
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
    });
  }, []);

  useEffect(() => {
    if (session?.user?.id) {
      fetchProfile();
      fetchRecaps();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session]);

  const fetchProfile = async () => {
    if (!session?.user?.id) return;

    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("id, username, display_name, avatar_url")
        .eq("id", session.user.id)
        .single();

      if (error && error.code === "PGRST116") {
        // No profile exists, create one
        const email = session.user.email || "";
        const defaultUsername =
          email
            .split("@")[0]
            .toLowerCase()
            .replace(/[^a-z0-9]/g, "") +
          "_" +
          session.user.id.substring(0, 4);

        const { data: newProfile, error: createError } = await supabase
          .from("profiles")
          .insert({
            id: session.user.id,
            username: defaultUsername,
            display_name: email.split("@")[0],
          })
          .select()
          .single();

        if (createError) {
          console.error("Error creating profile:", createError);
          // Still show a fallback profile based on session data
          setProfile({
            id: session.user.id,
            username: defaultUsername,
            display_name: email.split("@")[0],
            avatar_url: null,
          });
        } else {
          setProfile(newProfile);
          setDisplayName(newProfile.display_name || "");
        }
        return;
      }

      if (error) {
        console.error("Error fetching profile:", error);
        return;
      }

      setProfile(data);
      setDisplayName(data.display_name || "");
      setUsername(data.username || "");
    } catch (err) {
      console.error("Error:", err);
    } finally {
      setLoading(false);
    }
  };

  const updateDisplayName = async () => {
    if (!session?.user?.id || !displayName.trim()) return;

    setSaving(true);
    try {
      const { error } = await supabase
        .from("profiles")
        .upsert({
          id: session.user.id,
          display_name: displayName.trim(),
          username:
            profile?.username || session.user.email?.split("@")[0] || "user",
        })
        .eq("id", session.user.id);

      if (error) {
        console.error("Error updating profile:", error);
        Alert.alert("Error", "Failed to update profile");
        return;
      }

      setProfile((prev) =>
        prev ? { ...prev, display_name: displayName.trim() } : null
      );
      setEditingName(false);
    } catch (err) {
      console.error("Error:", err);
    } finally {
      setSaving(false);
    }
  };

  const updateUsername = async () => {
    if (!session?.user?.id || !username.trim()) return;

    // Validate username format (alphanumeric and underscore only)
    const usernameRegex = /^[a-zA-Z0-9_]+$/;
    if (!usernameRegex.test(username.trim())) {
      Alert.alert(
        "Invalid Username",
        "Username can only contain letters, numbers, and underscores."
      );
      return;
    }

    setSaving(true);
    try {
      const { error } = await supabase
        .from("profiles")
        .update({ username: username.trim().toLowerCase() })
        .eq("id", session.user.id);

      if (error) {
        if (error.code === "23505") {
          // Unique constraint violation
          Alert.alert("Error", "This username is already taken.");
        } else {
          console.error("Error updating username:", error);
          Alert.alert("Error", "Failed to update username");
        }
        return;
      }

      setProfile((prev) =>
        prev ? { ...prev, username: username.trim().toLowerCase() } : null
      );
      setEditingUsername(false);
      Alert.alert("Success", "Username updated successfully!");
    } catch (err) {
      console.error("Error:", err);
      Alert.alert("Error", "Failed to update username");
    } finally {
      setSaving(false);
    }
  };

  const uploadAvatar = async () => {
    if (!session?.user?.id) return;

    try {
      // Request permissions
      const { status } =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "Permission Required",
          "We need access to your photo library to upload an avatar."
        );
        return;
      }

      // Pick image
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
        base64: true,
      });

      if (result.canceled || !result.assets[0]?.base64) {
        return;
      }

      setUploadingAvatar(true);

      // Delete old avatar if it exists
      if (profile?.avatar_url) {
        try {
          // Extract the file path from the URL
          // URL format: https://...supabase.co/storage/v1/object/public/avatars/{user_id}/{timestamp}.jpg
          // or signed URL format: https://...supabase.co/storage/v1/object/sign/avatars/{user_id}/{timestamp}.jpg?...
          const oldUrl = profile.avatar_url;
          const match = oldUrl.match(/avatars\/([^/?]+)/);
          if (match && match[1]) {
            // Extract user_id and filename
            const pathAfterAvatars = oldUrl.split("avatars/")[1]?.split("?")[0];
            if (pathAfterAvatars) {
              // Try to delete old avatar (ignore errors if file doesn't exist)
              await supabase.storage.from("avatars").remove([pathAfterAvatars]);
            }
          }
        } catch (deleteError) {
          // Ignore errors when deleting old avatar
          console.log("Could not delete old avatar:", deleteError);
        }
      }

      // Upload to Supabase storage
      const fileName = `${session.user.id}/${Date.now()}.jpg`;
      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(fileName, decode(result.assets[0].base64), {
          contentType: "image/jpeg",
          upsert: true,
        });

      if (uploadError) {
        console.error("Upload error:", uploadError);
        Alert.alert(
          "Error",
          uploadError.message || "Failed to upload avatar. Please try again."
        );
        setUploadingAvatar(false);
        return;
      }

      // Get public URL (works for both public and private buckets)
      // For private buckets, we'll need to use signed URLs when displaying
      const {
        data: { publicUrl },
      } = supabase.storage.from("avatars").getPublicUrl(fileName);

      // For private buckets, create a signed URL that lasts longer
      // But store the public URL in the database for simplicity
      // The public URL will work if bucket is public, or we can generate signed URLs when needed
      let avatarUrl = publicUrl;

      // If bucket is private, generate a signed URL (valid for 1 year)
      try {
        const { data: signedUrlData, error: signedUrlError } =
          await supabase.storage
            .from("avatars")
            .createSignedUrl(fileName, 60 * 60 * 24 * 365);

        if (!signedUrlError && signedUrlData?.signedUrl) {
          avatarUrl = signedUrlData.signedUrl;
        }
      } catch {
        // If signed URL fails, use public URL (bucket might be public)
        console.log("Using public URL for avatar");
      }

      // Update profile with avatar URL
      const { error: updateError } = await supabase
        .from("profiles")
        .update({ avatar_url: avatarUrl })
        .eq("id", session.user.id);

      if (updateError) {
        console.error("Error updating profile:", updateError);
        Alert.alert("Error", "Failed to update profile");
        setUploadingAvatar(false);
        return;
      }

      setProfile((prev) => (prev ? { ...prev, avatar_url: avatarUrl } : null));
      Alert.alert("Success", "Avatar updated successfully!");
    } catch (err) {
      console.error("Error:", err);
      Alert.alert(
        "Error",
        err instanceof Error ? err.message : "Failed to upload avatar"
      );
    } finally {
      setUploadingAvatar(false);
    }
  };

  const shareProfile = async () => {
    if (!profile?.username) {
      Alert.alert("Error", "Username not found");
      return;
    }

    const profileLink = `recap://profile/${profile.username}`;
    const shareText = `Check out my Recap profile! Add me: @${profile.username}\n${profileLink}`;

    try {
      await Share.share({
        message: shareText,
        title: "Share Profile",
      });
    } catch (err: any) {
      if (err.message !== "User did not share") {
        console.error("Error sharing:", err);
      }
    }
  };

  const copyUsername = async () => {
    if (!profile?.username) {
      Alert.alert("Error", "Username not found");
      return;
    }

    const usernameText = `@${profile.username}`;
    try {
      await Share.share({
        message: usernameText,
        title: "Copy Username",
      });
    } catch (err: any) {
      if (err.message !== "User did not share") {
        console.error("Error sharing:", err);
        // Fallback: show alert with username
        Alert.alert("Username", usernameText);
      }
    }
  };

  // Check if a recap should be revealed (past months only)
  const isRecapRevealed = (month: number, year: number) => {
    const now = new Date();
    const currentMonth = now.getMonth() + 1;
    const currentYear = now.getFullYear();

    if (year < currentYear) return true;
    if (year === currentYear && month < currentMonth) return true;
    return false;
  };

  // Fetch all revealed recaps for the user
  const fetchRecaps = useCallback(async () => {
    if (!session?.user?.id) return;

    setLoadingRecaps(true);
    try {
      const { data: recapsData, error: recapsError } = await supabase
        .from("recaps")
        .select("id, month, year")
        .eq("user_id", session.user.id)
        .order("year", { ascending: false })
        .order("month", { ascending: false });

      if (recapsError) {
        console.error("Error fetching recaps:", recapsError);
        return;
      }

      if (!recapsData || recapsData.length === 0) {
        setRecaps([]);
        return;
      }

      // Filter to only revealed recaps
      const revealedRecaps = recapsData.filter((recap) =>
        isRecapRevealed(recap.month, recap.year)
      );

      // Get photo counts for each recap
      const recapsWithCounts = await Promise.all(
        revealedRecaps.map(async (recap) => {
          const { count } = await supabase
            .from("photos")
            .select("*", { count: "exact", head: true })
            .eq("recap_id", recap.id);

          return {
            id: recap.id,
            month: recap.month,
            year: recap.year,
            photoCount: count || 0,
          };
        })
      );

      const recapsWithPhotos = recapsWithCounts.filter((r) => r.photoCount > 0);
      setRecaps(recapsWithPhotos);

      if (recapsWithPhotos.length > 0) {
        setSelectedRecap(recapsWithPhotos[0]);
      }
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setLoadingRecaps(false);
    }
  }, [session?.user?.id]);

  // Fetch photos for a specific recap
  const fetchPhotosForRecap = useCallback(async (recapId: string) => {
    setLoadingPhotos(true);
    setCurrentPhotoIndex(0);

    try {
      const { data: photosData, error: photosError } = await supabase
        .from("photos")
        .select("storage_path, created_at")
        .eq("recap_id", recapId)
        .order("created_at", { ascending: false });

      if (photosError) {
        console.error("Error fetching photos:", photosError);
        return;
      }

      if (!photosData || photosData.length === 0) {
        setPhotos([]);
        return;
      }

      const photoUrlsPromises = photosData.map(async (photo) => {
        const { data: signedUrlData, error: urlError } = await supabase.storage
          .from("photos")
          .createSignedUrl(photo.storage_path, 60 * 60 * 24 * 7);

        if (urlError) {
          console.error("Error creating signed URL:", urlError);
          return null;
        }

        const fileName = photo.storage_path.split("/").pop() || "";

        return {
          name: fileName,
          url: signedUrlData.signedUrl,
          created_at: photo.created_at || "",
        } as PhotoItem;
      });

      const photoUrls = (await Promise.all(photoUrlsPromises)).filter(
        (p): p is PhotoItem => p !== null
      );

      setPhotos(photoUrls);
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setLoadingPhotos(false);
    }
  }, []);

  // Fetch photos when a recap is selected
  useEffect(() => {
    if (selectedRecap) {
      fetchPhotosForRecap(selectedRecap.id);
    }
  }, [selectedRecap, fetchPhotosForRecap]);

  const getMonthName = (month: number) => {
    const months = [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ];
    return months[month - 1];
  };

  const getShortMonthName = (month: number) => {
    const months = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];
    return months[month - 1];
  };

  const formatPhotoDate = (dateString: string) => {
    if (!dateString) return "";
    try {
      const date = new Date(dateString);
      const dateStr = date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
      const timeStr = date.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      });
      return `${dateStr} • ${timeStr}`;
    } catch {
      return "";
    }
  };

  const onScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const slideSize = SCREEN_WIDTH - 32;
    const index = Math.round(event.nativeEvent.contentOffset.x / slideSize);
    setCurrentPhotoIndex(index);
  };

  const renderPhoto = ({ item }: { item: PhotoItem }) => (
    <View style={styles.slidePhotoWrapper}>
      <Image
        source={{ uri: item.url }}
        style={styles.slidePhoto}
        contentFit="cover"
      />
      {item.created_at && (
        <View style={styles.dateOverlay}>
          <Text style={styles.dateText}>
            {formatPhotoDate(item.created_at)}
          </Text>
        </View>
      )}
    </View>
  );

  const renderRecapCard = ({ item }: { item: RecapMonth }) => {
    const isSelected = selectedRecap?.id === item.id;
    return (
      <TouchableOpacity
        style={[styles.recapCard, isSelected && styles.recapCardSelected]}
        onPress={() => setSelectedRecap(item)}
        activeOpacity={0.7}
      >
        <LinearGradient
          colors={
            isSelected
              ? [Colors.accent.primary, "#17a34a"]
              : Colors.gradients.card
          }
          style={styles.recapCardGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <Text
            style={[styles.recapMonth, isSelected && styles.recapMonthSelected]}
          >
            {getShortMonthName(item.month)}
          </Text>
          <Text
            style={[styles.recapYear, isSelected && styles.recapYearSelected]}
          >
            {item.year}
          </Text>
          <View
            style={[styles.recapBadge, isSelected && styles.recapBadgeSelected]}
          >
            <Text
              style={[
                styles.recapCount,
                isSelected && styles.recapCountSelected,
              ]}
            >
              {item.photoCount}
            </Text>
          </View>
        </LinearGradient>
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
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Ionicons
              name="chevron-back"
              size={24}
              color={Colors.text.primary}
            />
          </TouchableOpacity>
          <Text style={styles.pageTitle}>Profile</Text>
          <View style={styles.placeholder} />
        </View>

        {/* Profile Section */}
        <View style={styles.section}>
          <View style={styles.profileCard}>
            {/* Avatar */}
            <View style={styles.avatarContainer}>
              <TouchableOpacity
                onPress={uploadAvatar}
                disabled={uploadingAvatar}
                style={styles.avatarTouchable}
              >
                {profile?.avatar_url ? (
                  <Image
                    source={{ uri: profile.avatar_url }}
                    style={styles.avatarImage}
                    contentFit="cover"
                  />
                ) : (
                  <View style={styles.avatar}>
                    <Text style={styles.avatarText}>
                      {(profile?.display_name || profile?.username || "U")
                        .charAt(0)
                        .toUpperCase()}
                    </Text>
                  </View>
                )}
                <View style={styles.avatarEditBadge}>
                  {uploadingAvatar ? (
                    <ActivityIndicator
                      size="small"
                      color={Colors.text.primary}
                    />
                  ) : (
                    <Ionicons
                      name="camera"
                      size={16}
                      color={Colors.text.primary}
                    />
                  )}
                </View>
              </TouchableOpacity>
            </View>

            {/* Display Name */}
            <View style={styles.fieldContainer}>
              <Text style={styles.fieldLabel}>Display Name</Text>
              {editingName ? (
                <View style={styles.editRow}>
                  <TextInput
                    style={styles.input}
                    value={displayName}
                    onChangeText={setDisplayName}
                    placeholder="Enter display name"
                    placeholderTextColor={Colors.text.muted}
                    autoFocus
                  />
                  <TouchableOpacity
                    style={styles.saveButton}
                    onPress={updateDisplayName}
                    disabled={saving}
                  >
                    {saving ? (
                      <ActivityIndicator
                        size="small"
                        color={Colors.text.primary}
                      />
                    ) : (
                      <Ionicons
                        name="checkmark"
                        size={20}
                        color={Colors.text.primary}
                      />
                    )}
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.cancelButton}
                    onPress={() => {
                      setEditingName(false);
                      setDisplayName(profile?.display_name || "");
                    }}
                  >
                    <Ionicons
                      name="close"
                      size={20}
                      color={Colors.text.mutedDark}
                    />
                  </TouchableOpacity>
                </View>
              ) : (
                <TouchableOpacity
                  style={styles.fieldRow}
                  onPress={() => setEditingName(true)}
                >
                  <Text style={styles.fieldValue}>
                    {profile?.display_name || "Not set"}
                  </Text>
                  <Ionicons name="pencil" size={18} color={Colors.text.muted} />
                </TouchableOpacity>
              )}
            </View>

            {/* Username */}
            <View style={styles.fieldContainer}>
              <Text style={styles.fieldLabel}>Username</Text>
              {editingUsername ? (
                <View style={styles.editRow}>
                  <TextInput
                    style={styles.input}
                    value={username}
                    onChangeText={setUsername}
                    placeholder="Enter username"
                    placeholderTextColor={Colors.text.muted}
                    autoCapitalize="none"
                    autoCorrect={false}
                    autoFocus
                  />
                  <TouchableOpacity
                    style={styles.saveButton}
                    onPress={updateUsername}
                    disabled={saving}
                  >
                    {saving ? (
                      <ActivityIndicator
                        size="small"
                        color={Colors.text.primary}
                      />
                    ) : (
                      <Ionicons
                        name="checkmark"
                        size={20}
                        color={Colors.text.primary}
                      />
                    )}
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.cancelButton}
                    onPress={() => {
                      setEditingUsername(false);
                      setUsername(profile?.username || "");
                    }}
                  >
                    <Ionicons
                      name="close"
                      size={20}
                      color={Colors.text.mutedDark}
                    />
                  </TouchableOpacity>
                </View>
              ) : (
                <TouchableOpacity
                  style={styles.fieldRow}
                  onPress={() => setEditingUsername(true)}
                >
                  <Text style={styles.fieldValue}>@{profile?.username}</Text>
                  <Ionicons name="pencil" size={18} color={Colors.text.muted} />
                </TouchableOpacity>
              )}
            </View>

            {/* Email */}
            <View style={styles.fieldContainer}>
              <Text style={styles.fieldLabel}>Email</Text>
              <View style={styles.fieldRow}>
                <Text style={styles.fieldValue}>{session?.user?.email}</Text>
              </View>
            </View>

            {/* Share Profile Section */}
            <View style={styles.shareSection}>
              <TouchableOpacity
                style={styles.shareButton}
                onPress={shareProfile}
              >
                <Ionicons
                  name="share-outline"
                  size={20}
                  color={Colors.accent.primary}
                />
                <Text style={styles.shareButtonText}>Share Profile</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.shareButton}
                onPress={copyUsername}
              >
                <Ionicons
                  name="copy-outline"
                  size={20}
                  color={Colors.accent.primary}
                />
                <Text style={styles.shareButtonText}>Copy Username</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Past Recaps Section */}
        <View style={styles.recapsSection}>
          <View style={styles.recapsSectionHeader}>
            <Text style={styles.recapsSectionTitle}>Your Past Recaps</Text>
            {!loadingRecaps && recaps.length > 0 && (
              <Text style={styles.recapsSectionSubtitle}>
                {recaps.length} {recaps.length === 1 ? "month" : "months"} of
                memories
              </Text>
            )}
          </View>

          {loadingRecaps ? (
            <View style={styles.recapsLoadingContainer}>
              <ActivityIndicator size="small" color={Colors.accent.primary} />
            </View>
          ) : recaps.length > 0 ? (
            <>
              {/* Month Selector */}
              <FlatList
                data={recaps}
                renderItem={renderRecapCard}
                keyExtractor={(item) => item.id}
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.recapsListContent}
                style={styles.recapsList}
              />

              {/* Selected Month Title */}
              {selectedRecap && (
                <View style={styles.selectedMonthHeader}>
                  <Text style={styles.selectedMonthTitle}>
                    {getMonthName(selectedRecap.month)} {selectedRecap.year}
                  </Text>
                  <Text style={styles.selectedMonthCount}>
                    {photos.length} {photos.length === 1 ? "moment" : "moments"}
                  </Text>
                </View>
              )}

              {loadingPhotos ? (
                <View style={styles.photosLoadingContainer}>
                  <ActivityIndicator
                    size="large"
                    color={Colors.accent.primary}
                  />
                </View>
              ) : photos.length > 0 ? (
                <View style={styles.slideshowWrapper}>
                  <FlatList
                    ref={flatListRef}
                    data={photos}
                    renderItem={renderPhoto}
                    keyExtractor={(item) => item.name}
                    horizontal
                    pagingEnabled
                    showsHorizontalScrollIndicator={false}
                    onScroll={onScroll}
                    scrollEventThrottle={16}
                    snapToInterval={SCREEN_WIDTH - 32}
                    decelerationRate="fast"
                    contentContainerStyle={styles.slideshowContent}
                  />
                  {/* Pagination Dots */}
                  {photos.length > 1 && (
                    <View style={styles.paginationContainer}>
                      {photos.map((_, index) => (
                        <View
                          key={index}
                          style={[
                            styles.paginationDot,
                            index === currentPhotoIndex &&
                              styles.paginationDotActive,
                          ]}
                        />
                      ))}
                    </View>
                  )}
                </View>
              ) : null}
            </>
          ) : (
            <View style={styles.emptyRecapsContainer}>
              <Ionicons
                name="calendar-outline"
                size={48}
                color={Colors.border.muted}
              />
              <Text style={styles.emptyRecapsTitle}>No past recaps yet</Text>
              <Text style={styles.emptyRecapsSubtitle}>
                Your revealed recaps will appear here at the end of each month
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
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
  content: {
    flex: 1,
    paddingHorizontal: 16,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 16,
    marginBottom: 8,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "flex-start",
  },
  pageTitle: {
    fontSize: 32,
    fontWeight: "800",
    color: Colors.text.primary,
    fontFamily: "InstrumentSerif_400Regular_Italic",
  },
  placeholder: {
    width: 40,
  },
  section: {},
  profileCard: {
    borderRadius: 20,
    width: "100%",
  },
  avatarContainer: {
    alignItems: "center",
    marginBottom: 24,
  },
  avatarTouchable: {
    position: "relative",
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.accent.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
  },
  avatarText: {
    fontSize: 32,
    fontWeight: "700",
    color: Colors.text.primary,
  },
  avatarEditBadge: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.accent.primary,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: Colors.background.primary,
  },
  fieldContainer: {
    marginBottom: 16,
    width: "100%",
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.text.muted,
    marginBottom: 6,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  fieldRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: Colors.background.surfaceLight,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  fieldValue: {
    fontSize: 16,
    color: Colors.text.dark,
  },
  editRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    width: "100%",
  },
  input: {
    flex: 1,
    backgroundColor: Colors.background.surfaceLight,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: Colors.text.dark,
  },
  saveButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: Colors.accent.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  cancelButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: Colors.background.surface,
    justifyContent: "center",
    alignItems: "center",
  },
  shareSection: {
    marginTop: 16,
    marginBottom: 24,
    flexDirection: "row",
    gap: 12,
  },
  shareButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: Colors.background.surfaceLight,
    borderRadius: 12,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: Colors.accent.primary,
  },
  shareButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.accent.primary,
  },
  recapsList: {
    marginBottom: 24,
  },
  recapsListContent: {
    gap: 12,
  },
  recapCard: {
    borderRadius: 16,
    overflow: "hidden",
  },
  recapCardSelected: {
    transform: [{ scale: 1.02 }],
  },
  recapCardGradient: {
    width: 80,
    height: 100,
    justifyContent: "center",
    alignItems: "center",
    padding: 12,
  },
  recapMonth: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.text.primary,
  },
  recapMonthSelected: {
    color: Colors.text.primary,
  },
  recapYear: {
    fontSize: 12,
    color: Colors.text.muted,
    marginTop: 2,
  },
  recapYearSelected: {
    color: Colors.text.primary,
    opacity: 0.8,
  },
  recapBadge: {
    marginTop: 8,
    backgroundColor: Colors.background.surface,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  recapBadgeSelected: {
    backgroundColor: "rgba(255, 255, 255, 0.2)",
  },
  recapCount: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.text.primary,
  },
  recapCountSelected: {
    color: Colors.text.primary,
  },
  selectedMonthHeader: {
    marginBottom: 16,
  },
  selectedMonthTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: Colors.text.primary,
    fontFamily: "InstrumentSerif_400Regular_Italic",
  },
  selectedMonthCount: {
    fontSize: 14,
    color: Colors.text.muted,
    marginTop: 4,
    fontFamily: "InstrumentSerif_400Regular",
  },
  photosLoadingContainer: {
    height: (SCREEN_WIDTH - 32) * 1.25,
    justifyContent: "center",
    alignItems: "center",
    marginHorizontal: 16,
    borderRadius: 24,
    backgroundColor: Colors.background.surface,
  },
  slideshowWrapper: {
    position: "relative",
    marginBottom: 24,
    borderRadius: 24,
    overflow: "hidden",
    backgroundColor: Colors.background.black,
  },
  slideshowContent: {
    paddingHorizontal: 0,
  },
  slidePhotoWrapper: {
    width: SCREEN_WIDTH - 32,
    aspectRatio: 4 / 5,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.background.black,
  },
  slidePhoto: {
    width: SCREEN_WIDTH - 32,
    height: (SCREEN_WIDTH - 32) * 1.25,
  },
  dateOverlay: {
    position: "absolute",
    top: 8,
    left: 8,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    borderRadius: 100,
    paddingHorizontal: 16,
    paddingVertical: 8,
    zIndex: 10,
  },
  dateText: {
    color: Colors.text.primary,
    fontSize: 14,
    fontWeight: "600",
    fontFamily: "InstrumentSerif_400Regular",
  },
  paginationContainer: {
    position: "absolute",
    bottom: 16,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    zIndex: 10,
  },
  paginationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.border.muted,
  },
  paginationDotActive: {
    width: 24,
    backgroundColor: Colors.accent.primary,
  },
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 100,
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: Colors.text.primary,
    marginTop: 16,
    fontFamily: "InstrumentSerif_400Regular_Italic",
  },
  emptySubtitle: {
    fontSize: 14,
    color: Colors.text.mutedDark,
    textAlign: "center",
    marginTop: 8,
    lineHeight: 20,
  },
  recapsSection: {
    marginBottom: 24,
  },
  recapsSectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  recapsSectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: Colors.text.primary,
    fontFamily: "InstrumentSerif_400Regular_Italic",
  },
  recapsSectionSubtitle: {
    fontSize: 14,
    color: Colors.text.muted,
    marginTop: 4,
    fontFamily: "InstrumentSerif_400Regular",
  },
  recapsLoadingContainer: {
    height: (SCREEN_WIDTH - 32) * 1.25,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 24,
    backgroundColor: Colors.background.surface,
  },
  emptyRecapsContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 100,
    paddingHorizontal: 40,
  },
  emptyRecapsTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: Colors.text.primary,
    marginTop: 16,
    fontFamily: "InstrumentSerif_400Regular_Italic",
  },
  emptyRecapsSubtitle: {
    fontSize: 14,
    color: Colors.text.mutedDark,
    textAlign: "center",
    marginTop: 8,
    lineHeight: 20,
  },
});
