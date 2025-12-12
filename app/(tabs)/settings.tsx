import { supabase } from "@/lib/supabase";
import { Ionicons } from "@expo/vector-icons";
import { Session } from "@supabase/supabase-js";
import { LinearGradient } from "expo-linear-gradient";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface Profile {
  id: string;
  username: string;
  display_name: string | null;
  avatar_url: string | null;
}

export default function SettingsScreen() {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [displayName, setDisplayName] = useState("");

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
    });
  }, []);

  useEffect(() => {
    if (session?.user?.id) {
      fetchProfile();
    }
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

  const handleLogout = () => {
    Alert.alert("Log Out", "Are you sure you want to log out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Log Out",
        style: "destructive",
        onPress: async () => {
          await supabase.auth.signOut();
        },
      },
    ]);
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
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <Text style={styles.pageTitle}>Settings</Text>
        {/* Profile Section */}
        <LinearGradient
          colors={["#1a1a1a", "#0d0d0d"]}
          style={styles.profileGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Profile</Text>

            <View style={styles.profileCard}>
              {/* Avatar */}
              <View style={styles.avatarContainer}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>
                    {(profile?.display_name || profile?.username || "U")
                      .charAt(0)
                      .toUpperCase()}
                  </Text>
                </View>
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
                      placeholderTextColor="#888"
                      autoFocus
                    />
                    <TouchableOpacity
                      style={styles.saveButton}
                      onPress={updateDisplayName}
                      disabled={saving}
                    >
                      {saving ? (
                        <ActivityIndicator size="small" color="#fff" />
                      ) : (
                        <Ionicons name="checkmark" size={20} color="#fff" />
                      )}
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.cancelButton}
                      onPress={() => {
                        setEditingName(false);
                        setDisplayName(profile?.display_name || "");
                      }}
                    >
                      <Ionicons name="close" size={20} color="#666" />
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
                    <Ionicons name="pencil" size={18} color="#888" />
                  </TouchableOpacity>
                )}
              </View>

              {/* Username */}
              <View style={styles.fieldContainer}>
                <Text style={styles.fieldLabel}>Username</Text>
                <View style={styles.fieldRow}>
                  <Text style={styles.fieldValue}>@{profile?.username}</Text>
                </View>
              </View>

              {/* Email */}
              <View style={styles.fieldContainer}>
                <Text style={styles.fieldLabel}>Email</Text>
                <View style={styles.fieldRow}>
                  <Text style={styles.fieldValue}>{session?.user?.email}</Text>
                </View>
              </View>
            </View>
          </View>
        </LinearGradient>

        {/* Account Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account</Text>

          <TouchableOpacity style={styles.menuItem} onPress={handleLogout}>
            <View style={styles.menuItemLeft}>
              <View style={[styles.menuIcon, styles.logoutIcon]}>
                <Ionicons name="log-out-outline" size={22} color="#ff4444" />
              </View>
              <Text style={styles.logoutText}>Log Out</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#ccc" />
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
    backgroundColor: "#271417",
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
  pageTitle: {
    fontSize: 32,
    fontWeight: "800",
    color: "#fff",
    fontFamily: "InstrumentSerif_400Regular_Italic",
    marginTop: 16,
    marginBottom: 8,
  },
  section: {},
  sectionTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#fff",
    fontFamily: "InstrumentSerif_400Regular_Italic",
    marginBottom: 12,
    marginLeft: 4,
  },
  profileCard: {
    borderRadius: 20,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  avatarContainer: {
    alignItems: "center",
    marginBottom: 24,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#1DB954",
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: {
    fontSize: 32,
    fontWeight: "700",
    color: "#fff",
  },
  fieldContainer: {
    marginBottom: 16,
    width: "100%",
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#888",
    marginBottom: 6,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  fieldRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#f8f5f2",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  fieldValue: {
    fontSize: 16,
    color: "#1a1a1a",
  },
  editRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  input: {
    flex: 1,
    backgroundColor: "#f8f5f2",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: "#1a1a1a",
  },
  saveButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: "#1DB954",
    justifyContent: "center",
    alignItems: "center",
  },
  cancelButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: "#f0ebe6",
    justifyContent: "center",
    alignItems: "center",
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    shadowColor: "#000",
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
  menuIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "#f0ebe6",
    justifyContent: "center",
    alignItems: "center",
  },
  logoutIcon: {
    backgroundColor: "#ffeeee",
  },
  logoutText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#ff4444",
  },
  appInfo: {
    marginTop: 24,
    alignItems: "center",
    paddingBottom: 40,
  },
  appName: {
    fontSize: 18,
    fontWeight: "800",
    color: "#fff",
    fontFamily: "InstrumentSerif_400Regular_Italic",
    letterSpacing: 2,
  },
  appVersion: {
    fontSize: 12,
    color: "#ccc",
    marginTop: 4,
  },
  profileGradient: {
    borderRadius: 20,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
});
