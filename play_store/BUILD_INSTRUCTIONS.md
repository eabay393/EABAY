# How to Build Signed Android App Bundle (.aab) for Google Play — EABAY

### Prerequisites
1. **Android Studio Ladybug (2024.2.1+) or newer**
2. **JDK 17 or JDK 21**
3. **Android SDK 36** (Android 16 platform installed)

### Step 1: Configure Production Build Properties
Create or update `~/.gradle/gradle.properties` (or pass `-P` flags in CI/CD) without committing secrets to git:
```properties
EABAY_API_BASE_URL=https://your-production-domain.com
EABAY_FIREBASE_WEB_API_KEY=your-firebase-web-api-key-from-gen-lang-client-0422452231
EABAY_FIREBASE_PROJECT_ID=gen-lang-client-0422452231
EABAY_SUPABASE_URL=https://wnqphtuojbiiftxnpnnp.supabase.co
EABAY_SUPABASE_PUBLISHABLE_KEY=sb_publishable_2SNHNlf4BsMgSs1_vrIKUw_YJjmnmCQ

EABAY_KEYSTORE_PATH=/absolute/path/to/eabay-release-key.jks
EABAY_KEYSTORE_PASSWORD=your-store-password
EABAY_KEY_ALIAS=eabay
EABAY_KEY_PASSWORD=your-key-password
```

### Step 2: Generate Release Keystore (First Release Only)
In the terminal, run:
```bash
keytool -genkey -v -keystore eabay-release-key.jks -keyalg RSA -keysize 2048 -validity 10000 -alias eabay -storetype JKS
```
Note: `android/app/build.gradle.kts` reads `EABAY_KEYSTORE_PATH` and never falls back to debug signing on Play Store release builds.

### Step 3: Generate Signed Android App Bundle (.aab)
Run the following command from the `android` directory:
```bash
cd android
./gradlew bundleRelease
```
The signed output bundle will be generated at:
`android/app/build/outputs/bundle/release/app-release.aab`

### Step 4: Upload to Google Play Console
1. Log into [Google Play Console](https://play.google.com/console).
2. Select your app: **EABAY (`com.eabay.app`)**.
3. Complete **Data Safety**, **App Content**, and upload `play_store/STORE_LISTING.md` details + privacy policy URL.
4. Navigate to **Release > Internal testing** (first smoke test), then promote to **Production**.
5. Upload `app-release.aab`, enter release notes, and publish.
