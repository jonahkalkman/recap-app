import { Dimensions } from "react-native";

export const SCREEN_WIDTH = Dimensions.get("window").width;

/** Default horizontal padding of a screen. */
export const SCREEN_PADDING = 20;

/** Space between photos in the grid. */
export const PHOTO_GRID_GAP = 4;

/** Size of a square photo in a three-column grid. */
export const PHOTO_GRID_SIZE =
  (SCREEN_WIDTH - SCREEN_PADDING * 2 - PHOTO_GRID_GAP * 2) / 3;

/** Corner radius of cards, rows and text fields. */
export const CARD_RADIUS = 20;
