# VIXO – YouTube Wrapper App – Plan

## Overview

VIXO is an Expo/React Native app that wraps YouTube with **download**, **offline playback**, **Picture-in-Picture (PiP)**, and **background audio/video**. This document is the implementation plan.

---

## Core Features

| Feature | Description |
|--------|-------------|
| **Modern UI** | Clean, consistent, maintainable UI with a design system (theme, typography, spacing). No hardcoded colors or sizes. |
| **Dark / Light mode** | Full support for system and manual theme switch; all screens and components use theme tokens. |
| **YouTube wrapper** | Browse/search YouTube inside the app (WebView or API) |
| **Download** | Save video/audio for offline use |
| **Offline playback** | Play downloaded content without internet |
| **PiP** | Picture-in-Picture on supported platforms |
| **Background mode** | Continue audio/video when app is in background |

---

## Package manager: Yarn only

This project uses **Yarn** only. Do not use `npm` or `npx`.

- **Install dependencies:** `yarn` or `yarn install`
- **Add a package:** `yarn add <pkg>` or `yarn add -D <pkg>`
- **Expo-compatible install:** `yarn expo install <pkg>`
- **Run scripts:** `yarn start`, `yarn android`, etc. (see `package.json` scripts)

Commit `yarn.lock`; do not commit `package-lock.json` (see `.gitignore`).

---

## Tech Stack (Proposed)

| Layer | Choice | Notes |
|-------|--------|------|
| **Framework** | Expo (React Native) | Already in use |
| **YouTube in-app** | WebView (youtube.com) or `react-native-youtube-iframe` | WebView is simpler; iframe lib gives more control |
| **Download** | Piped API (public, no backend) | Resolves YouTube video IDs to stream URLs; no API key |
| **Local storage** | `expo-file-system` + `expo-sqlite` | Files on disk; metadata in offline DB |
| **Video player** | **`expo-video`** or `react-native-video` | Prefer expo-video; expo-av is deprecated (removed in SDK 55). See [Expo AV docs](https://docs.expo.dev/versions/latest/sdk/av/). |
| **Audio (background)** | **`expo-audio`** | Replaces expo-av Audio; use for background audio / lock-screen controls. |
| **PiP** | `expo-video` (iOS/Android) or native modules | Configure in app.json + native options |
| **Background** | `expo-video` / `expo-audio` + audio session config | Audio continues in background; expo-av not patched, use new libs |
| **Theme & UI** | React Context + `useColorScheme` (Expo) | Single theme object (colors, spacing, radii); dark/light; no hardcoded values |
| **Typography** | Default (system) font only | No font library; font sizes/weights in theme; platform default font |

---

## Architecture (High Level)

```
┌─────────────────────────────────────────────────────────────────┐
│                         VIXO App (Expo)                          │
├─────────────────────────────────────────────────────────────────┤
│  Theme & design (no hardcoding):                                 │
│  • ThemeProvider (colors, spacing, radii, typography)             │
│  • Dark / light mode (system + manual override)                  │
│  • All components consume theme via useTheme()                   │
├─────────────────────────────────────────────────────────────────┤
│  Screens:                                                        │
│  • Home (YouTube browse/search – WebView or embed)                │
│  • Library / Downloads (list of downloaded items)                 │
│  • Player (fullscreen, PiP, background)                          │
│  • Settings (includes theme toggle)                              │
├─────────────────────────────────────────────────────────────────┤
│  Services:                                                       │
│  • Download manager (queue, progress, expo-file-system)           │
│  • Playback (expo-video / expo-audio – offline + PiP + BG)       │
│  • Offline DB (expo-sqlite) for download metadata                 │
├───────────────────────────────────────────────────────────────── │
│  External:                                                       │
│  • Piped API (public) – resolves video IDs to stream URLs         │
│    (YouTube doesn’t allow direct download from client; use       │
│     server-side or compliant API)                                │
└─────────────────────────────────────────────────────────────────┘
```

---

## Design system & theme (maintainable UI)

**Principle:** No hardcoded colors, font sizes, or spacing. Single source of truth so UI stays modern and easy to change.

### Theme structure

- **Colors** – semantic tokens: `background`, `surface`, `text`, `textSecondary`, `primary`, `border`, `error`, etc. Each token has light and dark values.
- **Spacing** – scale (e.g. `xs`, `sm`, `md`, `lg`, `xl`) used for padding/margin; same scale everywhere.
- **Radii** – `radiusSm`, `radiusMd`, `radiusLg` for cards, buttons, inputs.
- **Typography** – `fontSize` scale (`caption`, `body`, `subtitle`, `title`, `header`), `fontWeight`; all from theme. No font library; use platform default font only.

### Dark / light mode

- Use Expo’s `useColorScheme()` for system preference; optionally store user override (e.g. “always dark”) in AsyncStorage and expose in Settings.
- Theme object is `light` or `dark`; `ThemeProvider` passes current theme and a `useTheme()` hook. All components use `useTheme()` (or styled components that read theme) — no inline `#fff` or `'darkgray'`.

### Fonts

- **Do not use any font library** (no `expo-font`, no other font packages). Use the **default (system) font** only.
- Define font sizes and weights in theme (e.g. `theme.fontSizes.body`, `theme.fontWeights.medium`). Use theme in Text styles everywhere; do not set `fontFamily` so the platform default is used.

### Implementation checklist

- [x] Create `src/theme/` with `tokens.js` (color palette, spacing scale, radii, font sizes/weights), `light.js`, `dark.js`, and `ThemeContext.js` (provider + `useTheme()`).
- [x] Use default (system) font; no `expo-font` loading—theme provides font sizes/weights only.
- [x] All shared styles in `src/styles/` (or per-component) use theme only (e.g. `backgroundColor: theme.colors.background`).
- [x] Settings: option to follow system or force light/dark; persist choice and apply in ThemeProvider.

---

## Implementation Phases

### Phase 0 – Design system & theme (do first)

- [x] **Theme tokens**  
  Add `src/theme/tokens.js`: color palette (light + dark), spacing scale, border radii, font size/weight scale. No magic numbers in screens.
- [x] **Theme context**  
  Add `ThemeProvider` and `useTheme()`; consume `useColorScheme()` and optional saved override; export `theme` (current) and `isDark`, `setThemeOverride`.
- [x] **Light/dark themes**  
  Build `light.js` and `dark.js` from tokens; single `theme` object per mode (e.g. `theme.colors`, `theme.spacing`, `theme.fonts`).
- [x] **Fonts**  
  Do not use any font library—default (system) font only. Theme provides `fontSizes` and `fontWeights` only; do not set `fontFamily` so the platform default is used in all Text.
- [x] **Shared styles**  
  Add `src/styles/` (e.g. `common.js`, `typography.js`) that take `theme` and return StyleSheet; components use `useTheme()` and these helpers so nothing is hardcoded.
- [ ] **Settings**  
  Add “Appearance” option: System / Light / Dark; persist and feed into ThemeProvider.

**Deliverable:** App shell (e.g. empty tabs) with theme switch working; all placeholder UI uses theme only. New screens will use the same pattern.

---

### Phase 1 – Foundation (Week 1–2)

- [ ] **Eject or use dev client**  
  PiP and background often need native config; consider `expo prebuild` / dev client if using managed workflow.
- [x] **Navigation**  
  Tabs: Home, Downloads, Player (or modal). Reuse existing `@react-navigation` setup. Use theme for tab bar and headers (no hardcoded colors).
- [x] **YouTube in-app**  
  - Option A: WebView loading `m.youtube.com` (quick, but less control).  
  - Option B: `react-native-youtube-iframe` for embed + events (play, pause, etc.).
- [x] **Basic player screen**  
  Play a single online stream with **`expo-video`** (or `react-native-video`). Prefer expo-video; [expo-av is deprecated](https://docs.expo.dev/versions/latest/sdk/av/) and removed in SDK 55.
- [x] **UI consistency**  
  Every new screen/component uses `useTheme()` and theme tokens only (colors, spacing, typography). No inline hex colors or raw font sizes.

**Deliverable:** Browse YouTube in app and play one video in-app (streaming); all UI respects theme and dark/light mode.

---

### Phase 2 – Download Pipeline (Week 2–3)

- [x] **Stream URL resolution**  
  - Piped API (public, no backend) resolves video IDs to direct stream URLs.  
  - No API key; no server to host.  
  - Store only “how to get URL” (e.g. video ID); do not ship copyrighted content.
- [x] **Download manager in app**  
  - Use `expo-file-system` (e.g. `FileSystem.downloadAsync`) to download to app storage.  
  - Track: video id, title, path, size, progress.  
  - Optional: SQLite or WatermelonDB for metadata and “Downloads” list.
- [x] **Downloads screen**
  List downloaded items; tap to play from local path.

**Deliverable:** User can “download” a video (via your backend/API) and see it in Downloads; play from file.

---

### Phase 3 – Offline Playback (Week 3–4)

- [ ] **Player logic**  
  - Input: either **URL** (streaming) or **local file path** (offline).  
  - Use same player component (**`expo-video`** or `react-native-video`) for both.
- [ ] **Offline-first UI**  
  When offline, hide or disable “streaming” sources; show only Downloads.  
  Optional: cache thumbnails/metadata with `expo-file-system` or DB.
- [ ] **Basic error handling**  
  No network → show message; invalid file → show error and option to re-download.

**Deliverable:** Full offline experience: open app without internet, play from Downloads only.

---

### Phase 4 – PiP (Picture-in-Picture) (Week 4–5)

- [ ] **expo-video config**  
  - In `app.json` add the [expo-video plugin](https://docs.expo.dev/versions/latest/sdk/video/) with `supportsPictureInPicture: true` (enables Android manifest + iOS background mode for PiP).
- [ ] **VideoView**  
  - Set `allowsPictureInPicture` on `VideoView`; optionally `startsPictureInPictureAutomatically={true}` so PiP starts when app goes to background (Android 12+, iOS).
- [ ] **Programmatic PiP**  
  - Call `videoRef.startPictureInPicture()` / `stopPictureInPicture()`; check `Video.isPictureInPictureSupported()` before use.
- [ ] **Testing**  
  Test: play video → home button or switch app → video continues in PiP window.

**Deliverable:** Video continues in a small PiP window when user leaves the app.

---

### Phase 5 – Background Mode (Week 5–6)

- [ ] **expo-video config**  
  - In `app.json` expo-video plugin set `supportsBackgroundPlayback: true` (iOS: adds audio to `UIBackgroundModes`). See [expo-video docs](https://docs.expo.dev/versions/latest/sdk/video/).
- [ ] **VideoPlayer**  
  - Set `player.staysActiveInBackground = true` so playback continues when app enters background.
- [ ] **Now playing (lock screen)**  
  - Set `player.showNowPlayingNotification = true` and pass `metadata: { title, artist?, artwork? }` on the `VideoSource` so lock screen / notification show controls.
- [ ] **Android**  
  - Test on real device; expo-video handles background. Add foreground service only if needed for reliability.
- [ ] **expo-audio**  
  - Use for audio-only background (e.g. “audio only” mode) if you add that feature later.

**Deliverable:** Audio (and video in PiP) continues when app is in background or screen is locked.

---

### Phase 6 – Polish & Store Readiness (Week 6+)

- [ ] **Permissions**  
  Storage (downloads), network, optional notifications for “download complete”.
- [ ] **Errors & edge cases**  
  No space, download failed, corrupted file, app killed during download (resume optional).
- [ ] **Legal & policy**  
  - YouTube ToS: downloading and redistribution are restricted. Use only for personal, compliant use and consider a disclaimer.  
  - App store policies (Google Play, App Store) may restrict “download from YouTube”;
- [ ] **Performance**  
  Large libraries (100+ downloads): virtualized list, pagination, thumbnail caching.
- [ ] **Build**  
  EAS Build for Android/iOS; test on multiple devices and OS versions.

---

## File / Folder Structure (Suggested)

```
VIXO/
├── App.js
├── app.json
├── PLAN.md                    # this file
├── src/
│   ├── screens/
│   │   ├── HomeScreen.js      # YouTube browse (WebView/iframe)
│   │   ├── DownloadsScreen.js # List of downloaded videos
│   │   ├── PlayerScreen.js    # Fullscreen + PiP + background
│   │   └── SettingsScreen.js
│   ├── components/
│   │   ├── VideoPlayer.js     # expo-av or react-native-video wrapper
│   │   ├── DownloadItem.js
│   │   └── ...
│   ├── services/
│   │   ├── downloadManager.js # Queue, progress, expo-file-system
│   │   ├── playback.js        # Play from URL or path
│   │   └── offlineDb.js       # SQLite for download metadata
│   ├── navigation/
│   │   └── AppNavigator.js
│   └── config/
│       └── constants.js
└── package.json
```

---

## Risks & Notes

1. **YouTube ToS**  
   Downloading and offline playback can violate YouTube’s terms. Your backend/API must comply with applicable laws and terms; the app should be for personal use only unless you have proper licensing.

2. **Expo limitations**  
   Deep native features (PiP, background, foreground service) may require custom dev client and occasional native edits after `expo prebuild`.

3. **Store approval**  
   Google Play and App Store may reject apps that “download from YouTube” by name. Consider generic wording (“save for offline”, “personal backup”) and ensure no redistribution.

4. **URL resolution**  
   YouTube changes often; any server or API that resolves video URLs may need maintenance.

---

## Next Steps

1. WebView (m.youtube.com) for full YouTube experience – search, playlists, etc.
2. Piped API for stream URLs – no backend needed.
3. Offline DB (expo-sqlite) for download metadata.

Use this plan as the single source of truth and tick off items in each phase as you go.

---

## Expo media – reference

- **[Expo AV (expo-av)](https://docs.expo.dev/versions/latest/sdk/av/)** – **Deprecated.** The `Video` and `Audio` APIs are replaced by **expo-video** and **expo-audio**; expo-av is not receiving patches and will be **removed in SDK 55**. Use it only for reference; implement new code with the new libs.
- **expo-video** – Video playback (replaces `expo-av` Video). Use for offline, PiP, and in-app playback.
- **expo-audio** – Audio playback and recording (replaces `expo-av` Audio). Use for background audio and lock-screen controls.

---

## expo-video – implementation notes ([docs](https://docs.expo.dev/versions/latest/sdk/video))

### App config (required for PiP + background)

In `app.json`, add the **expo-video** config plugin so PiP and background playback work:

```json
{
  "expo": {
    "plugins": [
      [
        "expo-video",
        {
          "supportsBackgroundPlayback": true,
          "supportsPictureInPicture": true
        }
      ]
    ]
  }
}
```

- **supportsBackgroundPlayback** (iOS): adds audio to `UIBackgroundModes` so playback continues when app is in background.
- **supportsPictureInPicture**: enables PiP on Android (`android:supportsPictureInPicture`) and iOS (background mode).

### Key APIs for VIXO

| Need | expo-video API |
|------|----------------|
| **Player + view** | `useVideoPlayer(source, setup)` + `<VideoView player={player} />` |
| **PiP** | `VideoView`: `allowsPictureInPicture`; optional `startsPictureInPictureAutomatically` (Android 12+, iOS). Method: `videoRef.startPictureInPicture()` |
| **Background** | `VideoPlayer.staysActiveInBackground = true` (player keeps playing when app goes to background) |
| **Now playing (lock screen)** | `VideoPlayer.showNowPlayingNotification = true`; set `metadata` on `VideoSource`: `{ title, artist?, artwork? }` |
| **Local / offline** | `VideoSource`: `uri` for remote or file path; `assetId: require('./file.mp4')` for bundled assets. For downloaded files use `uri` with `file://` path from expo-file-system. |
| **Caching (optional)** | `VideoSource.useCaching: true` – persistent cache, works offline until cache is evicted. Not for HLS on iOS; not for DRM. |
| **Events** | `useEvent(player, 'playingChange', { isPlaying: player.playing })` or `useEventListener(player, 'statusChange', ...)` from `expo` |

### Example (stream + PiP + background)

```javascript
import { useVideoPlayer, VideoView } from 'expo-video';
import { useEvent } from 'expo';

const player = useVideoPlayer(videoSource, (p) => {
  p.loop = false;
  p.staysActiveInBackground = true;  // keep playing in background
  p.showNowPlayingNotification = true;
  p.play();
});

// VideoView with PiP allowed (config plugin must enable supportsPictureInPicture)
<VideoView
  player={player}
  allowsFullscreen
  allowsPictureInPicture
  style={...}
/>
```

### Install

```bash
yarn expo install expo-video
```

Use this section when implementing the player, PiP, and background in Phases 1, 4, and 5.
