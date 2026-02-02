# VIXO UI/UX Screen Map & Feature Specification

## 1. Application Screen Architecture
The app consists of **8 Core Screens** and **3 Overlays** organized into a stack-based navigation system rooted in a Bottom Tab Bar.

### 📊 Navigation Hierarchy
1.  **Tab Navigator** (Root)
    *   Home Tab
    *   Explore Tab
    *   Library Tab
2.  **Global Overlays**
    *   Video Player (Persistent Layer) (Mini <-> Expanded)
    *   Settings Modal
    *   Download Manager Sheet

---

## 2. Detailed Screen Specifications

### 📱 1. Home Screen (Feed)
*The centralized hub for discovery.*
*   **Header**:
    *   Logo (Top Left)
    *   Actions: Theme Toggle, Search Icon, Profile Avatar.
*   **Features**:
    *   **Filter Chips**: Horizontal scrollable list (e.g., "All", "Live", "Music", "Gaming") to refine the feed.
    *   **Trending Carousel**: A large, swipeable banner at the top showing the #1 viewing trend.
    *   **Infinite Feed**: Vertical scrolling list of `VideoCard`.
    *   **Micro-Interactions**: Long-press a video to see a "Preview" (Auto-play without audio).

### 📱 2. Video Player Screen (The "Super Screen")
*This is not just a screen, but a transformable surface.*
*   **States**:
    1.  **Mini Player**: Docked above the Bottom Tabs. Shows Title + Play/Pause button. Swipe Up to expand.
    2.  **Expanded (Portrait)**:
        *   **Video Surface**: Sticky at top (16:9).
        *   **Control Overlay**: Tapping video reveals: Quick Seek (-10s, +10s), Play/Pause, Scrubber Bar, Quality Cog, PiP Toggle, Background Audio Toggle.
        *   **Body Content**: Below video -> Title, Views, Like/Dislike/Download/Share buttons.
        *   **Tabs**: "Up Next" (Related Videos) | "Comments" | "Description".
    3.  **Fullscreen (Landscape)**:
        *   Immersive mode with gesture controls (Swipe left/right to seek, up/down for brightness/volume).

### 📱 3. Explore Screen
*Discovering content outside the algorithm.*
*   **Layout**:
    *   **Grid Grid**: 2x2 Grid of Category Cards (Music, Gaming, News, Tech).
    *   **Trending List**: A ranked list (1-10) of videos popular in the user's Region.
*   **Features**:
    *   **Channel Discovery**: "Channels you might like" horizontal list.

### 📱 4. Search Screen
*Power user tool for finding content.*
*   **Default State**:
    *   Keyboard auto-focus.
    *   "Recent Searches" list (with clear button).
*   **Typing State**:
    *   Live suggestions from API.
*   **Results State**:
    *   Tabs: "All", "Videos", "Channels", "Playlists".
    *   **Filter Modal**: Sort by (Date, Views, Rating), Duration (Short, Long).

### 📱 5. Library & Downloads Screen
*Personalized content management.*
*   **Top Tabs**: [ History | Downloads | Playlists ]
*   **Downloads Section**:
    *   **Storage Meter**: Bar showing "1.2GB Free".
    *   **List**: Offline videos with thumbnails.
    *   **Actions**: "Play Offline", "Delete", "Export".
*   **History Section**:
    *   Resume watching progress bars on thumbnails.

### 📱 6. Channel Details Page
*   **Header**: Parallax Banner Image + Avatar.
*   **Stats**: Subscriber count, Total views.
*   **Subscribe Button**: Local subscription (no account needed).
*   **Content**: Tabs for [Videos (Sortable)], [Shorts], [Playlists], [Community].

### 📱 7. Settings Screen
*Configuration hub.*
*   **Video & Audio**: Default Resolution (1080p/4K), Default Format (MPEG-4/WebM).
*   **Behavior**: Auto-play next, Background Play default.
*   **Appearance**: Theme Selector (OLED Black, Midnight Blue, Matrix Green), Font Scale.
*   **Data & Privacy**: Clear Cache, Import/Export Subscriptions (JSON), Change Region.

---

## 3. Key Feature Checklist

### ✅ Media Engine
- [ ] **Background Play**: Audio continues when app closes.
- [ ] **PiP (Picture-in-Picture)**: Floating window on Android/iOS home screen.
- [ ] **SponsorBlock**: (Advanced) Automatically skip non-content segments.

### ✅ Offline System
- [ ] **Dash/HLS Downloader**: Download streams.
- [ ] **Muxer**: Combine Audio+Video tracks if separated.
- [ ] **Offline Player**: Play downloaded files without internet check.

### ✅ User Experience
- [ ] **Haptic Feedback**: Subtle vibration on UI interactions.
- [ ] **Skeleton Loaders**: "Shimmer" effect while fetching API data.
- [ ] **Gesture Controls**: Double tap to seek, pinch to zoom.
