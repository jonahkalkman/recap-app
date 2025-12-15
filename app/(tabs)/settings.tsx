import { Colors } from "@/constants/colors";
import { supabase } from "@/lib/supabase";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useScrollToTop } from "@react-navigation/native";
import * as Linking from "expo-linking";
import { router } from "expo-router";
import * as Updates from "expo-updates";
import { useRef } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function SettingsScreen() {
  const scrollRef = useRef<ScrollView>(null);

  useScrollToTop(scrollRef);
  const handleLogout = () => {
    Alert.alert("Log Out", "Are you sure you want to log out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Log Out",
        style: "destructive",
        onPress: async () => {
          try {
            // Sign out from Supabase
            await supabase.auth.signOut({ scope: "local" });
            // Clear only Supabase auth keys from AsyncStorage
            const keys = await AsyncStorage.getAllKeys();
            const supabaseKeys = keys.filter((key) =>
              key.startsWith("supabase")
            );
            if (supabaseKeys.length > 0) {
              await AsyncStorage.multiRemove(supabaseKeys);
            }
            // Reload the app to reset all state
            await Updates.reloadAsync();
          } catch (err) {
            // AuthSessionMissingError is fine - user is already logged out
            console.log("Sign out:", err);
          }
        },
      },
    ]);
  };

  const handleRemoveAccount = () => {
    Linking.openURL("mailto:info@getrecap.app?subject=Account Removal Request");
  };

  const handleTermsAndConditions = () => {
    // TODO: Add Terms and Conditions URL
    Alert.alert(
      "Terms and Conditions",
      "Terms and Conditions page coming soon."
    );
  };

  const handleAboutUs = () => {
    // TODO: Add About Us URL
    Alert.alert("About Us", "About Us page coming soon.");
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <ScrollView
        ref={scrollRef}
        style={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <Text style={styles.pageTitle}>Settings</Text>

        {/* Support & Legal Section */}
        <View style={styles.section}>
          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => router.push("/profile")}
          >
            <View style={styles.menuItemLeft}>
              <View style={styles.menuIcon}>
                <Ionicons
                  name="person-outline"
                  size={22}
                  color={Colors.background.primary}
                />
              </View>
              <Text style={styles.menuItemText}>Profile</Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={20}
              color={Colors.text.secondary}
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.menuItem}
            onPress={handleRemoveAccount}
          >
            <View style={styles.menuItemLeft}>
              <View style={styles.menuIcon}>
                <Ionicons
                  name="mail-outline"
                  size={22}
                  color={Colors.background.primary}
                />
              </View>
              <Text style={styles.menuItemText}>Remove Account</Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={20}
              color={Colors.text.secondary}
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.menuItem}
            onPress={handleTermsAndConditions}
          >
            <View style={styles.menuItemLeft}>
              <View style={styles.menuIcon}>
                <Ionicons
                  name="document-text-outline"
                  size={22}
                  color={Colors.background.primary}
                />
              </View>
              <Text style={styles.menuItemText}>Terms and Conditions</Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={20}
              color={Colors.text.secondary}
            />
          </TouchableOpacity>
          <TouchableOpacity style={styles.menuItem} onPress={handleAboutUs}>
            <View style={styles.menuItemLeft}>
              <View style={styles.menuIcon}>
                <Ionicons
                  name="information-circle-outline"
                  size={22}
                  color={Colors.background.primary}
                />
              </View>
              <Text style={styles.menuItemText}>About Us</Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={20}
              color={Colors.text.secondary}
            />
          </TouchableOpacity>
          <TouchableOpacity style={styles.menuItem} onPress={handleLogout}>
            <View style={styles.menuItemLeft}>
              <View style={[styles.menuIcon, styles.logoutIcon]}>
                <Ionicons
                  name="log-out-outline"
                  size={22}
                  color={Colors.semantic.danger}
                />
              </View>
              <Text style={styles.logoutText}>Log Out</Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={20}
              color={Colors.text.secondary}
            />
          </TouchableOpacity>
        </View>

        {/* App Info */}
        <View style={styles.appInfo}>
          <Text style={styles.appName}>RECAP</Text>
          <Text style={styles.appVersion}>Version 1.0.0</Text>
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
  pageTitle: {
    fontSize: 32,
    fontWeight: "800",
    color: Colors.text.primary,
    fontFamily: "InstrumentSerif_400Regular_Italic",
    marginTop: 16,
    marginBottom: 8,
  },
  section: {
    marginTop: 24,
    marginBottom: 24,
    gap: 24,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.text.primary,
    fontFamily: "InstrumentSerif_400Regular_Italic",
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: 16,
    shadowColor: Colors.shadow.default,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  menuItemLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  menuItemText: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.text.primary,
  },
  menuIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: Colors.background.surface,
    justifyContent: "center",
    alignItems: "center",
  },
  logoutIcon: {
    backgroundColor: Colors.semantic.dangerBackground,
  },
  logoutText: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.semantic.danger,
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
    fontFamily: "InstrumentSerif_400Regular_Italic",
    letterSpacing: 2,
  },
  appVersion: {
    fontSize: 12,
    color: Colors.text.secondary,
    marginTop: 4,
  },
});
