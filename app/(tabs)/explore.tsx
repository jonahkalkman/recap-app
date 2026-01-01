import ExploreSkeleton from "@/components/explore-skeleton";
import { Colors } from "@/constants/colors";
import { FriendRecap, useFriends } from "@/hooks/use-friends";
import { supabase } from "@/lib/supabase";
import { Ionicons } from "@expo/vector-icons";
import { useScrollToTop } from "@react-navigation/native";
import { Session } from "@supabase/supabase-js";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  FlatList,
  Modal,
  NativeScrollEvent,
  NativeSyntheticEvent,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const PHOTO_SIZE = (SCREEN_WIDTH - 48 - 16) / 3;

interface PhotoItem {
  name: string;
  url: string;
  created_at: string;
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

export default function DashboardScreen() {
  const [session, setSession] = useState<Session | null>(null);
  const [photos, setPhotos] = useState<PhotoItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [timeLeft, setTimeLeft] = useState<TimeLeft>({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });
  const [isRevealed, setIsRevealed] = useState(false);
  const [friendsRecaps, setFriendsRecaps] = useState<FriendRecap[]>([]);
  const [loadingFriendsRecaps, setLoadingFriendsRecaps] = useState(false);
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);
  const [friendPhotoIndices, setFriendPhotoIndices] = useState<
    Record<string, number>
  >({});
  const [isScrollingHorizontally, setIsScrollingHorizontally] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [viewingMonth, setViewingMonth] = useState<"current" | "last">(
    "current"
  );
  const flatListRef = useRef<FlatList>(null);
  const scrollViewRef = useRef<ScrollView>(null);
  const friendFlatListRefs = useRef<Record<string, FlatList>>({});

  useScrollToTop(scrollViewRef);

  const {
    getFriendsRecaps,
    friends,
    refresh: refreshFriends,
  } = useFriends(session?.user?.id);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
    });
  }, []);

  // Determine if we should show last month by default (first 4 days of month)
  useEffect(() => {
    const now = new Date();
    const dayOfMonth = now.getDate();
    if (dayOfMonth <= 4) {
      setViewingMonth("last");
    } else {
      setViewingMonth("current");
    }
  }, []);

  // Helper functions to get month/year for viewing
  const getViewingMonthYear = useCallback(() => {
    const now = new Date();
    if (viewingMonth === "last") {
      const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      return {
        month: lastMonth.getMonth() + 1,
        year: lastMonth.getFullYear(),
      };
    }
    return {
      month: now.getMonth() + 1,
      year: now.getFullYear(),
    };
  }, [viewingMonth]);

  const getCurrentMonthYear = useCallback(() => {
    const now = new Date();
    return {
      month: now.getMonth() + 1,
      year: now.getFullYear(),
    };
  }, []);

  const getLastMonthYear = useCallback(() => {
    const now = new Date();
    const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    return {
      month: lastMonth.getMonth() + 1,
      year: lastMonth.getFullYear(),
    };
  }, []);

  // Countdown timer - only for current month
  useEffect(() => {
    const calculateTimeLeft = () => {
      const now = new Date();
      const { month, year } = getViewingMonthYear();

      // If viewing last month, recap is always revealed
      if (viewingMonth === "last") {
        setIsRevealed(true);
        return { days: 0, hours: 0, minutes: 0, seconds: 0 };
      }

      // For current month, calculate countdown to end of month
      const endOfMonth = new Date(
        year,
        month, // month is 1-12, so this gives us the next month
        0,
        23,
        59,
        59,
        999
      );
      const difference = endOfMonth.getTime() - now.getTime();

      // Only reveal if we've passed the end of the month
      if (difference <= 0) {
        setIsRevealed(true);
        return { days: 0, hours: 0, minutes: 0, seconds: 0 };
      }

      // Current month is still locked until end of month
      setIsRevealed(false);

      return {
        days: Math.floor(difference / (1000 * 60 * 60 * 24)),
        hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((difference / (1000 * 60)) % 60),
        seconds: Math.floor((difference / 1000) % 60),
      };
    };

    setTimeLeft(calculateTimeLeft());

    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    return () => clearInterval(timer);
  }, [viewingMonth, getViewingMonthYear]);

  const fetchPhotos = useCallback(
    async (isRefresh = false, targetMonth?: number, targetYear?: number) => {
      if (!session?.user?.id) return;

      try {
        // Get month and year to fetch
        const { month, year } =
          targetMonth && targetYear
            ? { month: targetMonth, year: targetYear }
            : getViewingMonthYear();

        // Find recap for current month
        const { data: recap, error: recapError } = await supabase
          .from("recaps")
          .select("id")
          .eq("user_id", session.user.id)
          .eq("month", month)
          .eq("year", year)
          .single();

        if (recapError || !recap) {
          // No recap for this month yet, set empty photos
          setPhotos([]);
          if (!isRefresh) {
            setLoading(false);
          }
          if (!isRefresh) {
            setRefreshing(false);
          }
          return;
        }

        // Get all photos for this recap from database
        const { data: photosData, error: photosError } = await supabase
          .from("photos")
          .select("id, storage_path, created_at")
          .eq("recap_id", recap.id)
          .order("created_at", { ascending: false });

        if (photosError) {
          console.error("Error fetching photos:", photosError);
          return;
        }

        if (!photosData || photosData.length === 0) {
          setPhotos([]);
          if (!isRefresh) {
            setLoading(false);
          }
          if (!isRefresh) {
            setRefreshing(false);
          }
          return;
        }

        // Get signed URLs for each photo
        const photoUrlsPromises = photosData.map(async (photo) => {
          const { data: signedUrlData, error: urlError } =
            await supabase.storage
              .from("photos")
              .createSignedUrl(photo.storage_path, 60 * 60 * 24 * 7); // 7 days

          if (urlError) {
            console.error("Error creating signed URL:", urlError);
            return null;
          }

          // Extract filename from storage_path (e.g., "userId/filename.jpg")
          const fileName = photo.storage_path.split("/").pop() || "";

          return {
            name: fileName,
            url: signedUrlData.signedUrl,
            created_at: photo.created_at || "",
          };
        });

        const photoUrls = (await Promise.all(photoUrlsPromises)).filter(
          (p): p is PhotoItem => p !== null
        );

        setPhotos(photoUrls);
      } catch (error) {
        console.error("Error:", error);
      } finally {
        if (!isRefresh) {
          setLoading(false);
        }
        if (!isRefresh) {
          setRefreshing(false);
        }
      }
    },
    [session, getViewingMonthYear]
  );

  useEffect(() => {
    if (session) {
      fetchPhotos();
    }
  }, [session, fetchPhotos, viewingMonth]);

  // Scroll to beginning when switching months
  useEffect(() => {
    // Use a small delay to ensure the FlatList is ready
    const timer = setTimeout(() => {
      if (flatListRef.current) {
        flatListRef.current.scrollToOffset({ offset: 0, animated: false });
      }
    }, 100);

    return () => clearTimeout(timer);
  }, [viewingMonth]);

  // Fetch friends' recaps (always, we handle reveal in UI)
  useEffect(() => {
    const fetchFriendsRecaps = async () => {
      if (session) {
        setLoadingFriendsRecaps(true);
        try {
          const { month, year } = getViewingMonthYear();
          const recaps = await getFriendsRecaps(undefined, month, year);
          setFriendsRecaps(recaps);
        } catch (error) {
          console.error("Error fetching friends' recaps:", error);
        } finally {
          setLoadingFriendsRecaps(false);
        }
      } else {
        setFriendsRecaps([]);
      }
    };

    fetchFriendsRecaps();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session, friends?.length, viewingMonth, getViewingMonthYear]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchPhotos(true);
    if (session) {
      // Refresh friends list first to ensure we have the latest data
      const updatedFriends = await refreshFriends();
      // Use the updated friends directly to avoid stale closure issues
      const { month, year } = getViewingMonthYear();
      const recaps = await getFriendsRecaps(updatedFriends, month, year);
      console.log("recaps", recaps.length);
      setFriendsRecaps(recaps);
    }
    setRefreshing(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    fetchPhotos,
    isRevealed,
    session,
    refreshFriends,
    getFriendsRecaps,
    getViewingMonthYear,
  ]);

  const handleDeleteRecap = async () => {
    if (!session?.user?.id || photos.length === 0) return;

    setIsDeleting(true);
    try {
      // Get month and year for the recap being viewed
      const { month, year } = getViewingMonthYear();

      // Find recap for current month
      const { data: recap, error: recapError } = await supabase
        .from("recaps")
        .select("id")
        .eq("user_id", session.user.id)
        .eq("month", month)
        .eq("year", year)
        .single();

      if (recapError || !recap) {
        Alert.alert("Error", "Recap not found.");
        setIsDeleting(false);
        return;
      }

      // Get all photos for this recap to get storage paths
      const { data: photosData, error: photosError } = await supabase
        .from("photos")
        .select("storage_path")
        .eq("recap_id", recap.id);

      if (photosError) {
        console.error("Error fetching photos for deletion:", photosError);
        Alert.alert("Error", "Failed to delete recap. Please try again.");
        setIsDeleting(false);
        return;
      }

      // Delete photos from storage
      if (photosData && photosData.length > 0) {
        const photoPaths = photosData.map((photo) => photo.storage_path);
        const { error: storageError } = await supabase.storage
          .from("photos")
          .remove(photoPaths);

        if (storageError) {
          console.error("Error deleting photos from storage:", storageError);
          // Continue with database deletion even if storage deletion fails
        }
      }

      // Delete photos from database (cascade will handle this, but explicit is better)
      const { error: deletePhotosError } = await supabase
        .from("photos")
        .delete()
        .eq("recap_id", recap.id);

      if (deletePhotosError) {
        console.error(
          "Error deleting photos from database:",
          deletePhotosError
        );
        Alert.alert("Error", "Failed to delete recap. Please try again.");
        setIsDeleting(false);
        return;
      }

      // Delete recap record
      const { error: deleteRecapError } = await supabase
        .from("recaps")
        .delete()
        .eq("id", recap.id);

      if (deleteRecapError) {
        console.error("Error deleting recap:", deleteRecapError);
        Alert.alert("Error", "Failed to delete recap. Please try again.");
        setIsDeleting(false);
        return;
      }

      // Clear photos from state
      setPhotos([]);
      setShowDeleteModal(false);
      Alert.alert("Success", "Your recap has been deleted.");
    } catch (error) {
      console.error("Error deleting recap:", error);
      Alert.alert("Error", "Failed to delete recap. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  };

  const getCurrentMonth = () => {
    const { month, year } = getViewingMonthYear();
    const date = new Date(year, month - 1, 1);
    return date.toLocaleDateString("en-US", {
      month: "long",
      year: "numeric",
    });
  };

  const getMonthName = (month: number, year: number) => {
    const date = new Date(year, month - 1, 1);
    return date.toLocaleDateString("en-US", {
      month: "long",
      year: "numeric",
    });
  };

  const renderCountdownUnit = (value: number, label: string) => (
    <View style={styles.countdownUnit}>
      <View style={styles.countdownValueContainer}>
        <Text style={styles.countdownValue}>
          {value.toString().padStart(2, "0")}
        </Text>
      </View>
      <Text style={styles.countdownLabel}>{label}</Text>
    </View>
  );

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

  const renderPhoto = ({ item, index }: { item: PhotoItem; index: number }) => {
    return (
      <View style={styles.slidePhotoWrapper}>
        <Image
          source={{ uri: item.url }}
          style={styles.slidePhoto}
          contentFit="cover"
          blurRadius={isRevealed ? 0 : 100}
          onError={(error) => console.log("Image load error:", error, item.url)}
        />
        {isRevealed && item.created_at && (
          <View style={styles.dateOverlay}>
            <Text style={styles.dateText}>
              {formatPhotoDate(item.created_at)}
            </Text>
          </View>
        )}
        {!isRevealed && (
          <View style={styles.lockOverlay}>
            <View style={styles.lockOverlayBackground} />
            <Ionicons
              name="lock-closed"
              size={32}
              color={Colors.border.default}
            />
          </View>
        )}
      </View>
    );
  };

  const onScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const slideSize = SCREEN_WIDTH;
    const index = Math.round(event.nativeEvent.contentOffset.x / slideSize);
    setCurrentPhotoIndex(index);
  };

  const onScrollBeginDrag = () => {
    setIsScrollingHorizontally(true);
  };

  const onScrollEndDrag = () => {
    // Re-enable ScrollView after a short delay
    setTimeout(() => {
      setIsScrollingHorizontally(false);
    }, 200);
  };

  const onMomentumScrollEnd = () => {
    // Re-enable ScrollView after momentum scrolling ends
    setTimeout(() => {
      setIsScrollingHorizontally(false);
    }, 100);
  };

  const renderFriendPhoto = ({
    item: photo,
  }: {
    item: { name: string; url: string; created_at?: string };
  }) => {
    return (
      <View style={styles.friendSlidePhotoWrapper}>
        <Image
          source={{ uri: photo.url }}
          style={styles.friendSlidePhoto}
          contentFit="cover"
          blurRadius={isRevealed ? 0 : 100}
        />
        {isRevealed && photo.created_at && (
          <View style={styles.dateOverlay}>
            <Text style={styles.dateText}>
              {formatPhotoDate(photo.created_at)}
            </Text>
          </View>
        )}
        {!isRevealed && (
          <View style={styles.lockOverlay}>
            <View style={styles.lockOverlayBackground} />
            <Ionicons
              name="lock-closed"
              size={28}
              color={Colors.border.default}
            />
          </View>
        )}
      </View>
    );
  };

  const onFriendScroll =
    (friendId: string) => (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const slideSize = SCREEN_WIDTH - 64; // Account for section padding (32) + card padding (32)
      const index = Math.round(event.nativeEvent.contentOffset.x / slideSize);
      setFriendPhotoIndices((prev) => ({
        ...prev,
        [friendId]: index,
      }));
    };

  const renderFriendRecap = ({ item }: { item: FriendRecap }) => {
    const friendName =
      item.friend.profiles.display_name || item.friend.profiles.username;
    const friendId = item.friend.friend_id;
    const friendUsername = item.friend.profiles.username;
    const currentIndex = friendPhotoIndices[friendId] || 0;

    return (
      <View style={styles.friendRecapContainer}>
        <View style={styles.friendSlideshowWrapper}>
          <FlatList
            ref={(ref) => {
              if (ref) friendFlatListRefs.current[friendId] = ref;
            }}
            data={item.photos}
            renderItem={({ item: photo }) => renderFriendPhoto({ item: photo })}
            keyExtractor={(photo) => photo.name}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onScroll={onFriendScroll(friendId)}
            scrollEventThrottle={16}
            snapToInterval={SCREEN_WIDTH - 64}
            decelerationRate="fast"
            contentContainerStyle={styles.friendSlideshowContent}
            scrollEnabled={true}
            nestedScrollEnabled={true}
            directionalLockEnabled={true}
          />
          {/* Pagination Dots for Friend Photos */}
          {item.photos.length > 1 && (
            <View style={styles.friendPaginationContainer}>
              {item.photos.map((_, index) => (
                <View
                  key={index}
                  style={[
                    styles.friendPaginationDot,
                    index === currentIndex && styles.friendPaginationDotActive,
                  ]}
                />
              ))}
            </View>
          )}
        </View>
        <TouchableOpacity
          style={styles.friendRecapHeaderLink}
          onPress={() =>
            router.push({
              pathname: "/friend-details",
              params: { friendId, friendName, friendUsername },
            })
          }
        >
          <View style={styles.friendRecapHeader}>
            {item.friend.profiles.avatar_url ? (
              <Image
                source={{ uri: item.friend.profiles.avatar_url }}
                style={styles.friendAvatarImage}
                contentFit="cover"
              />
            ) : (
              <View style={styles.friendAvatar}>
                <Text style={styles.friendAvatarText}>
                  {friendName.charAt(0).toUpperCase()}
                </Text>
              </View>
            )}
            <View style={styles.friendInfo}>
              <Text style={styles.friendName}>{friendName}</Text>
              <Text style={styles.friendPhotoCount}>
                {item.photoCount} {item.photoCount === 1 ? "moment" : "moments"}
              </Text>
            </View>
          </View>
        </TouchableOpacity>
      </View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container} edges={["top"]}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <ExploreSkeleton />
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <ScrollView
        ref={scrollViewRef}
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        scrollEnabled={!isScrollingHorizontally}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Colors.accent.primary}
          />
        }
      >
        <View style={styles.header}>
          {/* Top Row with Title and Action Buttons */}
          <View style={styles.headerRow}>
            <View>
              <Text style={styles.title}>Your Recap</Text>
              <Text style={styles.subtitle}>{getCurrentMonth()}</Text>
            </View>
            <View style={styles.headerButtons}>
              {/* Debug button to force reveal */}
              {/* <TouchableOpacity
                style={[
                  styles.headerButton,
                  isRevealed && styles.headerButtonActive,
                ]}
                onPress={() => setIsRevealed(!isRevealed)}
              >
                <Ionicons
                  name="eye"
                  size={22}
                  color={
                    isRevealed ? Colors.text.primary : Colors.accent.primary
                  }
                />
              </TouchableOpacity> */}
            </View>
          </View>

          {/* Month Tabs - Show only if we're in first 4 days */}
          {new Date().getDate() <= 4 && (
            <View style={styles.monthTabsContainer}>
              <TouchableOpacity
                style={[
                  styles.monthTab,
                  viewingMonth === "last" && styles.monthTabActive,
                ]}
                onPress={() => {
                  // Clear photos and friends recaps immediately to prevent showing old data
                  setPhotos([]);
                  setFriendsRecaps([]);
                  setLoading(true);
                  setLoadingFriendsRecaps(true);
                  setCurrentPhotoIndex(0);
                  setViewingMonth("last");
                }}
              >
                <Text
                  style={[
                    styles.monthTabText,
                    viewingMonth === "last" && styles.monthTabTextActive,
                  ]}
                >
                  {(() => {
                    const { month, year } = getLastMonthYear();
                    return getMonthName(month, year);
                  })()}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.monthTab,
                  viewingMonth === "current" && styles.monthTabActive,
                ]}
                onPress={() => {
                  // Clear photos and friends recaps immediately to prevent showing old data
                  setPhotos([]);
                  setFriendsRecaps([]);
                  setLoading(true);
                  setLoadingFriendsRecaps(true);
                  setCurrentPhotoIndex(0);
                  setViewingMonth("current");
                }}
              >
                <Text
                  style={[
                    styles.monthTabText,
                    viewingMonth === "current" && styles.monthTabTextActive,
                  ]}
                >
                  {(() => {
                    const { month, year } = getCurrentMonthYear();
                    return getMonthName(month, year);
                  })()}
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Countdown Section */}
          <View style={styles.countdownContainer}>
            <LinearGradient
              colors={Colors.gradients.card}
              style={styles.countdownGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              {isRevealed ? (
                <View style={styles.revealedContainer}>
                  <Ionicons
                    name="sparkles"
                    size={32}
                    color={Colors.background.surface}
                  />
                  <Text style={styles.revealedTitle}>Recap revealed!</Text>
                  <Text style={styles.revealedSubtitle}>
                    Your {photos.length} moments from {getCurrentMonth()}
                  </Text>
                </View>
              ) : (
                <>
                  <Text style={styles.countdownTitle}>Reveals in</Text>
                  <View style={styles.countdownRow}>
                    {renderCountdownUnit(timeLeft.days, "days")}
                    <Text style={styles.countdownSeparator}>:</Text>
                    {renderCountdownUnit(timeLeft.hours, "hrs")}
                    <Text style={styles.countdownSeparator}>:</Text>
                    {renderCountdownUnit(timeLeft.minutes, "min")}
                    <Text style={styles.countdownSeparator}>:</Text>
                    {renderCountdownUnit(timeLeft.seconds, "sec")}
                  </View>
                  <Text style={styles.photoCount}>
                    {photos.length} {photos.length === 1 ? "moment" : "moments"}{" "}
                    captured
                  </Text>
                </>
              )}
            </LinearGradient>
          </View>
        </View>

        <View style={styles.slideshowTitleContainer}>
          <Text style={styles.slideshowTitle}>
            Your{" "}
            {(() => {
              const { month, year } = getViewingMonthYear();
              const date = new Date(year, month - 1, 1);
              return date.toLocaleDateString("en-US", { month: "long" });
            })()}{" "}
            moments
          </Text>
        </View>
        {photos.length > 0 ? (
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
              onScrollBeginDrag={onScrollBeginDrag}
              onScrollEndDrag={onScrollEndDrag}
              onMomentumScrollEnd={onMomentumScrollEnd}
              scrollEventThrottle={16}
              snapToInterval={SCREEN_WIDTH - 32}
              decelerationRate="fast"
              contentContainerStyle={styles.slideshowContent}
              scrollEnabled={true}
              nestedScrollEnabled={true}
              directionalLockEnabled={true}
            />
            {/* Menu button - Top right overlay */}
            <TouchableOpacity
              style={styles.slideshowMenuButton}
              onPress={() => setShowDeleteModal(true)}
            >
              <Ionicons
                name="ellipsis-horizontal"
                size={20}
                color={Colors.text.primary}
              />
            </TouchableOpacity>
            {/* Pagination Dots - Absolute positioned above images */}
            {photos.length > 1 && (
              <View style={styles.paginationContainer}>
                {photos.map((_, index) => (
                  <View
                    key={index}
                    style={[
                      styles.paginationDot,
                      index === currentPhotoIndex && styles.paginationDotActive,
                    ]}
                  />
                ))}
              </View>
            )}
          </View>
        ) : (
          <View style={styles.emptyContainer}>
            <Ionicons
              name="camera-outline"
              size={64}
              color={Colors.border.muted}
            />
            <Text style={styles.emptyTitle}>No moments yet</Text>
            <Text style={styles.emptySubtitle}>
              Start capturing moments to see them in your recap!
            </Text>
          </View>
        )}

        {/* Friends Recaps Section */}
        {friends && friends.length > 0 && (
          <View style={styles.friendsRecapsSection}>
            <View style={styles.friendsRecapsHeader}>
              <Text style={styles.friendsRecapsTitle}>
                Friends&apos; Recaps
              </Text>
              {!loadingFriendsRecaps && (
                <Text style={styles.friendsRecapsSubtitle}>
                  {friendsRecaps.length}{" "}
                  {friendsRecaps.length === 1 ? "friend" : "friends"} shared
                </Text>
              )}
            </View>
            {loadingFriendsRecaps ? (
              <View style={styles.loadingFriendsContainer}>
                <ActivityIndicator size="small" color={Colors.text.primary} />
              </View>
            ) : friendsRecaps.length > 0 ? (
              friendsRecaps.map((recap) => (
                <View key={recap.friend.friend_id}>
                  {renderFriendRecap({ item: recap })}
                </View>
              ))
            ) : (
              <View style={styles.emptyContainer}>
                <Text style={styles.emptySubtitle}>
                  No friends have shared their recaps yet
                </Text>
              </View>
            )}
          </View>
        )}
      </ScrollView>

      {/* Delete Recap Modal */}
      <Modal
        visible={showDeleteModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowDeleteModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Delete Recap</Text>
            <Text style={styles.modalMessage}>
              Are you sure you want to delete all {photos.length}{" "}
              {photos.length === 1 ? "moment" : "moments"} from your recap? This
              action cannot be undone.
            </Text>
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonCancel]}
                onPress={() => setShowDeleteModal(false)}
                disabled={isDeleting}
              >
                <Text style={styles.modalButtonCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonDelete]}
                onPress={handleDeleteRecap}
                disabled={isDeleting}
              >
                {isDeleting ? (
                  <ActivityIndicator size="small" color={Colors.text.primary} />
                ) : (
                  <Text style={styles.modalButtonDeleteText}>Delete</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  header: {
    paddingHorizontal: 16,
    marginBottom: 16,
    paddingTop: 8,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginTop: 16,
  },
  title: {
    fontSize: 32,
    fontFamily: "InstrumentSerif_400Regular_Italic",
    fontWeight: "800",
    color: Colors.text.primary,
  },
  subtitle: {
    fontSize: 16,
    color: Colors.text.mutedDark,
    marginTop: 4,
    fontFamily: "InstrumentSerif_400Regular",
  },
  headerButtons: {
    flexDirection: "row",
    gap: 8,
  },
  headerButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.background.surface,
    justifyContent: "center",
    alignItems: "center",
  },
  headerButtonActive: {
    backgroundColor: Colors.accent.primary,
  },
  monthTabsContainer: {
    flexDirection: "row",
    marginTop: 16,
    backgroundColor: Colors.background.surface,
    borderRadius: 12,
    padding: 4,
    gap: 4,
  },
  monthTab: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  monthTabActive: {
    backgroundColor: Colors.background.card,
  },
  monthTabText: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.text.mutedDark,
    fontFamily: "InstrumentSerif_400Regular",
  },
  monthTabTextActive: {
    color: Colors.text.primary,
    fontWeight: "700",
  },
  countdownContainer: {
    marginTop: 24,
    borderRadius: 20,
    overflow: "hidden",
  },
  countdownGradient: {
    padding: 24,
    alignItems: "center",
  },
  countdownTitle: {
    fontSize: 14,
    color: Colors.text.muted,
    textTransform: "uppercase",
    letterSpacing: 2,
    marginBottom: 16,
  },
  countdownRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  countdownUnit: {
    alignItems: "center",
  },
  countdownValueContainer: {
    backgroundColor: Colors.background.card,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    minWidth: 56,
  },
  countdownValue: {
    fontSize: 28,
    fontWeight: "700",
    color: Colors.text.primary,
    textAlign: "center",
    fontVariant: ["tabular-nums"],
  },
  countdownLabel: {
    fontSize: 11,
    color: Colors.text.mutedDark,
    marginTop: 6,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  countdownSeparator: {
    fontSize: 28,
    fontWeight: "700",
    color: Colors.border.separator,
    marginHorizontal: 8,
  },
  photoCount: {
    fontSize: 14,
    color: Colors.accent.primary,
    marginTop: 20,
    fontWeight: "600",
    fontFamily: "InstrumentSerif_400Regular",
  },
  revealedContainer: {
    alignItems: "center",
    paddingVertical: 8,
  },
  revealedTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: Colors.text.primary,
    marginTop: 12,
    fontFamily: "InstrumentSerif_400Regular_Italic",
  },
  revealedSubtitle: {
    fontSize: 14,
    color: Colors.text.muted,
    marginTop: 8,
    fontFamily: "InstrumentSerif_400Regular",
  },
  slideshowWrapper: {
    position: "relative",
    marginBottom: 24,
    marginHorizontal: 16,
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
    width: "100%",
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
  hiddenPhoto: {
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  lockOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
  },
  lockOverlayBackground: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0, 0, 0, 0.9)",
  },
  slideshowMenuButton: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 32,
    height: 32,
    borderRadius: 22,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 10,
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
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 100,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 32,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.text.dark,
  },
  lockBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.background.secondary,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 4,
  },
  lockText: {
    fontSize: 12,
    color: Colors.text.primary,
    fontWeight: "600",
  },
  row: {
    gap: 8,
    marginBottom: 8,
  },
  photoWrapper: {
    width: PHOTO_SIZE,
    height: PHOTO_SIZE,
    borderRadius: 12,
    overflow: "hidden",
  },
  photo: {
    width: "100%",
    height: "100%",
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
    paddingHorizontal: 40,
    minHeight: 400,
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
  debugContainer: {
    backgroundColor: Colors.background.white,
    padding: 12,
    borderRadius: 8,
    marginTop: 16,
  },
  debugText: {
    fontSize: 12,
    color: Colors.text.mutedDark,
    fontFamily: "monospace",
  },
  friendsRecapsSection: {
    paddingHorizontal: 16,
    marginTop: 24,
    paddingBottom: 24,
  },
  friendsRecapsHeader: {
    marginBottom: 24,
  },
  friendsRecapsTitle: {
    fontSize: 24,
    fontWeight: "800",
    color: Colors.text.primary,
    marginBottom: 4,
    fontFamily: "InstrumentSerif_400Regular_Italic",
  },
  friendRecapHeaderLink: {
    marginTop: 16,
  },
  friendsRecapsSubtitle: {
    fontSize: 14,
    color: Colors.text.mutedDark,
    fontFamily: "InstrumentSerif_400Regular",
  },
  loadingFriendsContainer: {
    paddingVertical: 40,
    alignItems: "center",
  },
  friendRecapContainer: {
    backgroundColor: Colors.background.surfaceLight,
    borderRadius: 20,
    padding: 16,
    marginBottom: 20,
    shadowColor: Colors.shadow.default,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  friendRecapHeader: {
    flexDirection: "row",
    alignItems: "center",
  },
  friendAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.accent.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  friendAvatarImage: {
    width: 48,
    height: 48,
    borderRadius: 24,
  },
  friendAvatarText: {
    fontSize: 20,
    fontWeight: "700",
    color: Colors.text.primary,
  },
  friendInfo: {
    marginLeft: 12,
    flex: 1,
  },
  friendName: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.text.dark,
  },
  friendPhotoCount: {
    fontSize: 16,
    color: Colors.text.muted,
    marginTop: 2,
    fontFamily: "InstrumentSerif_400Regular",
  },
  friendSlideshowWrapper: {
    position: "relative",
    borderRadius: 24,
    overflow: "hidden",
    backgroundColor: Colors.background.black,
  },
  friendSlideshowContent: {
    paddingHorizontal: 0,
  },
  friendSlidePhotoWrapper: {
    width: SCREEN_WIDTH - 64, // Account for section padding (32) + card padding (32)
    aspectRatio: 4 / 5,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.background.black,
  },
  friendSlidePhoto: {
    width: "100%",
    height: (SCREEN_WIDTH - 64) * 1.25,
  },
  friendPaginationContainer: {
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
  friendPaginationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.overlay.white,
  },
  friendPaginationDotActive: {
    width: 24,
    backgroundColor: Colors.text.primary,
  },
  slideshowTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: Colors.text.primary,
    marginBottom: 16,
    fontFamily: "InstrumentSerif_400Regular_Italic",
  },
  slideshowTitleContainer: {
    paddingHorizontal: 16,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.7)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  modalContent: {
    backgroundColor: Colors.background.card,
    borderRadius: 24,
    padding: 24,
    width: "100%",
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: Colors.text.primary,
    marginBottom: 12,
    fontFamily: "InstrumentSerif_400Regular_Italic",
  },
  modalMessage: {
    fontSize: 16,
    color: Colors.text.secondary,
    lineHeight: 24,
    marginBottom: 24,
  },
  modalButtons: {
    flexDirection: "row",
    gap: 12,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  modalButtonCancel: {
    backgroundColor: Colors.background.surface,
    borderWidth: 2,
    borderColor: Colors.border.default,
  },
  modalButtonCancelText: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.text.dark,
  },
  modalButtonDelete: {
    backgroundColor: Colors.semantic.danger,
  },
  modalButtonDeleteText: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.text.primary,
  },
});
