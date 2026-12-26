import { TextStyle } from "react-native";
import { Colors } from "./colors";

/** Font families loaded in the root layout. */
export const Fonts = {
  serif: "InstrumentSerif_400Regular",
  serifItalic: "InstrumentSerif_400Regular_Italic",
} as const;

/**
 * Shared text styles. The serif has a single weight, so don't combine it
 * with `fontWeight`.
 */
export const TextStyles = {
  /** Title of a screen */
  title: {
    fontFamily: Fonts.serif,
    fontSize: 42,
    lineHeight: 48,
    color: Colors.text.primary,
  },
  /** Title of a section, sheet or empty state */
  heading: {
    fontFamily: Fonts.serifItalic,
    fontSize: 26,
    lineHeight: 32,
    color: Colors.text.primary,
  },
  /** Name of a recap */
  recapTitle: {
    fontFamily: Fonts.serif,
    fontSize: 24,
    lineHeight: 29,
    color: Colors.text.primary,
  },
  /** Name or label in a row */
  label: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.text.primary,
  },
  body: {
    fontSize: 16,
    lineHeight: 23,
    color: Colors.text.secondary,
  },
  meta: {
    fontSize: 14,
    lineHeight: 19,
    color: Colors.text.muted,
  },
} as const satisfies Record<string, TextStyle>;
