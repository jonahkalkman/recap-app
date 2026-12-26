import { Colors } from "@/constants/colors";
import { Fonts } from "@/constants/typography";
import { StyleProp, StyleSheet, Text, TextStyle } from "react-native";

interface Props {
  title: string;
  subtitle: string;
  titleStyle?: StyleProp<TextStyle>;
  subtitleStyle?: StyleProp<TextStyle>;
}

export default function OnboardingHeading({
  title,
  subtitle,
  titleStyle,
  subtitleStyle,
}: Props) {
  return (
    <>
      <Text style={[styles.title, titleStyle]}>{title}</Text>
      <Text style={[styles.subtitle, subtitleStyle]}>{subtitle}</Text>
    </>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: 34,
    fontWeight: "900",
    fontFamily: Fonts.serifItalic,
    color: Colors.text.primary,
    letterSpacing: 2,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 18,
    color: Colors.text.secondary,
    textAlign: "center",
    fontWeight: "300",
    lineHeight: 24,
  },
});
