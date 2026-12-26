import { appearing, MAX_STAGGERED_ITEMS, STAGGER } from "@/constants/motion";
import { PropsWithChildren } from "react";
import { StyleProp, ViewStyle } from "react-native";
import Animated from "react-native-reanimated";

interface Props {
  /** Position in a list or screen; later items appear a little later. */
  index?: number;
  style?: StyleProp<ViewStyle>;
}

/** Fades its children in when they are first shown. */
export default function Appear({
  index = 0,
  style,
  children,
}: PropsWithChildren<Props>) {
  return (
    <Animated.View
      entering={
        index < MAX_STAGGERED_ITEMS ? appearing(index * STAGGER) : undefined
      }
      style={style}
    >
      {children}
    </Animated.View>
  );
}
