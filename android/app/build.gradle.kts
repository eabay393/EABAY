plugins {
    alias(libs.plugins.android.application)
    alias(libs.plugins.kotlin.android)
    alias(libs.plugins.kotlin.compose)
}

fun readConfigValue(propName: String, envName: String, fallback: String = ""): String {
    val prop = project.findProperty(propName)?.toString()?.trim()
    if (!prop.isNullOrEmpty()) return prop
    val env = System.getenv(envName)?.trim()
    if (!env.isNullOrEmpty()) return env
    return fallback
}

fun escapeBuildConfig(value: String): String =
    "\"" + value.replace("\\", "\\\\").replace("\"", "\\\"") + "\""

android {
    namespace = "com.eabay.app"
    compileSdk = 36

    defaultConfig {
        applicationId = "com.eabay.app"
        minSdk = 26
        targetSdk = 36
        versionCode = 1
        versionName = "1.0.0"

        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
        vectorDrawables {
            useSupportLibrary = true
        }

        val apiBaseUrl = readConfigValue("EABAY_API_BASE_URL", "EABAY_API_BASE_URL", "")
        val supabaseUrl = readConfigValue("EABAY_SUPABASE_URL", "VITE_SUPABASE_URL", "https://wnqphtuojbiiftxnpnnp.supabase.co")
        val supabasePublishableKey = readConfigValue(
            "EABAY_SUPABASE_PUBLISHABLE_KEY",
            "VITE_SUPABASE_PUBLISHABLE_KEY",
            "sb_publishable_2SNHNlf4BsMgSs1_vrIKUw_YJjmnmCQ"
        )
        val firebaseWebApiKey = readConfigValue("EABAY_FIREBASE_WEB_API_KEY", "VITE_FIREBASE_API_KEY", "")
        val firebaseProjectId = readConfigValue("EABAY_FIREBASE_PROJECT_ID", "FIREBASE_PROJECT_ID", "gen-lang-client-0422452231")

        buildConfigField("String", "API_BASE_URL", escapeBuildConfig(apiBaseUrl))
        buildConfigField("String", "SUPABASE_URL", escapeBuildConfig(supabaseUrl))
        buildConfigField("String", "SUPABASE_PUBLISHABLE_KEY", escapeBuildConfig(supabasePublishableKey))
        buildConfigField("String", "FIREBASE_WEB_API_KEY", escapeBuildConfig(firebaseWebApiKey))
        buildConfigField("String", "FIREBASE_PROJECT_ID", escapeBuildConfig(firebaseProjectId))
    }

    val releaseKeystorePath = readConfigValue("EABAY_KEYSTORE_PATH", "EABAY_KEYSTORE_PATH", "")
    signingConfigs {
        if (releaseKeystorePath.isNotEmpty()) {
            create("release") {
                storeFile = file(releaseKeystorePath)
                storePassword = readConfigValue("EABAY_KEYSTORE_PASSWORD", "KEYSTORE_PASSWORD", "")
                keyAlias = readConfigValue("EABAY_KEY_ALIAS", "KEY_ALIAS", "eabay")
                keyPassword = readConfigValue("EABAY_KEY_PASSWORD", "KEY_PASSWORD", "")
            }
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
            signingConfig = signingConfigs.findByName("release")
        }
        debug {
            applicationIdSuffix = ".debug"
            isDebuggable = true
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }

    buildFeatures {
        compose = true
        buildConfig = true
    }

    packaging {
        resources {
            excludes += "/META-INF/{AL2.0,LGPL2.1}"
        }
    }
}

dependencies {
    implementation(libs.androidx.core.ktx)
    implementation(libs.androidx.lifecycle.runtime.ktx)
    implementation(libs.androidx.activity.compose)
    implementation(platform(libs.androidx.compose.bom))
    implementation(libs.androidx.ui)
    implementation(libs.androidx.ui.graphics)
    implementation(libs.androidx.ui.tooling.preview)
    implementation(libs.androidx.material3)
    implementation(libs.androidx.material.icons.extended)
    implementation(libs.androidx.navigation.compose)
    implementation(libs.coil.compose)
    implementation(libs.kotlinx.coroutines.android)

    testImplementation(libs.junit)
    androidTestImplementation(libs.androidx.junit)
    androidTestImplementation(libs.androidx.espresso.core)
    androidTestImplementation(platform(libs.androidx.compose.bom))
    androidTestImplementation(libs.androidx.ui.test.junit4)
    debugImplementation(libs.androidx.ui.tooling)
    debugImplementation(libs.androidx.ui.test.manifest)
}
