import { TextStyles } from "@/constants/typography";
import { StyleProp, StyleSheet, Text, View, ViewStyle } from "react-native";

interface Props {
  title: string;
  subtitle?: string;
  style?: StyleProp<ViewStyle>;
}

export default function SectionHeader({ title, subtitle, style }: Props) {
  return (
    <View style={[styles.container, style]}>
      <Text style={TextStyles.heading}>{title}</Text>
      {subtitle ? <Text style={TextStyles.meta}>{subtitle}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 14,
  },
});
