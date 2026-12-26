import SettingsItem from "@/components/settings/SettingsItem";
import ScreenTitle from "@/components/ui/screen-title";
import { Colors } from "@/constants/colors";
import { Links } from "@/constants/links";
import { Fonts } from "@/constants/typography";
import { supabase } from "@/lib/supabase";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useScrollToTop } from "@react-navigation/native";
import Constants from "expo-constants";
import * as Linking from "expo-linking";
import { router } from "expo-router";
import * as Updates from "expo-updates";
import { useRef } from "react";
import { Alert, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

async function logOut() {
  try {
    await supabase.auth.signOut({ scope: "local" });
    // Clear only Supabase auth keys from AsyncStorage
    const keys = await AsyncStorage.getAllKeys();
    const supabaseKeys = keys.filter((key) => key.startsWith("supabase"));
    if (supabaseKeys.length > 0) {
      await AsyncStorage.multiRemove(supabaseKeys);
    }
    // Reload the app to reset all state
    await Updates.reloadAsync();
  } catch (error) {
    // AuthSessionMissingError is fine - user is already logged out
    console.log("Sign out:", error);
  }
}

function confirmLogOut() {
  Alert.alert("Log Out", "Are you sure you want to log out?", [
    { text: "Cancel", style: "cancel" },
    { text: "Log Out", style: "destructive", onPress: logOut },
  ]);
}

export default function SettingsScreen() {
  const scrollRef = useRef<ScrollView>(null);
  useScrollToTop(scrollRef);

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <ScrollView
        ref={scrollRef}
        style={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <ScreenTitle style={styles.header}>Settings</ScreenTitle>

        <View style={styles.section}>
          <SettingsItem
            icon="person-outline"
            label="Profile"
            onPress={() => router.push("/profile")}
          />
          <SettingsItem
            icon="mail-outline"
            label="Remove Account"
            onPress={() => Linking.openURL(Links.removeAccount)}
          />
          <SettingsItem
            icon="document-text-outline"
            label="Terms and Conditions"
            onPress={() => Linking.openURL(Links.terms)}
          />
          <SettingsItem
            icon="information-circle-outline"
            label="About Us"
            onPress={() => Linking.openURL(Links.about)}
          />
          <SettingsItem
            icon="log-out-outline"
            label="Log Out"
            onPress={confirmLogOut}
            destructive
          />
        </View>

        <View style={styles.appInfo}>
          <Text style={styles.appName}>Recap</Text>
          <Text style={styles.appVersion}>Version {Constants.expoConfig?.version}</Text>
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
    alignItems: "flex-start",
    paddingTop: 16,
    paddingBottom: 8,
  },
  section: {
    marginTop: 24,
    marginBottom: 24,
    gap: 24,
  },
  appInfo: {
    marginTop: 24,
    alignItems: "center",
    paddingBottom: 40,
  },
  appName: {
    fontSize: 18,
    fontWeight: "800",
    color: Colors.text.primary,
    fontFamily: Fonts.serifItalic,
    letterSpacing: 2,
  },
  appVersion: {
    fontSize: 12,
    color: Colors.text.secondary,
    marginTop: 4,
  },
});
