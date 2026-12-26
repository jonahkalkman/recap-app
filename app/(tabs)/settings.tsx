import SettingsGroup from "@/components/settings/SettingsGroup";
import SettingsItem from "@/components/settings/SettingsItem";
import Appear from "@/components/ui/appear";
import Screen from "@/components/ui/screen";
import ScreenTitle from "@/components/ui/screen-title";
import { SCREEN_PADDING } from "@/constants/layout";
import { Links } from "@/constants/links";
import { TextStyles } from "@/constants/typography";
import { supabase } from "@/lib/supabase";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useScrollToTop } from "@react-navigation/native";
import Constants from "expo-constants";
import * as Linking from "expo-linking";
import { router } from "expo-router";
import * as Updates from "expo-updates";
import {
  FileText,
  Info,
  SignOut,
  User,
  UserMinus,
} from "phosphor-react-native";
import { useRef } from "react";
import { Alert, ScrollView, StyleSheet, Text, View } from "react-native";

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
    <Screen>
      <ScrollView ref={scrollRef} showsVerticalScrollIndicator={false}>
        <ScreenTitle>Settings</ScreenTitle>

        <View style={styles.groups}>
          <Appear index={0}>
            <SettingsGroup>
              <SettingsItem
                icon={User}
                label="Profile"
                onPress={() => router.push("/profile")}
              />
            </SettingsGroup>
          </Appear>
          <Appear index={1}>
            <SettingsGroup>
              <SettingsItem
                icon={Info}
                label="About Us"
                onPress={() => Linking.openURL(Links.about)}
              />
              <SettingsItem
                icon={FileText}
                label="Terms and Conditions"
                onPress={() => Linking.openURL(Links.terms)}
              />
            </SettingsGroup>
          </Appear>
          <Appear index={2}>
            <SettingsGroup>
              <SettingsItem
                icon={UserMinus}
                label="Remove Account"
                onPress={() => Linking.openURL(Links.removeAccount)}
              />
              <SettingsItem
                icon={SignOut}
                label="Log Out"
                onPress={confirmLogOut}
                destructive
              />
            </SettingsGroup>
          </Appear>
        </View>

        <Appear index={3} style={styles.appInfo}>
          <Text style={TextStyles.heading}>Recap</Text>
          <Text style={TextStyles.meta}>
            Version {Constants.expoConfig?.version}
          </Text>
        </Appear>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  groups: {
    paddingHorizontal: SCREEN_PADDING,
    gap: 16,
  },
  appInfo: {
    marginTop: 40,
    alignItems: "center",
    paddingBottom: 40,
  },
});
