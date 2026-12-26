import Appear from "@/components/ui/appear";
import { TextStyles } from "@/constants/typography";
import { StyleSheet, Text } from "react-native";

interface Props {
  title: string;
  subtitle: string;
}

export default function OnboardingHeading({ title, subtitle }: Props) {
  return (
    <Appear>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
    </Appear>
  );
}

const styles = StyleSheet.create({
  title: {
    ...TextStyles.title,
    fontSize: 46,
    lineHeight: 52,
    textAlign: "center",
    marginBottom: 8,
  },
  subtitle: {
    ...TextStyles.body,
    fontSize: 17,
    textAlign: "center",
  },
});
