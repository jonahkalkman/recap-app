import { Colors } from "@/constants/colors";
import { ActivityIndicator, StyleSheet, View } from "react-native";

/** Spinner centered in the available space. */
export default function LoadingView({
  color = Colors.accent.primary,
}: {
  color?: string;
}) {
  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={color} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});
