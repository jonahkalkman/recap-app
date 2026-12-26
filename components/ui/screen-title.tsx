import { Colors } from "@/constants/colors";
import { Fonts } from "@/constants/typography";
import { StyleProp, StyleSheet, Text, View, ViewStyle } from "react-native";

/** Title at the top of a tab screen. */
export default function ScreenTitle({
  children,
  style,
}: {
  children: string;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[styles.container, style]}>
      <Text style={styles.title}>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    paddingTop: 20,
    paddingBottom: 16,
  },
  title: {
    fontSize: 34,
    fontFamily: Fonts.serif,
    color: Colors.text.subtle,
  },
});
