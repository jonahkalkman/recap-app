import { HapticTab } from "@/components/haptic-tab";
import { Colors } from "@/constants/colors";
import { BottomSheetModalProvider } from "@gorhom/bottom-sheet";
import { Tabs } from "expo-router";
import { GearSix, House, Lightning, Users } from "phosphor-react-native";
import React from "react";
import { StyleSheet } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";

export default function TabLayout() {
  return (
    <GestureHandlerRootView style={styles.root}>
      <BottomSheetModalProvider>
        <Tabs
          screenOptions={{
            tabBarActiveTintColor: Colors.tabBar.activeTint,
            tabBarInactiveTintColor: Colors.tabBar.inactiveTint,
            tabBarShowLabel: false,
            headerShown: false,
            tabBarButton: HapticTab,
            tabBarStyle: {
              backgroundColor: Colors.tabBar.background,
              borderTopWidth: 2,
              borderTopColor: Colors.tabBar.inactiveTint,
            },
          }}
        >
          {/* Only redirects to home, so it has no tab */}
          <Tabs.Screen name="index" options={{ href: null }} />
          <Tabs.Screen
            name="home"
            options={{
              title: "Home",
              tabBarIcon: ({ color, size }) => (
                <House size={size} color={color} />
              ),
            }}
          />
          <Tabs.Screen
            name="explore"
            options={{
              title: "Past",
              tabBarIcon: ({ color, size }) => (
                <Lightning size={size} color={color} />
              ),
            }}
          />
          <Tabs.Screen
            name="friends"
            options={{
              title: "Friends",
              tabBarIcon: ({ color, size }) => (
                <Users size={size} color={color} />
              ),
            }}
          />
          <Tabs.Screen
            name="settings"
            options={{
              title: "Settings",
              tabBarIcon: ({ color, size }) => (
                <GearSix size={size} color={color} />
              ),
            }}
          />
        </Tabs>
      </BottomSheetModalProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});
