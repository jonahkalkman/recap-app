import { Colors } from "@/constants/colors";
import { TextStyles } from "@/constants/typography";
import { useRouter } from "expo-router";
import { ArrowLeft } from "phosphor-react-native";
import { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";
import IconButton from "./icon-button";

interface Props {
  title: string;
  subtitle?: string;
  /** Button on the right side. */
  action?: ReactNode;
}

/** Header with a back button and a centered title. */
export default function BackHeader({ title, subtitle, action }: Props) {
  const router = useRouter();
  return (
    <View style={styles.header}>
      <IconButton
        icon={ArrowLeft}
        label="Go back"
        onPress={() => router.back()}
      />
      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      <View style={styles.action}>{action}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 12,
  },
  content: {
    flex: 1,
    alignItems: "center",
  },
  title: {
    ...TextStyles.recapTitle,
    fontSize: 26,
    lineHeight: 31,
  },
  subtitle: {
    fontSize: 13,
    color: Colors.text.muted,
  },
  action: {
    width: 44,
    height: 44,
  },
});
