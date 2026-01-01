# Building the Recap App Locally

This guide covers different ways to build and run the app locally.

## Prerequisites

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **For iOS builds (macOS only):**
   - Install Xcode from the App Store
   - Install Xcode Command Line Tools: `xcode-select --install`
   - Install CocoaPods: `sudo gem install cocoapods`

3. **For Android builds:**
   - Install [Android Studio](https://developer.android.com/studio)
   - Set up Android SDK and environment variables
   - Create an Android Virtual Device (AVD) or connect a physical device

4. **Environment variables:**
   Create a `.env` file in the root directory with:
   ```
   EXPO_PUBLIC_SUPABASE_URL=your_supabase_url
   EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

## Build Options

### Option 1: Development Build (Recommended for Local Testing)

Builds a development client that runs on your device/simulator:

**For iOS:**
```bash
npx expo run:ios
```

**For Android:**
```bash
npx expo run:android
```

**For specific device/simulator:**
```bash
# iOS - list available simulators
npx expo run:ios --device

# Android - specify device
npx expo run:android --device
```

### Option 2: EAS Build (Cloud Build, Local Option Available)

**Development build via EAS:**
```bash
# Install EAS CLI if not already installed
npm install -g eas-cli

# Login to Expo
eas login

# Build for iOS simulator (development)
eas build --profile development --platform ios --local

# Build for Android (development)
eas build --profile development --platform android --local
```

**Preview/Production builds:**
```bash
# Preview build (APK for Android, IPA for iOS)
eas build --profile preview --platform android --local
eas build --profile preview --platform ios --local

# Production build
eas build --profile production --platform android --local
eas build --profile production --platform ios --local
```

### Option 3: Development Server (Quick Testing)

For quick development and testing with Expo Go or development build:

```bash
# Start development server
npm start
# or
npx expo start

# Then press:
# - 'i' for iOS simulator
# - 'a' for Android emulator
# - 'w' for web browser
# - Scan QR code with Expo Go app (limited features)
```

## Build Output Locations

- **iOS:** `ios/build/` directory (or specified build path)
- **Android:** `android/app/build/outputs/apk/` or `android/app/build/outputs/bundle/`

## Troubleshooting

1. **iOS build fails:**
   - Run `cd ios && pod install && cd ..` before building
   - Ensure Xcode is properly configured
   - Check that you have a valid Apple Developer account (for device builds)

2. **Android build fails:**
   - Ensure Android SDK is properly installed
   - Check `ANDROID_HOME` environment variable
   - Run `npx expo prebuild` if native folders don't exist

3. **Missing environment variables:**
   - Create `.env` file with required Supabase credentials
   - Restart the development server after adding variables

## Notes

- Development builds include the development client and allow you to use all native modules
- EAS Build with `--local` flag builds on your machine instead of cloud
- For production releases, use EAS Build without `--local` for cloud builds
- The app uses Expo SDK 54 and React Native 0.81.5











