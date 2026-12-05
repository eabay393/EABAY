# EABAY Android Proguard Rules
-keep class com.eabay.app.model.** { *; }
-keepclassmembers class * {
    @androidx.compose.runtime.Composable *;
}
