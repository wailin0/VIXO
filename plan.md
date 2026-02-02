# VIXO: Premium YouTube Wrapper & Downloader - Implementation Plan

## 1. Project Vision
**VIXO** is a state-of-the-art portable media application designed to replicate and enhance the YouTube experience.
**Core Philosophy**:
1.  **Premium Aesthetics**: Glassmorphism, smooth animations (60fps), and deep dark modes.
2.  **User Freedom**: Background play, Picture-in-Picture (PiP), and Offline Downloads.
3.  **Privacy**: No Google account requirement, no tracking (via Piped API).

## 2. Technology Stack

### Core Framework
*   **React Native** (`0.83+`): For native performance and platform access.
*   **TypeScript**: Application logic and type safety.
*   **Zustand**: Lightweight global state management (Player state, Downloads).
*   **TanStack Query**: Data fetching and caching.

### Media Engine
*   **Player**: `react-native-video` (v6 alpha or stable v5) - Proven stability.
*   **Audio/Background**: `react-native-track-player` - Essential for background audio, lock screen controls, and handling audio focus.
*   **Downloads**: `react-native-blob-util` - File system access and download management.
*   **Picture-in-Picture**: Native integration via `react-native-pip-android` (Android) and `react-native-video` props (iOS).

### Data Layer
*   **API**: **Piped API** (e.g., `pipedapi.kavin.rocks`).
    *   *Why?* Returns direct streaming URLs (HLS/Dash/MP4) and JSON metadata. No scraping required.
*   **HTTP Client**: `axios` with interceptors for server rotation.

### UI/UX & Design System
*   **Styling**: `StyleSheet` with a custom `Theme` object (Variables for easy dark/light mode).
*   **Icons**: `lucide-react-native` (Clean, modern outlines) or `react-native-vector-icons`.
*   **Animations**: `react-native-reanimated` (Layout transitions) and `moti`.
*   **Components**: Custom "Glass" components (BlurView).

## 3. Architecture & Data Flow

### The "Player-First" Architecture
The `VideoPlayer` component is global. It persists across navigation (mini-player) similar to the official app.
1.  **Mini Player**: Floating bottom bar when navigating.
2.  **Expanded Player**: Full screen with comments/recommendations.
3.  **Background Service**: When app minimizes, `TrackPlayer` takes over audio.

## 4. Development Roadmap

### Phase 1: Foundation & Design System (`// turbo`)
*   [ ] Configure Directory Structure (`src/components`, `src/screens`, `src/services`).
*   [ ] Initialize `Theme.ts` with a premium palette:
    *   **Background**: `#0F0F0F` (Deep OLED Black)
    *   **Surface**: `#1E1E1E` (Soft Dark)
    *   **Primary**: `#FF3B30` (Vibrant Red)
    *   **Glass**: `rgba(30,30,30, 0.8)`
*   [ ] Set up Navigation (Stack + Bottom Tabs).

### Phase 2: Core Data & Home Feed
*   [ ] Implement `PipedApiClient` service.
*   [ ] Build `HomeScreen` with Trending/Popular feed.
*   [ ] Create high-fidelity `VideoCard` component (Skeleton loading, thumbnails).
*   [ ] **Action**: Verify API response times.

### Phase 3: The Video Player (PiP & Background)
*   [ ] Integrate `react-native-video`.
*   [ ] Build Custom Controls Overlay (Play/Pause, Seekbar, Quality Selector).
*   [ ] Implement `react-native-track-player` for background audio support.
*   [ ] Add Picture-in-Picture functionality.
    *   *Android*: Modify `AndroidManifest.xml` / `MainActivity.java`.
    *   *iOS*: Configure "Background Modes".

### Phase 4: Download Manager
*   [ ] Build `DownloadService` to handle background downloads.
*   [ ] Integrate `react-native-blob-util` to save video/audio streams.
*   [ ] Create `DownloadsScreen` for offline playback management.
*   [ ] **Storage Permission**: Handle Android 13+ permissions effectively.

### Phase 5: Search & Discovery
*   [ ] Implement Search Bar with suggestions.
*   [ ] Channel Pages and Playlists.

### Phase 6: Polish & Animations ("The Wow Factor")
*   [ ] Add shared element transitions (Thumbnail expands to Player).
*   [ ] Micro-interactions on button presses.
*   [ ] Glassmorphism effects on control overlays.

## 5. Prerequisites & Setup
*   **Android**: Ensure `styles.xml` and `AndroidManifest.xml` are ready for PiP.
*   **iOS**: `Podfile` adjustments for TrackPlayer.

## 6. Directory Structure
```
src/
  ├── api/           # Piped API endpoints
  ├── components/    # Reusable UI (GlassButton, VideoCard)
  ├── navigation/    # AppNavigator
  ├── screens/       # Home, Player, Search, Downloads
  ├── hooks/         # Custom logic (useVideo, useDownload)
  ├── store/         # Zustand State (usePlayerStore)
  ├── theme/         # Colors, Spacing, Typography
  └── services/      # PlayerService, DownloadService
```
