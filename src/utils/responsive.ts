import { Dimensions, PixelRatio } from "react-native";

const DESIGN_WIDTH = 390;
const DESIGN_HEIGHT = 844;

const { width, height } = Dimensions.get("window");

export const rw = (size: number): number => PixelRatio.roundToNearestPixel((width / DESIGN_WIDTH) * size);
export const rh = (size: number): number => PixelRatio.roundToNearestPixel((height / DESIGN_HEIGHT) * size);
export const rf = (size: number): number => Math.max(12, PixelRatio.roundToNearestPixel((width / DESIGN_WIDTH) * size));
