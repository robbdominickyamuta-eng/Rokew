# Baby Reminder

Android-native baby care app built with Expo and React Native.

## Features

- **Feeding reminders** every 2.5 hours after tapping **Fed now**
- **Full feeding logs** (time, duration, breast side, bottle/supplement, diaper)
- **Push notifications** with sound and vibration on Android
- **Medical records** with photo/PDF attachments
- **Growth tracking** and vaccination history
- **Check-up reminders** (auto well-baby schedule + custom)
- **Medicine tracking** (scheduled and as-needed, taken/skipped logs)
- **Milestones** (standard checklist + custom entries)
- **Partner sync over local Wi-Fi** (no cloud account)

## Requirements

- Node.js 18+
- Android Studio / Android device for native builds
- Expo Go can be used for basic UI testing; notifications and TCP sync require a development build

## Setup

```bash
cd baby-reminder
npm install
npx expo start
```

## Android development build

```bash
npx expo prebuild --platform android
npx expo run:android
```

## Partner sync

1. Connect both phones to the same Wi-Fi network
2. On host phone: **Settings → Start as host**
3. Share pairing code with partner
4. On partner phone: enter host IP + pairing code → **Sync with partner**

## Project structure

- `app/` — screens and navigation (Expo Router)
- `lib/db/` — SQLite data layer
- `lib/notifications/` — feeding reminder scheduling
- `lib/sync/` — local Wi-Fi TCP sync
- `context/` — app state provider
