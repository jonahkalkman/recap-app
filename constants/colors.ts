/**
 * Color palette of the app: a warm darkroom with cream photo paper.
 *
 * Cream marks what you can press or have selected. Green is kept for things
 * that are open or accepted, so it always means the same.
 */
export const Colors = {
  background: {
    /** Bottom of the screen gradient, also used by the tab bar */
    primary: "#140a0c",
    /** Bottom sheets where glass is not available */
    sheet: "rgba(35, 20, 23, 0.97)",
    /** Cards, rows and text fields */
    card: "#2c1a1e",
    /** Controls on top of cards and sheets */
    elevated: "#402a2f",
    /** Photo paper, primary buttons and selected items */
    paper: "#f8f1e7",
    black: "#000",
    white: "#fff",
  },

  text: {
    primary: "#f8f1e7",
    secondary: "#d6c8bf",
    /** Metadata, placeholders and inactive items */
    muted: "#a8958f",
    /** Text and icons on paper */
    dark: "#1d0f12",
    /** Secondary text on paper */
    darkMuted: "#6d5a55",
    black: "#000",
  },

  accent: {
    /** Open recaps and accepted friends */
    primary: "#2fc46a",
    /** Avatars without a picture */
    wine: "#7c2f3c",
    link: "#0a7ea4",
  },

  semantic: {
    danger: "#ff7a6e",
  },

  border: {
    /** Hairline around cards and sheets */
    subtle: "rgba(248, 241, 231, 0.1)",
    /** Outline of secondary buttons */
    strong: "rgba(248, 241, 231, 0.24)",
  },

  icon: {
    muted: "#a8958f",
    default: "#687076",
  },

  overlay: {
    dark: "rgba(20, 10, 12, 0.55)",
    darker: "rgba(20, 10, 12, 0.7)",
  },

  glass: {
    /** Warms the glass and keeps text on it readable */
    tint: "rgba(44, 22, 28, 0.55)",
    /** Text fields and unselected options on glass */
    control: "rgba(248, 241, 231, 0.13)",
    /** Light edge of the glass */
    edge: "rgba(248, 241, 231, 0.2)",
  },

  gradients: {
    background: ["#34191f", "#1f0f12", "#140a0c"] as const,
    /** A photo that has not been revealed yet */
    undeveloped: ["#5a3038", "#2a1519"] as const,
  },

  shadow: {
    default: "#000",
  },
} as const;
