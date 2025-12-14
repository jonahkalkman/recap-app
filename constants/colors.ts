/**
 * Centralized color palette for the Recap app.
 * All colors used throughout the app should be imported from here.
 */

export const Colors = {
  // ============================================
  // BACKGROUND COLORS
  // ============================================
  background: {
    /** Main app background - dark wine/burgundy */
    primary: "#271417",
    /** Secondary background for surfaces - dark */
    secondary: "#1a1a1a",
    /** Tertiary background - darkest */
    tertiary: "#0d0d0d",
    /** Dark variant for gradients */
    dark: "#1a0d0f",
    /** Card backgrounds - dark mode */
    card: "#2a2a2a",
    /** Light cream surface */
    surface: "#f0ebe6",
    /** Lighter surface variant */
    surfaceLight: "#f8f5f2",
    /** Light card background */
    cardLight: "#FDF8F3",
    /** Pure black */
    black: "#000",
    /** Pure white */
    white: "#fff",
  },

  // ============================================
  // TEXT COLORS
  // ============================================
  text: {
    /** Primary text - white */
    primary: "#fff",
    /** Secondary text - light gray */
    secondary: "#ccc",
    /** Muted text - gray */
    muted: "#888",
    /** Darker muted text */
    mutedDark: "#666",
    /** Dark text for light backgrounds */
    dark: "#1a1a1a",
    /** Pure black text */
    black: "#000",
  },

  // ============================================
  // ACCENT / BRAND COLORS
  // ============================================
  accent: {
    /** Primary accent - green */
    primary: "#1DB954",
    /** Active/selected state - cream yellow */
    active: "#F5F5DE",
    /** Link color */
    link: "#0a7ea4",
  },

  // ============================================
  // SEMANTIC COLORS
  // ============================================
  semantic: {
    /** Danger/error - red */
    danger: "#ff4444",
    /** Danger background - light red */
    dangerBackground: "#ffeeee",
    /** Success - same as primary accent */
    success: "#1DB954",
  },

  // ============================================
  // BORDER & SEPARATOR COLORS
  // ============================================
  border: {
    /** Default border - light gray */
    default: "#d4d4d4",
    /** Separator - dark gray */
    separator: "#444",
    /** Light border */
    light: "#ccc",
    /** Muted border - darker */
    muted: "#4a4a4a",
  },

  // ============================================
  // ICON COLORS
  // ============================================
  icon: {
    /** Muted icon color */
    muted: "#8a8a8a",
    /** Active icon color */
    active: "#1DB954",
    /** Default icon on light background */
    default: "#687076",
  },

  // ============================================
  // OVERLAY COLORS (with transparency)
  // ============================================
  overlay: {
    /** Dark overlay for modals/loading */
    dark: "rgba(0,0,0,0.5)",
    /** Darker overlay */
    darker: "rgba(0,0,0,0.6)",
    /** White overlay with transparency */
    white: "rgba(255, 255, 255, 0.4)",
  },

  // ============================================
  // GRADIENT PRESETS
  // ============================================
  gradients: {
    /** Main background gradient */
    background: ["#271417", "#1a0d0f", "#271417"] as const,
    /** Countdown/card gradient */
    card: ["#1a1a1a", "#0d0d0d"] as const,
    /** Hidden photo blur effect */
    hiddenPhoto: ["#2a2a2a", "#1a1a1a"] as const,
  },

  // ============================================
  // SHADOW COLORS
  // ============================================
  shadow: {
    /** Default shadow color */
    default: "#000",
    /** Accent glow shadow */
    glow: "#1DB954",
  },

  // ============================================
  // TAB BAR COLORS
  // ============================================
  tabBar: {
    /** Tab bar background */
    background: "#271417",
    /** Active tab tint */
    activeTint: "#F5F5DE",
    /** Inactive tab tint */
    inactiveTint: "#8a8a8a",
  },
} as const;

// Type for the Colors object
export type ColorsType = typeof Colors;
