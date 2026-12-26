import { Colors } from "@/constants/colors";
import { CARD_RADIUS } from "@/constants/layout";
import { Children, Fragment, PropsWithChildren } from "react";
import { StyleSheet, View } from "react-native";

/** Card around settings rows, with a line between them. */
export default function SettingsGroup({ children }: PropsWithChildren) {
  return (
    <View style={styles.group}>
      {Children.toArray(children).map((child, index) => (
        <Fragment key={index}>
          {index > 0 && <View style={styles.separator} />}
          {child}
        </Fragment>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  group: {
    backgroundColor: Colors.background.card,
    borderRadius: CARD_RADIUS,
    borderWidth: 1,
    borderColor: Colors.border.subtle,
    overflow: "hidden",
  },
  separator: {
    height: 1,
    marginLeft: 54,
    backgroundColor: Colors.border.subtle,
  },
});
