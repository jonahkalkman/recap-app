import { Colors } from "@/constants/colors";
import { supabase } from "@/lib/supabase";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  NativeScrollEvent,
  NativeSyntheticEvent,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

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

export default function FriendDetailsScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const friendId = params.friendId as string;
  const friendName = params.friendName as string;
  const friendUsername = params.friendUsername as string;

  const [recaps, setRecaps] = useState<RecapMonth[]>([]);
  const [selectedRecap, setSelectedRecap] = useState<RecapMonth | null>(null);
  const [photos, setPhotos] = useState<PhotoItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingPhotos, setLoadingPhotos] = useState(false);
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);
  const [friendAvatarUrl, setFriendAvatarUrl] = useState<string | null>(null);
  const flatListRef = useRef<FlatList>(null);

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

  // Check if a recap should be revealed (past months only)
  const isRecapRevealed = (month: number, year: number) => {
    const now = new Date();
    const currentMonth = now.getMonth() + 1;
    const currentYear = now.getFullYear();

    // Past years are always revealed
    if (year < currentYear) return true;
    // Current year: only past months are revealed
    if (year === currentYear && month < currentMonth) return true;
    return false;
  };

  // Fetch friend's profile including avatar
  const fetchFriendProfile = useCallback(async () => {
    if (!friendId) return;

    try {
      const { data: profileData, error: profileError } = await supabase
        .from("profiles")
        .select("avatar_url")
        .eq("id", friendId)
        .single();

      if (!profileError && profileData) {
        setFriendAvatarUrl(profileData.avatar_url);
      }
    } catch (error) {
      console.error("Error fetching friend profile:", error);
    }
  }, [friendId]);

  // Fetch all revealed recaps for this friend
  const fetchRecaps = useCallback(async () => {
    if (!friendId) return;

    try {
      // Fetch all recaps for this friend
      const { data: recapsData, error: recapsError } = await supabase
        .from("recaps")
        .select("id, month, year")
        .eq("user_id", friendId)
        .order("year", { ascending: false })
        .order("month", { ascending: false });

      if (recapsError) {
        console.error("Error fetching recaps:", recapsError);
        setLoading(false);
        return;
      }

      if (!recapsData || recapsData.length === 0) {
        setRecaps([]);
        setLoading(false);
        return;
      }

      // Filter to only revealed recaps and get photo counts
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

      // Filter out recaps with no photos
      const recapsWithPhotos = recapsWithCounts.filter((r) => r.photoCount > 0);
      setRecaps(recapsWithPhotos);

      // Auto-select the most recent recap if available
      if (recapsWithPhotos.length > 0) {
        setSelectedRecap(recapsWithPhotos[0]);
      }
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  }, [friendId]);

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

      // Get signed URLs for each photo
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

  useEffect(() => {
    if (friendId) {
      fetchFriendProfile();
      fetchRecaps();
    }
  }, [friendId, fetchFriendProfile, fetchRecaps]);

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

  const onScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const slideSize = SCREEN_WIDTH - 32;
    const index = Math.round(event.nativeEvent.contentOffset.x / slideSize);
    setCurrentPhotoIndex(index);
  };

  const renderPhoto = ({ item }: { item: PhotoItem }) => {
    return (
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
  };

  const displayName = friendName || friendUsername || "Friend";
  const username = friendUsername || "";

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
      <SafeAreaView style={styles.container} edges={["top"]}>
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
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons name="chevron-back" size={28} color={Colors.text.primary} />
        </TouchableOpacity>
        <View style={styles.headerInfo}>
          {friendAvatarUrl ? (
            <Image
              source={{ uri: friendAvatarUrl }}
              style={styles.avatarImage}
              contentFit="cover"
            />
          ) : (
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {displayName.charAt(0).toUpperCase()}
              </Text>
            </View>
          )}
          <View style={styles.headerText}>
            <Text style={styles.headerTitle}>{displayName}</Text>
            {username && <Text style={styles.headerSubtitle}>@{username}</Text>}
          </View>
        </View>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Recaps Overview */}
        {recaps.length > 0 ? (
          <>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Past Recaps</Text>
              <Text style={styles.sectionSubtitle}>
                {recaps.length} {recaps.length === 1 ? "month" : "months"}{" "}
                shared
              </Text>
            </View>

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

            {/* Photos Slideshow */}
            {loadingPhotos ? (
              <View style={styles.photosLoadingContainer}>
                <ActivityIndicator size="large" color={Colors.accent.primary} />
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
          <View style={styles.emptyContainer}>
            <Ionicons
              name="calendar-outline"
              size={64}
              color={Colors.border.muted}
            />
            <Text style={styles.emptyTitle}>No recaps yet</Text>
            <Text style={styles.emptySubtitle}>
              {displayName} hasn&apos;t had any revealed recaps yet
            </Text>
          </View>
        )}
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  headerInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    marginLeft: 8,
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
  headerText: {
    marginLeft: 12,
    flex: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: Colors.text.primary,
  },
  headerSubtitle: {
    fontSize: 14,
    color: Colors.text.muted,
    marginTop: 2,
  },
  headerSpacer: {
    width: 40,
  },
  sectionHeader: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: Colors.text.primary,
    fontFamily: "InstrumentSerif_400Regular_Italic",
  },
  sectionSubtitle: {
    fontSize: 14,
    color: Colors.text.muted,
    marginTop: 4,
    fontFamily: "InstrumentSerif_400Regular",
  },
  recapsList: {
    marginBottom: 24,
  },
  recapsListContent: {
    paddingHorizontal: 16,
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
    paddingHorizontal: 16,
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
    marginHorizontal: 16,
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
});
