import { Colors } from "@/constants/colors";
import { TextStyles } from "@/constants/typography";
import { Icon } from "phosphor-react-native";
import { StyleSheet, Text, View } from "react-native";
import Appear from "./appear";

interface Props {
  icon: Icon;
  title: string;
  subtitle: string;
}

export default function EmptyState({
  icon: IconComponent,
  title,
  subtitle,
}: Props) {
  return (
    <Appear style={styles.container}>
      <View style={styles.icon}>
        <IconComponent size={30} color={Colors.text.primary} weight="duotone" />
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
    </Appear>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    paddingVertical: 64,
    paddingHorizontal: 32,
    gap: 6,
  },
  icon: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: Colors.background.card,
    borderWidth: 1,
    borderColor: Colors.border.subtle,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  title: {
    ...TextStyles.heading,
    textAlign: "center",
  },
  subtitle: {
    ...TextStyles.meta,
    textAlign: "center",
  },
});
