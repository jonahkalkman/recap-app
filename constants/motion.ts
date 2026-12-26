import { Easing, FadeInDown, LinearTransition } from "react-native-reanimated";

/** Quick response to a touch. */
export const PRESS_SPRING = { damping: 18, stiffness: 320, mass: 0.4 };

/** Things that move or settle into place. */
export const SETTLE_SPRING = { damping: 15, stiffness: 150, mass: 0.8 };

/** Delay between items that appear one after the other. */
export const STAGGER = 55;

/** Items further down don't animate, or they would fade in while scrolling. */
export const MAX_STAGGERED_ITEMS = 9;

/** Fades in while moving up slightly. */
export const appearing = (delay = 0) =>
  FadeInDown.duration(420)
    .delay(delay)
    .easing(Easing.out(Easing.cubic))
    .withInitialValues({ opacity: 0, transform: [{ translateY: 16 }] });

/** Closes the gap when an item leaves a list. */
export const LIST_LAYOUT = LinearTransition.duration(280).easing(
  Easing.inOut(Easing.cubic),
);

/** Fades between the colors of a selected and unselected item. */
export const COLOR_TRANSITION = {
  transitionProperty: ["backgroundColor", "borderColor", "color", "opacity"],
  transitionDuration: "200ms",
};
