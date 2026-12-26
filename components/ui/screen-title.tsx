import { SCREEN_PADDING } from "@/constants/layout";
import { TextStyles } from "@/constants/typography";
import { StyleSheet, Text } from "react-native";

/** Title at the top of a tab screen. */
export default function ScreenTitle({ children }: { children: string }) {
  return <Text style={styles.title}>{children}</Text>;
}

const styles = StyleSheet.create({
  title: {
    ...TextStyles.title,
    paddingHorizontal: SCREEN_PADDING,
    paddingTop: 12,
    paddingBottom: 16,
  },
});
