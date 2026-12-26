import { Dimensions } from "react-native";

export const SCREEN_WIDTH = Dimensions.get("window").width;

/** Default horizontal padding of a screen. */
export const SCREEN_PADDING = 16;

/** Size of a square photo in a three-column grid. */
export const PHOTO_GRID_SIZE = (SCREEN_WIDTH - 48 - 8) / 3;
