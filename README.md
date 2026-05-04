# House of Edtech

A small **React Native (Expo)** app: course catalog, saved bookmarks, profile, and a simple **WebView** “lesson” screen. The stack is **TypeScript**, **Expo Router**, **NativeWind**, **TanStack Query**, **Zustand** (saved to the device), **Expo SecureStore** for the auth token, **FlashList** for long lists, and **expo-notifications** for light reminders.

---

## Setup instructions

### What you need on your machine

- **Node.js 20+** (LTS is fine).
- **npm** *or* **yarn** — the repo has both lockfiles. **Pick one** and use it for install and scripts so dependencies stay in sync.
- To run on a **real phone**: install **Expo Go** from the store, *or* build a **development build** if you use native bits that Expo Go does not ship (see [Expo development builds](https://docs.expo.dev/develop/development-builds/introduction/)).

### Install dependencies

With npm:

```bash
npm install
```

With yarn:

```bash
yarn install
```

### Start the app (Metro)

```bash
npm start
# or: yarn start
```

Then:

- Press **`i`** for the iOS Simulator, **`a`** for the Android emulator, or  
- Open **Expo Go** on your phone and scan the QR code from the terminal.

### Run on a simulator / emulator directly

```bash
npm run android   # or: yarn android
npm run ios       # or: yarn ios
```

These use `expo run:android` / `expo run:ios` (a proper native build on your machine), not only Expo Go.

### If the UI looks “stuck” or old (Metro cache)

```bash
npx expo start --clear
```

### If you change native app settings

Things like **splash**, **icons**, or **plugins** in `app.json` need the **native app** rebuilt (e.g. `npx expo prebuild` and a new Gradle build / dev client). Changing only JavaScript is not enough for those.

### Sanity checks before a PR

```bash
npx tsc --noEmit
npm run test
# or: yarn test
```

---

## Android APK (local build only)

Build **`.apk` files on your machine** with Gradle. Install **Android Studio** (easiest) or the **Android SDK + JDK 17**.

The **`android`** folder is **not** in git (see `.gitignore`). Generate it with **prebuild**, then run Gradle.

### 1. Generate the `android` project

```bash
npx expo prebuild -p android
```

Or: `npm run android:prebuild` / `yarn android:prebuild`

Run prebuild again after you change native settings (`app.json` plugins, icons, package name, etc.).

---

### 2. Release APK (what you want for a “release” install file)

```bash
cd android
./gradlew assembleRelease
```

Or from the repo root: `npm run android:apk:release` / `yarn android:apk:release`

**Gradle output (after `assembleRelease`):**

`android/app/build/outputs/apk/release/app-release.apk`

**Submission / repo copy (optional):** after a successful build, copy that file here for reviewers:

`docs/apk/app-release.apk`

This is the **release** build type (minified / optimized settings follow your Gradle template). After Expo prebuild, the template **signs this APK with the debug keystore** so the command works **without** you creating a keystore first. That is fine for **internal testing and sideloading**. It is **not** the signing key Google Play uses for production—see below if you need your own key.

**Install:** copy `app-release.apk` to the device and open it; allow **Install unknown apps** if Android asks.

---

### 3. Optional: debug APK (faster iteration)

```bash
cd android && ./gradlew assembleDebug
```

Or: `yarn android:apk:debug`

**Output:** `android/app/build/outputs/apk/debug/app-debug.apk`

---

### 4. Optional: release APK with your own keystore (e.g. Play Store)

1. Create a keystore (one-time), [Android guide](https://developer.android.com/studio/publish/app-signing#generate-key):

   ```bash
   keytool -genkeypair -v -storetype PKCS12 -keystore my-release-key.keystore -alias my-key-alias -keyalg RSA -keysize 2048 -validity 10000
   ```

2. Put **`my-release-key.keystore`** in **`android/app/`** (do not commit it).

3. Edit **`android/app/build.gradle`**: add a `signingConfigs.release { ... }` that points at that file and wire `buildTypes.release { signingConfig signingConfigs.release }`.  
   Or use Android Studio: **Build → Generate Signed App Bundle / APK**.

Keep passwords and keystore files **out of git** (`.gitignore` already ignores common key patterns).

---

### If `assembleRelease` fails with **Metaspace** or **lintVitalAnalyzeRelease**

Gradle’s JVM ran out of **Metaspace** while running Android Lint on dependencies (e.g. `react-native-webview`). This repo applies two mitigations via **`./plugins/withAndroidReleaseBuildFix.js`** in `app.json` (run **`npx expo prebuild -p android`** so they land in `android/`):

- **Larger** `org.gradle.jvmargs` heap + `MaxMetaspaceSize` in `gradle.properties`.
- **No release lint** on Android **library** subprojects (your app still builds; third-party lint is skipped to save memory).

If you still hit OOM, stop other heavy apps, then: `cd android && ./gradlew --stop && ./gradlew assembleRelease`.

If **`mergeReleaseNativeLibs`** fails with **two copies of `libworklets.so`** (Reanimated + Worklets), the config plugin sets `android.packagingOptions.pickFirsts=**/libworklets.so` in `gradle.properties` so Gradle keeps one copy. Run **`npx expo prebuild -p android`** after pulling so that line exists in `android/gradle.properties`.

---

### Clean rebuild (optional)

```bash
cd android && ./gradlew clean && cd ..
```

---

## Environment variables needed

**You do not need a `.env` file** for the app to run as shipped. The API base URL lives in code (`src/lib/api.ts`), and login/courses work without extra config.

**Optional:** if you add secrets later:

1. Copy `env.example` to `.env` in the project root.
2. Put only what you need there; **do not commit** real keys.

Example (not used by the core flows today):

```bash
# EXPO_PUBLIC_OPENAI_API_KEY=
```

Names starting with **`EXPO_PUBLIC_`** are inlined at **bundle** time. Treat `.env` like private data.

---

## Key architectural decisions

**Navigation** — **Expo Router** (file-based routes): `app/(auth)` for login/register, `app/(tabs)` for the main tabs, `app/course/[id]` for a course, `app/webview/[id]` for the lesson WebView.

**Auth and session** — Access token in **Expo SecureStore**. User/session data in **Zustand**, persisted with **AsyncStorage**. **`useAppBootstrap`** waits for the store to hydrate, reads the token, and either restores the user or sends you back to login before the main UI shows.

**Data from the server** — **TanStack Query** loads the course list in pages (`useInfiniteQuery`), handles retries, pull-to-refresh, and “load more”.

**Data on the device** — Same **Zustand** store for bookmarks, search text, the merged course list from the query, and profile tweaks (so lists and profile stay in sync).

**Long lists** — **FlashList** on the courses and bookmarks tabs for smoother scrolling than a basic `FlatList`.

**Styling** — **NativeWind** (Tailwind-style classes). Shared colors live in `tailwind.config.js` and `src/constants/theme.ts`.

**Layout** — **`OrientedScreenBody`** plus safe-area padding so notched phones and landscape (max content width) look reasonable. Tab bar styling avoids fighting the system **Android edge-to-edge** bottom inset.

**Lesson screen** — **WebView** shows HTML built in **`src/web/courseLessonHtml.ts`**, with safe origin rules for `data:` / `file:` where used.

**Notifications** — **expo-notifications**: ask for permission early, optional “milestone” nudge for bookmarks, and a simple re-engagement ping when the app goes to the background (behavior varies by OS).

**Errors / analytics** — **Sentry** is wired in the root layout but **turned off** until you set a real DSN. A small **analytics** module logs events to **AsyncStorage** only (see the Profile → Activity screen).

---

## Known issues / limitations

- The **FreeAPI** demo backend can be slow, rate-limited, or return odd shapes. The app shows friendly errors and retry where it can; we do not control the server.
- There is **no full refresh-token flow** tied to a production backend. If a real token stops working, the app falls back to clearing the session / asking you to sign in again.
- **Profile photo** is “pick an image + save locally in the store,” not a real multipart upload to a custom API.
- **Sentry** uses a placeholder DSN and stays **`enabled: false`** until you enable it on purpose.
- **Push notifications** in the **iOS Simulator** are not the same as on a real device; test on hardware if notifications matter.
- **Course thumbnails** come from URLs in the API; some old URL patterns 404. The app maps a few of those to fallback images where possible.

---

## Screenshots of main screens

**Paths (from repo root):**

- `docs/screenshots/courses.png` — Courses tab  
- `docs/screenshots/bookmarks.png` — Saved courses (bookmarks)  
- `docs/screenshots/course-detail.png` — Course detail  
- `docs/screenshots/profile.png` — Profile  

| Courses | Saved courses (bookmarks) |
|--------|---------------------------|
| ![Courses](docs/screenshots/courses.png) | ![Bookmarks](docs/screenshots/bookmarks.png) |

| Course detail | Profile |
|----------------|---------|
| ![Course detail](docs/screenshots/course-detail.png) | ![Profile](docs/screenshots/profile.png) |

---

## Demo video (3–5 minutes)

**Video file (from repo root):** `docs/video/edtech_demo.webm`

Suggested walkthrough: sign up / sign in → course list (search, pull-to-refresh, load more) → bookmark on/off → bookmarks tab → open a course → optional WebView lesson → profile and logout.

**Optional hosted link** (Loom, unlisted YouTube, etc.): add here if you also upload the same demo online.

**Demo (hosted):** _optional URL_

---

## API reference

- [FreeAPI public APIs](https://api.freeapi.app/#/%F0%9F%93%A2%20Public%20APIs)
