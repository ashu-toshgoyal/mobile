<div align="center">
  <img src="docs/images/nova-icon.png" alt="Nova app icon" width="112" />
  <h1>Nova.</h1>
  <p><strong>Your academic companion.</strong></p>
  <p>Less time checking attendance. More time being a student.</p>
  <p>
    <img alt="Version 14.18.1" src="https://img.shields.io/badge/version-14.18.1-7054E8?style=flat-square" />
    <img alt="Alpha Stable" src="https://img.shields.io/badge/release-Alpha%20Stable-D4FA78?style=flat-square&labelColor=405B16" />
    <img alt="React Native" src="https://img.shields.io/badge/React%20Native-16152D?style=flat-square&logo=react&logoColor=white" />
    <img alt="Expo" src="https://img.shields.io/badge/Expo-16152D?style=flat-square&logo=expo&logoColor=white" />
    <img alt="iOS and Android" src="https://img.shields.io/badge/iOS%20%2F%20Android-7054E8?style=flat-square" />
  </p>
  <p><a href="#the-experience">Explore the app</a> · <a href="#installation">Installation</a> · <a href="#development">Development</a> · <a href="#the-humans-behind-nova">Creators</a></p>
</div>

---

## College is complicated enough.

Nova brings attendance, timetables and academic planning into one mobile experience. Built as an independent student project, it connects to Amizone and presents your academic information in a more approachable interface, with local caching and tools to help you plan your next class.

## The experience

<div align="center">
  <img src="docs/images/design-concept.png" alt="Lavender and violet design concept for Nova Home, Schedule and Subjects" width="100%" />
  <p><sub>Design concept • illustrative data and layouts, not final device screenshots.</sub></p>
</div>

### From the development build

<div align="center">
  <table>
    <tr>
      <td align="center"><img src="docs/images/planner-preview.png" alt="Nova attendance planner" width="220" /></td>
      <td align="center"><img src="docs/images/schedule-preview.png" alt="Nova schedule development screen" width="220" /></td>
      <td align="center"><img src="docs/images/profile-preview.png" alt="Nova student profile with masked ID" width="220" /></td>
    </tr>
    <tr>
      <td align="center"><strong>Attendance planner</strong></td>
      <td align="center"><strong>Schedule</strong></td>
      <td align="center"><strong>Personal space</strong></td>
    </tr>
  </table>
  <p><sub>Actual earlier development screenshots. Final 14.18.1 layouts may differ; the profile identifier is redacted.</sub></p>
</div>

## Built for student life

| Feature | What it does |
| :--- | :--- |
| **Home** | See overall attendance, upcoming lectures and subjects that need attention. |
| **Schedule** | Browse saved lectures, choose a date from the calendar and expand class details. |
| **Subjects** | Explore course-wise attendance and available lecture history. |
| **Bunk planner** | Simulate attending or missing classes against a configurable attendance target. |
| **Profile** | Access a local student pass, account controls and interactive creator credits. |
| **Synchronization** | Retrieve academic information from Amizone and retain previously saved data when available. |
| **Device authentication** | Use biometric authentication on supported, enrolled devices. |

Attendance projections are estimates, not official attendance decisions. Calendar coverage depends on the timetable records already retrieved from Amizone.

## Lavender & Lime

A softer visual language for everyday academic tools: floating navigation, pastel surfaces, animated counters, subtle haptics and expressive details.

| Canvas | Lavender | Primary violet | Lime | Ink |
| :---: | :---: | :---: | :---: | :---: |
| `#F5F4FF` | `#E9E5FF` | `#7054E8` | `#D4FA78` | `#16152D` |

**Typography:** Plus Jakarta Sans. **Motion:** React Native Animated, spring transitions and native haptic feedback, with reduced-motion support in redesigned components.

## Installation

### Android

The Android release APK has been generated locally. A public release download is not yet verified; obtain the APK from the maintainers or build it using the instructions below. Install only a trusted copy and allow installation from that source if Android prompts you.

### iOS

Install using Xcode on a connected iPhone. A compatible Apple signing team, provisioning and device setup are required. A locally installed Release build does not require Metro. No public App Store or TestFlight release is claimed.

## Development

### Requirements

Node.js, npm, Git and the native toolchain for your target platform. Android builds require Java and the Android SDK/NDK; iOS builds require macOS, Xcode and CocoaPods.

```bash
git clone https://github.com/ashu-toshgoyal/mobile.git
cd mobile
npm install
npx expo start
```

### Android — standalone APK

```bash
npx expo prebuild --platform android
cd android
./gradlew assembleRelease
```

Output (from project root):

```text
android/app/build/outputs/apk/release/app-release.apk
```

Configure appropriate release signing before distribution. Keep the same application identifier and signing key for subsequent updates.

### iOS — physical device

```bash
npx expo prebuild --platform ios
npx expo run:ios --device --configuration Release
```

Alternatively, open the generated `.xcworkspace` in Xcode, choose your device and signing team, and run using the Release configuration.

## Under the hood

| Layer | Technology |
| :--- | :--- |
| Mobile application | React Native · Expo · JavaScript |
| Portal integration | WebView-based Amizone integration |
| UI | React Native Animated · Expo LinearGradient · Ionicons |
| Device capabilities | Expo Haptics · Expo Local Authentication |
| Data | Local credentials and cached academic records via the app storage layer |

```mermaid
flowchart LR
    A[Amizone portal] --> B[WebView integration]
    B --> C[Attendance and timetable extraction]
    C --> D[Local application state and cache]
    D --> E[Home / Schedule / Subjects]
    D --> F[Attendance planner]
```

### Project structure

```text
mobile/
├── App.js                 # App lifecycle, navigation and sync
├── app.json               # Expo application configuration
├── assets/                # Icons and splash assets
├── src/
│   ├── AmizoneBot.js      # Portal integration
│   ├── scripts.js         # Extraction scripts
│   ├── calc.js            # Attendance calculations
│   ├── time.js            # Timetable helpers
│   ├── storage.js         # Local persistence
│   ├── theme.js           # Design tokens
│   ├── ui.js              # Shared UI components
│   └── screens/
│       ├── Home.js
│       ├── Schedule.js
│       ├── Subjects.js
│       ├── Bunk.js
│       ├── Profile.js
│       └── Setup.js
└── eas.json               # Optional EAS build profiles
```

## Privacy & independence

Nova is an unofficial companion, not an Amizone or university product. It does not change official attendance records. Use only your own authorized account. Portal changes can interrupt synchronization; always verify important academic information against the official portal. Never commit passwords, session tokens, private signing keys or student records to the repository.

## The humans behind Nova

<div align="center">
  <table>
    <tr>
      <td align="center" width="260"><h3>✦ Manya Chugh</h3><strong>The Spark</strong><br/><sub>Ideas, imagination &amp; little details.</sub></td>
      <td align="center" width="260"><h3>ϟ Ashutosh Goyal</h3><strong>The Engine</strong><br/><sub>Code, curiosity &amp; endless experiments.</sub></td>
    </tr>
  </table>
  <p>Different minds. Same vision.</p>
</div>

---

<div align="center">
  <strong>A little creativity. A lot of code.</strong><br/>
  <sub>Always a work in progress, just like us.</sub>
</div>
