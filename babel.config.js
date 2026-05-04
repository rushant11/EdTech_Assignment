module.exports = function (api) {
  api.cache(() => process.env.NODE_ENV);
  if (api.env("test")) {
    return {
      presets: ["babel-preset-expo", "nativewind/babel"]
    };
  }
  return {
    presets: ["babel-preset-expo", "nativewind/babel"],
    plugins: [
      [
        "module-resolver",
        {
          alias: {
            "@": "./src",
            "react-native-linear-gradient": "./src/shims/react-native-linear-gradient.ts"
          }
        }
      ],
      "react-native-reanimated/plugin"
    ]
  };
};
