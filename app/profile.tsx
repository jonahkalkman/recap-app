import {
  EditableField,
  ReadOnlyField,
} from "@/components/profile/ProfileField";
import MonthlyRecapBrowser from "@/components/recaps/MonthlyRecapBrowser";
import { SLIDE_HEIGHT } from "@/components/recaps/PhotoSlideshow";
import Appear from "@/components/ui/appear";
import Avatar from "@/components/ui/avatar";
import BackHeader from "@/components/ui/back-header";
import Button from "@/components/ui/button";
import EmptyState from "@/components/ui/empty-state";
import LoadingView from "@/components/ui/loading-view";
import PressableScale from "@/components/ui/pressable-scale";
import Screen from "@/components/ui/screen";
import SectionHeader from "@/components/ui/section-header";
import { Colors } from "@/constants/colors";
import { CARD_RADIUS, SCREEN_PADDING } from "@/constants/layout";
import { useMonthlyRecaps } from "@/hooks/use-monthly-recaps";
import { useProfile } from "@/hooks/use-profile";
import { useSession } from "@/hooks/use-session";
import { formatCount } from "@/lib/format";
import * as Linking from "expo-linking";
import { CalendarBlank, Camera, ShareNetwork } from "phosphor-react-native";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  Share,
  StyleSheet,
  View,
} from "react-native";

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
      <Screen>
        <LoadingView />
      </Screen>
    );
  }

  return (
    <Screen>
      <BackHeader title="Profile" />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
      >
        <Appear style={styles.avatar}>
          <PressableScale
            onPress={changeAvatar}
            disabled={uploadingAvatar}
            pressedScale={0.94}
            accessibilityLabel="Change profile picture"
          >
            <Avatar
              url={profile?.avatar_url}
              name={profile?.display_name || profile?.username || "U"}
              size="large"
            />
            <View style={styles.avatarBadge}>
              {uploadingAvatar ? (
                <ActivityIndicator size="small" color={Colors.text.dark} />
              ) : (
                <Camera size={18} color={Colors.text.dark} weight="bold" />
              )}
            </View>
          </PressableScale>
        </Appear>

        <Appear index={1}>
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
        </Appear>

        <Appear index={2} style={styles.share}>
          <Button
            variant="secondary"
            title="Share Profile"
            icon={ShareNetwork}
            onPress={() => shareProfile(profile?.username)}
          />
        </Appear>

        <Appear index={3} style={styles.recaps}>
          <SectionHeader
            title="Your past recaps"
            subtitle={
              recaps.length > 0
                ? `${formatCount(recaps.length, "month")} of memories`
                : undefined
            }
          />

          {loadingRecaps ? (
            <View style={styles.recapsLoading}>
              <ActivityIndicator size="large" color={Colors.text.muted} />
            </View>
          ) : recaps.length > 0 ? (
            <MonthlyRecapBrowser {...monthlyRecaps} />
          ) : (
            <EmptyState
              icon={CalendarBlank}
              title="No past recaps yet"
              subtitle="Your recaps will appear here once they have closed"
            />
          )}
        </Appear>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: SCREEN_PADDING,
    paddingBottom: 40,
  },
  avatar: {
    alignSelf: "center",
    marginTop: 8,
    marginBottom: 24,
  },
  avatarBadge: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: Colors.background.paper,
    justifyContent: "center",
    alignItems: "center",
  },
  share: {
    marginTop: 8,
    marginBottom: 36,
  },
  recaps: {
    marginBottom: 24,
  },
  recapsLoading: {
    height: SLIDE_HEIGHT,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: CARD_RADIUS,
    backgroundColor: Colors.background.card,
  },
});
