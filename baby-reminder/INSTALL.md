# Install on your Android device

## Option A — Download the APK (fastest)

1. **Download** `baby-reminder-debug.apk` from this agent run’s artifacts (or the link provided below).
2. On your phone, open **Settings → Security** and allow installs from your browser or file manager (**Install unknown apps**).
3. Open the downloaded APK and tap **Install**.
4. If Android shows **“Unsafe app blocked”**, tap **Install anyway** (this is a debug build you built yourself).

## Option B — USB install from your computer

If you have the repo on your machine and your phone connected by USB:

```bash
cd baby-reminder/android
./gradlew assembleDebug
adb install app/build/outputs/apk/debug/app-debug.apk
```

Enable **USB debugging** on the phone first (Developer options).

## Option C — Cloud build with Expo (for updates)

```bash
cd baby-reminder
npm install -g eas-cli
eas login
eas build --platform android --profile preview
```

When the build finishes, open the build page on [expo.dev](https://expo.dev), scan the QR code on your phone, and install the APK.

## After install

1. Open **Baby Reminder**.
2. Allow **notifications** when prompted (needed for feeding reminders).
3. Complete onboarding (baby name + birth date).
4. Tap **Fed now** on the home screen to start the 2.5-hour timer.

## Partner sync

Both phones must be on the **same Wi-Fi**. Host: **Settings → Start as host**. Partner: enter host IP + pairing code → **Sync with partner**.
