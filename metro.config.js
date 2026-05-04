const path = require("path");
const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require("nativewind/metro");

// react-native-skeleton-placeholder expects react-native-linear-gradient; we use Expo's
// implementation instead (expo-linear-gradient) via this shim — no second native module.
const linearGradientShim = path.resolve(__dirname, "src/shims/react-native-linear-gradient.ts");

const config = getDefaultConfig(__dirname);

const expoResolveRequest = config.resolver.resolveRequest;
config.resolver.resolveRequest = (context, moduleName, platform, ...rest) => {
  if (moduleName === "react-native-linear-gradient") {
    return { filePath: linearGradientShim, type: "sourceFile" };
  }
  if (expoResolveRequest) {
    return expoResolveRequest(context, moduleName, platform, ...rest);
  }
  return context.resolveRequest(context, moduleName, platform, ...rest);
};

module.exports = withNativeWind(config, { input: "./global.css" });
