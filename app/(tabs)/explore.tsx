import { FriendRecap, useFriends } from "@/hooks/use-friends";
import { supabase } from "@/lib/supabase";
import { Ionicons } from "@expo/vector-icons";
import { Session } from "@supabase/supabase-js";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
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
  // #region agent log
  fetch("http://127.0.0.1:7242/ingest/e3cc1c57-319b-41d9-bd9e-95cec54498a7", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      location: "explore.tsx:37",
      message: "DashboardScreen render",
      data: {},
      timestamp: Date.now(),
      sessionId: "debug-session",
      runId: "run1",
      hypothesisId: "F",
    }),
  }).catch(() => {});
  // #endregion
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
  const flatListRef = useRef<FlatList>(null);
  const scrollViewRef = useRef<ScrollView>(null);
  const friendFlatListRefs = useRef<Record<string, FlatList>>({});

  const { getFriendsRecaps, friends } = useFriends(session?.user?.id);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
    });
  }, []);

  // Countdown timer
  useEffect(() => {
    const calculateTimeLeft = () => {
      const now = new Date();
      const endOfMonth = new Date(
        now.getFullYear(),
        now.getMonth() + 1,
        0,
        23,
        59,
        59,
        999
      );
      const difference = endOfMonth.getTime() - now.getTime();

      if (difference <= 0) {
        setIsRevealed(true);
        return { days: 0, hours: 0, minutes: 0, seconds: 0 };
      }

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
  }, []);

  const fetchPhotos = useCallback(
    async (isRefresh = false) => {
      if (!session?.user?.id) return;

      try {
        const { data, error } = await supabase.storage
          .from("photos")
          .list(session.user.id, {
            sortBy: { column: "created_at", order: "desc" },
          });

        if (error) {
          console.error("Error fetching photos:", error);
          return;
        }

        if (data) {
          const photoUrlsPromises = data
            .filter((file) => file.name !== ".emptyFolderPlaceholder")
            .map(async (file) => {
              const { data: signedUrlData, error: urlError } =
                await supabase.storage
                  .from("photos")
                  .createSignedUrl(
                    `${session.user.id}/${file.name}`,
                    60 * 60 * 24 * 7
                  ); // 7 days

              if (urlError) {
                console.error("Error creating signed URL:", urlError);
                return null;
              }

              return {
                name: file.name,
                url: signedUrlData.signedUrl,
                created_at: file.created_at || "",
              };
            });

          const photoUrls = (await Promise.all(photoUrlsPromises)).filter(
            (p): p is PhotoItem => p !== null
          );

          setPhotos(photoUrls);
        }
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
    [session]
  );

  useEffect(() => {
    // #region agent log
    fetch("http://127.0.0.1:7242/ingest/e3cc1c57-319b-41d9-bd9e-95cec54498a7", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        location: "explore.tsx:144",
        message: "useEffect for fetchPhotos triggered",
        data: { hasSession: !!session, fetchPhotosRef: typeof fetchPhotos },
        timestamp: Date.now(),
        sessionId: "debug-session",
        runId: "run1",
        hypothesisId: "B",
      }),
    }).catch(() => {});
    // #endregion
    if (session) {
      fetchPhotos();
    }
  }, [session, fetchPhotos]);

  // Fetch friends' recaps when month is revealed
  useEffect(() => {
    // #region agent log
    fetch("http://127.0.0.1:7242/ingest/e3cc1c57-319b-41d9-bd9e-95cec54498a7", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        location: "explore.tsx:151",
        message: "useEffect for friends recaps triggered",
        data: {
          isRevealed,
          hasSession: !!session,
          friendsCount: friends?.length || 0,
        },
        timestamp: Date.now(),
        sessionId: "debug-session",
        runId: "run1",
        hypothesisId: "A",
      }),
    }).catch(() => {});
    // #endregion
    const fetchFriendsRecaps = async () => {
      if (isRevealed && session) {
        setLoadingFriendsRecaps(true);
        try {
          const recaps = await getFriendsRecaps();
          // #region agent log
          fetch(
            "http://127.0.0.1:7242/ingest/e3cc1c57-319b-41d9-bd9e-95cec54498a7",
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                location: "explore.tsx:157",
                message: "Friends recaps fetched",
                data: { recapsCount: recaps.length },
                timestamp: Date.now(),
                sessionId: "debug-session",
                runId: "run1",
                hypothesisId: "A",
              }),
            }
          ).catch(() => {});
          // #endregion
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
  }, [isRevealed, session, friends?.length]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchPhotos(true);
    if (isRevealed && session) {
      const recaps = await getFriendsRecaps();
      setFriendsRecaps(recaps);
    }
    setRefreshing(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fetchPhotos, isRevealed, session]);

  const getCurrentMonth = () => {
    return new Date().toLocaleDateString("en-US", {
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

  const renderPhoto = ({ item, index }: { item: PhotoItem; index: number }) => {
    console.log("Rendering photo:", {
      index,
      isRevealed,
      hasUrl: !!item.url,
      url: item.url?.substring(0, 50),
    });
    return (
      <View style={styles.slidePhotoWrapper}>
        {isRevealed ? (
          <Image
            source={{ uri: item.url }}
            style={styles.slidePhoto}
            contentFit="cover"
            onError={(error) =>
              console.log("Image load error:", error, item.url)
            }
            onLoad={() => console.log("Image loaded successfully:", index)}
          />
        ) : (
          <View style={styles.hiddenPhoto}>
            <LinearGradient
              colors={["#2a2a2a", "#1a1a1a"]}
              style={StyleSheet.absoluteFill}
            />
            <Ionicons name="eye-off" size={48} color="#4a4a4a" />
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
    item: { name: string; url: string };
  }) => {
    return (
      <View style={styles.friendSlidePhotoWrapper}>
        <Image
          source={{ uri: photo.url }}
          style={styles.friendSlidePhoto}
          contentFit="cover"
        />
      </View>
    );
  };

  const onFriendScroll =
    (friendId: string) => (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const slideSize = SCREEN_WIDTH - 32;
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
    const currentIndex = friendPhotoIndices[friendId] || 0;

    return (
      <View style={styles.friendRecapContainer}>
        <View style={styles.friendRecapHeader}>
          <View style={styles.friendAvatar}>
            <Text style={styles.friendAvatarText}>
              {friendName.charAt(0).toUpperCase()}
            </Text>
          </View>
          <View style={styles.friendInfo}>
            <Text style={styles.friendName}>{friendName}</Text>
            <Text style={styles.friendPhotoCount}>
              {item.photoCount} {item.photoCount === 1 ? "moment" : "moments"}
            </Text>
          </View>
        </View>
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
            snapToInterval={SCREEN_WIDTH - 32}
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
      </View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#1DB954" />
        </View>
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
            tintColor="#1DB954"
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
              <TouchableOpacity
                style={[
                  styles.headerButton,
                  isRevealed && styles.headerButtonActive,
                ]}
                onPress={() => setIsRevealed(!isRevealed)}
              >
                <Ionicons
                  name="eye"
                  size={22}
                  color={isRevealed ? "#fff" : "#1DB954"}
                />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.headerButton}
                onPress={() => router.push("/friends")}
              >
                <Ionicons name="people" size={22} color="#1DB954" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Countdown Section */}
          <View style={styles.countdownContainer}>
            <LinearGradient
              colors={["#1a1a1a", "#0d0d0d"]}
              style={styles.countdownGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              {isRevealed ? (
                <View style={styles.revealedContainer}>
                  <Ionicons name="sparkles" size={32} color="#f0ebe6" />
                  <Text style={styles.revealedTitle}>Recap Revealed!</Text>
                  <Text style={styles.revealedSubtitle}>
                    Your {photos.length} moments from this month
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
            {
              // current month
              new Date().toLocaleDateString("en-US", { month: "long" })
            }{" "}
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
            {/* Pagination Dots - Absolute positioned above images */}
            {isRevealed && photos.length > 1 && (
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
            <Ionicons name="camera-outline" size={64} color="#4a4a4a" />
            <Text style={styles.emptyTitle}>No moments yet</Text>
            <Text style={styles.emptySubtitle}>
              Start capturing moments to see them in your recap!
            </Text>
          </View>
        )}

        {/* Friends Recaps Section */}
        {isRevealed && friendsRecaps.length > 0 && (
          <View style={styles.friendsRecapsSection}>
            <View style={styles.friendsRecapsHeader}>
              <Text style={styles.friendsRecapsTitle}>
                Friends&apos; Recaps
              </Text>
              <Text style={styles.friendsRecapsSubtitle}>
                {friendsRecaps.length}{" "}
                {friendsRecaps.length === 1 ? "friend" : "friends"} shared
              </Text>
            </View>
            {loadingFriendsRecaps ? (
              <View style={styles.loadingFriendsContainer}>
                <ActivityIndicator size="small" color="#fff" />
              </View>
            ) : (
              friendsRecaps.map((recap) => (
                <View key={recap.friend.friend_id}>
                  {renderFriendRecap({ item: recap })}
                </View>
              ))
            )}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#271417",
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
    color: "#fff",
  },
  subtitle: {
    fontSize: 16,
    color: "#666",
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
    backgroundColor: "#f0ebe6",
    justifyContent: "center",
    alignItems: "center",
  },
  headerButtonActive: {
    backgroundColor: "#1DB954",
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
    color: "#888",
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
    backgroundColor: "#2a2a2a",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    minWidth: 56,
  },
  countdownValue: {
    fontSize: 28,
    fontWeight: "700",
    color: "#fff",
    textAlign: "center",
    fontVariant: ["tabular-nums"],
  },
  countdownLabel: {
    fontSize: 11,
    color: "#666",
    marginTop: 6,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  countdownSeparator: {
    fontSize: 28,
    fontWeight: "700",
    color: "#444",
    marginHorizontal: 8,
  },
  photoCount: {
    fontSize: 14,
    color: "#1DB954",
    marginTop: 20,
    fontWeight: "600",
  },
  revealedContainer: {
    alignItems: "center",
    paddingVertical: 8,
  },
  revealedTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: "#fff",
    marginTop: 12,
    fontFamily: "InstrumentSerif_400Regular_Italic",
  },
  revealedSubtitle: {
    fontSize: 14,
    color: "#888",
    marginTop: 8,
    fontFamily: "InstrumentSerif_400Regular",
  },
  slideshowWrapper: {
    position: "relative",
    marginBottom: 24,
    marginHorizontal: 16,
    borderRadius: 24,
    overflow: "hidden",
    backgroundColor: "#000",
  },
  slideshowContent: {
    paddingHorizontal: 0,
  },
  slidePhotoWrapper: {
    width: SCREEN_WIDTH - 32,
    aspectRatio: 4 / 5,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#000",
  },
  slidePhoto: {
    width: SCREEN_WIDTH - 32,
    height: (SCREEN_WIDTH - 32) * 1.25,
  },
  hiddenPhoto: {
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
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
    backgroundColor: "#4a4a4a",
  },
  paginationDotActive: {
    width: 24,
    backgroundColor: "#1DB954",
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
    color: "#1a1a1a",
  },
  lockBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1a1a1a",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 4,
  },
  lockText: {
    fontSize: 12,
    color: "#fff",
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
    color: "#fff",
    marginTop: 16,
    fontFamily: "InstrumentSerif_400Regular_Italic",
  },
  emptySubtitle: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
    marginTop: 8,
    lineHeight: 20,
  },
  debugContainer: {
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 8,
    marginTop: 16,
  },
  debugText: {
    fontSize: 12,
    color: "#666",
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
    color: "#fff",
    marginBottom: 4,
    fontFamily: "InstrumentSerif_400Regular_Italic",
  },
  friendsRecapsSubtitle: {
    fontSize: 14,
    color: "#666",
    fontFamily: "InstrumentSerif_400Regular",
  },
  loadingFriendsContainer: {
    paddingVertical: 40,
    alignItems: "center",
  },
  friendRecapContainer: {
    backgroundColor: "#FDF8F3",
    borderRadius: 20,
    padding: 16,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  friendRecapHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  friendAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#1DB954",
    justifyContent: "center",
    alignItems: "center",
  },
  friendAvatarText: {
    fontSize: 20,
    fontWeight: "700",
    color: "#fff",
  },
  friendInfo: {
    marginLeft: 12,
    flex: 1,
  },
  friendName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1a1a1a",
  },
  friendPhotoCount: {
    fontSize: 12,
    color: "#888",
    marginTop: 2,
  },
  friendSlideshowWrapper: {
    position: "relative",
    marginHorizontal: -16,
    borderRadius: 24,
    overflow: "hidden",
    backgroundColor: "#000",
  },
  friendSlideshowContent: {
    paddingHorizontal: 0,
  },
  friendSlidePhotoWrapper: {
    width: SCREEN_WIDTH - 32,
    aspectRatio: 4 / 5,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#000",
  },
  friendSlidePhoto: {
    width: SCREEN_WIDTH - 32,
    height: (SCREEN_WIDTH - 32) * 1.25,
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
    backgroundColor: "rgba(255, 255, 255, 0.4)",
  },
  friendPaginationDotActive: {
    width: 24,
    backgroundColor: "#fff",
  },
  slideshowTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: "#fff",
    marginBottom: 16,
    fontFamily: "InstrumentSerif_400Regular_Italic",
  },
  slideshowTitleContainer: {
    paddingHorizontal: 16,
  },
});
