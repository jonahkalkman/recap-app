import { EditableField, ReadOnlyField } from "@/components/profile/ProfileField";
import MonthlyRecapBrowser from "@/components/recaps/MonthlyRecapBrowser";
import { SLIDE_HEIGHT } from "@/components/recaps/PhotoSlideshow";
import Avatar from "@/components/ui/avatar";
import EmptyState from "@/components/ui/empty-state";
import LoadingView from "@/components/ui/loading-view";
import { Colors } from "@/constants/colors";
import { Fonts } from "@/constants/typography";
import { useMonthlyRecaps } from "@/hooks/use-monthly-recaps";
import { useProfile } from "@/hooks/use-profile";
import { useSession } from "@/hooks/use-session";
import { formatCount } from "@/lib/format";
import { Ionicons } from "@expo/vector-icons";
import * as Linking from "expo-linking";
import { router } from "expo-router";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

async function shareProfile(username: string | undefined) {
  if (!username) {
    Alert.alert("Error", "Username not found");
    return;
  }
  // Opens app/profile/[username]
  const link = Linking.createURL(`profile/${username}`);
  try {
    await Share.share({
      message: `Check out my Recap profile! Add me: @${username}\n${link}`,
      title: "Share Profile",
    });
  } catch (error) {
    console.error("Error sharing:", error);
  }
}

export default function ProfileScreen() {
  const user = useSession()?.user;
  const {
    profile,
    loading,
    uploadingAvatar,
    updateDisplayName,
    updateUsername,
    changeAvatar,
  } = useProfile(user);
  const { loading: loadingRecaps, ...monthlyRecaps } = useMonthlyRecaps(
    user?.id,
  );
  const { recaps } = monthlyRecaps;

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <LoadingView />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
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
          <View style={styles.headerSpacer} />
        </View>

        <TouchableOpacity
          onPress={changeAvatar}
          disabled={uploadingAvatar}
          style={styles.avatar}
        >
          <Avatar
            url={profile?.avatar_url}
            name={profile?.display_name || profile?.username || "U"}
            size="large"
          />
          <View style={styles.avatarBadge}>
            {uploadingAvatar ? (
              <ActivityIndicator size="small" color={Colors.text.primary} />
            ) : (
              <Ionicons name="camera" size={16} color={Colors.text.primary} />
            )}
          </View>
        </TouchableOpacity>

        <EditableField
          label="Display Name"
          value={profile?.display_name ?? ""}
          displayValue={profile?.display_name || "Not set"}
          onSave={updateDisplayName}
          inputProps={{ placeholder: "Enter display name" }}
        />
        <EditableField
          label="Username"
          value={profile?.username ?? ""}
          displayValue={`@${profile?.username ?? ""}`}
          onSave={updateUsername}
          inputProps={{
            placeholder: "Enter username",
            autoCapitalize: "none",
            autoCorrect: false,
          }}
        />
        <ReadOnlyField label="Email" value={user?.email} />

        <TouchableOpacity
          style={styles.shareButton}
          onPress={() => shareProfile(profile?.username)}
        >
          <Ionicons
            name="share-outline"
            size={20}
            color={Colors.accent.primary}
          />
          <Text style={styles.shareButtonText}>Share Profile</Text>
        </TouchableOpacity>

        <View style={styles.recaps}>
          <View style={styles.recapsHeader}>
            <Text style={styles.recapsTitle}>Your Past Recaps</Text>
            {recaps.length > 0 && (
              <Text style={styles.recapsSubtitle}>
                {formatCount(recaps.length, "month")} of memories
              </Text>
            )}
          </View>

          {loadingRecaps ? (
            <View style={styles.recapsLoading}>
              <ActivityIndicator size="small" color={Colors.accent.primary} />
            </View>
          ) : recaps.length > 0 ? (
            <MonthlyRecapBrowser {...monthlyRecaps} />
          ) : (
            <EmptyState
              icon={
                <Ionicons
                  name="calendar-outline"
                  size={48}
                  color={Colors.border.muted}
                />
              }
              title="No past recaps yet"
              subtitle="Your revealed recaps will appear here at the end of each month"
              style={styles.empty}
              titleStyle={styles.emptyTitle}
            />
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
  headerSpacer: {
    width: 40,
  },
  pageTitle: {
    fontSize: 32,
    fontWeight: "800",
    color: Colors.text.primary,
    fontFamily: Fonts.serifItalic,
  },
  avatar: {
    alignSelf: "center",
    marginBottom: 24,
  },
  avatarBadge: {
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
  shareButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 16,
    marginBottom: 24,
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
  recaps: {
    marginBottom: 24,
  },
  recapsHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  recapsTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: Colors.text.primary,
    fontFamily: Fonts.serifItalic,
  },
  recapsSubtitle: {
    fontSize: 14,
    color: Colors.text.muted,
    marginTop: 4,
    fontFamily: Fonts.serif,
  },
  recapsLoading: {
    height: SLIDE_HEIGHT,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 24,
    backgroundColor: Colors.background.surface,
  },
  empty: {
    flex: 1,
    justifyContent: "center",
    paddingVertical: 100,
  },
  emptyTitle: {
    fontFamily: Fonts.serifItalic,
  },
});
