import { Colors } from "@/constants/colors";
import { PropsWithChildren } from "react";
import { StyleSheet, View } from "react-native";
import { Edge, SafeAreaView } from "react-native-safe-area-context";
import GradientBackground from "./gradient-background";

/** Background and safe area shared by every screen. */
export default function Screen({
  edges = ["top"],
  children,
}: PropsWithChildren<{ edges?: Edge[] }>) {
  return (
    <View style={styles.container}>
      <GradientBackground />
      <SafeAreaView style={styles.safeArea} edges={edges}>
        {children}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.primary,
  },
  safeArea: {
    flex: 1,
  },
});
