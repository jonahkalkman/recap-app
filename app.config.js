/** @type {import('expo/config').ConfigContext} */
module.exports = ({ config }) => ({
  ...config,
  name: "Recap",
  slug: "recap-app",
  version: "1.0.1",
  orientation: "portrait",
  icon: "./assets/images/icon.png",
  scheme: "recapapp",
  extra: {
    supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL,
    supabaseAnonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY,
    eas: {
      projectId: "18151fa3-8ed9-44d7-8e97-332849cbe565",
    },
  },
  updates: {
    url: "https://u.expo.dev/18151fa3-8ed9-44d7-8e97-332849cbe565",
  },
  runtimeVersion: {
    policy: "appVersion",
  },
  // The app only has a dark look; this also covers the keyboard and alerts
  userInterfaceStyle: "dark",
  newArchEnabled: true,
  ios: {
    supportsTablet: false,
    bundleIdentifier: "com.recapsocial.app",
    buildNumber: "7",
    infoPlist: {
      NSCameraUsageDescription:
        "The app uses your camera to take photos that are added to your recap, which is revealed once it closes.",
    },
  },
  android: {
    package: "com.recapsocial.app",
    versionCode: 2,
    adaptiveIcon: {
      backgroundColor: "#271417",
      foregroundImage: "./assets/images/android-icon-foreground.png",
      backgroundImage: "./assets/images/android-icon-background.png",
      monochromeImage: "./assets/images/android-icon-monochrome.png",
    },
    edgeToEdgeEnabled: true,
    predictiveBackGestureEnabled: false,
  },
  web: {
    output: "static",
    favicon: "./assets/images/favicon.png",
  },
  plugins: [
    "expo-router",
    "expo-apple-authentication",
    [
      "expo-splash-screen",
      {
        image: "./assets/images/splash-icon.png",
        imageWidth: 200,
        resizeMode: "contain",
        // Adding a `dark` variant here would undo userInterfaceStyle on iOS
        backgroundColor: "#271417",
      },
    ],
    "expo-localization",
    "@react-native-community/datetimepicker",
    "./plugins/with-min-pod-deployment-target",
  ],
  experiments: {
    typedRoutes: true,
    reactCompiler: true,
  },
});
