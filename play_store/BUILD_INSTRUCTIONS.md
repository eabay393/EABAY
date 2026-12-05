# How to Build Signed Android App Bundle (.aab) for Google Play — EABAY

### Prerequisites
1. **Android Studio Ladybug (2024.2.1+) or newer**
2. **JDK 17 or JDK 21**
3. **Android SDK 36** (Android 16 platform installed)

### Step 1: Generate Release Keystore
In the terminal, run:
```bash
keytool -genkey -v -keystore eabay-release-key.jks -keyalg RSA -keysize 2048 -validity 10000 -alias eabay -storetype JKS
```

### Step 2: Configure Signing in `android/app/build.gradle.kts`
Add your release signing configuration:
```kotlin
signingConfigs {
    create("release") {
        storeFile = file("../../eabay-release-key.jks")
        storePassword = System.getenv("KEYSTORE_PASSWORD") ?: "your-store-pass"
        keyAlias = "eabay"
        keyPassword = System.getenv("KEY_PASSWORD") ?: "your-key-pass"
    }
}
buildTypes {
    release {
        isMinifyEnabled = true
        isShrinkResources = true
        signingConfig = signingConfigs.getByName("release")
    }
}
```

### Step 3: Generate Signed Android App Bundle (.aab)
Run the following command from the `android` directory:
```bash
cd android
./gradlew bundleRelease
```
The output bundle will be generated at:
`android/app/build/outputs/bundle/release/app-release.aab`

### Step 4: Upload to Google Play Console
1. Log into [Google Play Console](https://play.google.com/console).
2. Select your app: **EABAY (`com.eabay.app`)**.
3. Navigate to **Release > Production** (or **Internal testing**).
4. Upload `app-release.aab`.
5. Enter the release notes and rollout percentage.
