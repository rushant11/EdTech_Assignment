import { useMemo } from "react";
import { PixelRatio, useWindowDimensions } from "react-native";

const DESIGN_WIDTH = 390;
const DESIGN_HEIGHT = 844;

export const LANDSCAPE_MAX_CONTENT_WIDTH = 720;

export const useResponsiveScale = () => {
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;

  const rw = useMemo(
    () => (size: number) => PixelRatio.roundToNearestPixel((width / DESIGN_WIDTH) * size),
    [width]
  );
  const rh = useMemo(
    () => (size: number) => PixelRatio.roundToNearestPixel((height / DESIGN_HEIGHT) * size),
    [height]
  );
  const rf = useMemo(
    () => (size: number) => Math.max(12, PixelRatio.roundToNearestPixel((width / DESIGN_WIDTH) * size)),
    [width]
  );

  const landscapeContentMaxWidth = useMemo(
    () => (isLandscape ? Math.min(width, LANDSCAPE_MAX_CONTENT_WIDTH) : width),
    [isLandscape, width]
  );

  return {
    width,
    height,
    isLandscape,
    rw,
    rh,
    rf,
    landscapeContentMaxWidth
  };
};
