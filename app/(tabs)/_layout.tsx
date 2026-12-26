import { HapticTab } from "@/components/haptic-tab";
import GradientBackground from "@/components/ui/gradient-background";
import { Colors } from "@/constants/colors";
import { BottomSheetModalProvider } from "@gorhom/bottom-sheet";
import { Tabs } from "expo-router";
import { GearSix, House, Icon, ImagesSquare, Users } from "phosphor-react-native";
import React from "react";
import { StyleSheet } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";

function tabIcon(IconComponent: Icon) {
  return function TabIcon({ color, focused }: { color: string; focused: boolean }) {
    return (
      <IconComponent
        size={24}
        color={color}
        weight={focused ? "fill" : "regular"}
      />
    );
  };
}

export default function TabLayout() {
  return (
    <GestureHandlerRootView style={styles.root}>
      <GradientBackground />
      <BottomSheetModalProvider>
        <Tabs
          screenOptions={{
            tabBarActiveTintColor: Colors.text.primary,
            tabBarInactiveTintColor: Colors.text.muted,
            tabBarLabelStyle: styles.label,
            headerShown: false,
            animation: "shift",
            // The background below shows while two tabs cross-fade
            sceneStyle: styles.scene,
            tabBarButton: HapticTab,
            tabBarStyle: {
              backgroundColor: Colors.background.primary,
              borderTopWidth: 1,
              borderTopColor: Colors.border.subtle,
            },
          }}
        >
          {/* Only redirects to home, so it has no tab */}
          <Tabs.Screen name="index" options={{ href: null }} />
          <Tabs.Screen
            name="home"
            options={{
              title: "Home",
              tabBarIcon: tabIcon(House),
            }}
          />
          <Tabs.Screen
            name="explore"
            options={{
              title: "Past",
              tabBarIcon: tabIcon(ImagesSquare),
            }}
          />
          <Tabs.Screen
            name="friends"
            options={{
              title: "Friends",
              tabBarIcon: tabIcon(Users),
            }}
          />
          <Tabs.Screen
            name="settings"
            options={{
              title: "Settings",
              tabBarIcon: tabIcon(GearSix),
            }}
          />
        </Tabs>
      </BottomSheetModalProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scene: { backgroundColor: "transparent" },
  label: { fontSize: 11, fontWeight: "600" },
});
