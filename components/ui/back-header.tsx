import { Colors } from "@/constants/colors";
import { useRouter } from "expo-router";
import { ArrowLeft } from "phosphor-react-native";
import { PropsWithChildren } from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";

/** Header with a back button and centered content. */
export default function BackHeader({ children }: PropsWithChildren) {
  const router = useRouter();
  return (
    <View style={styles.header}>
      <TouchableOpacity
        style={styles.side}
        onPress={() => router.back()}
        activeOpacity={0.7}
      >
        <ArrowLeft size={24} color={Colors.text.primary} />
      </TouchableOpacity>
      <View style={styles.content}>{children}</View>
      <View style={styles.side} />
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  side: {
    width: 44,
    height: 44,
    justifyContent: "center",
    alignItems: "center",
  },
  content: {
    flex: 1,
    alignItems: "center",
  },
});
