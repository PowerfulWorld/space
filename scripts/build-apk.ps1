# ============================================================================
# NEON OVERDRIVE // STANDALONE OFFLINE LOCAL ANDROID APK BUILDER
# 100% Local Build using Google Android SDK & OpenJDK. Zero Cloud Uploads.
# ============================================================================

$ErrorActionPreference = "Stop"

$workspace = (Get-Item "$PSScriptRoot\..").FullName
$jdkBin = if ($env:JDK_BIN) { $env:JDK_BIN } else { "C:\Program Files\Android\openjdk\jdk-21.0.8\bin" }
$androidJar = if ($env:ANDROID_JAR) { $env:ANDROID_JAR } else { "C:\Program Files (x86)\Android\android-sdk\platforms\android-36\android.jar" }
$buildTools = if ($env:BUILD_TOOLS) { $env:BUILD_TOOLS } else { "C:\Users\a-malakhov\AppData\Local\Android\Sdk\build-tools\36.0.0" }

$env:JAVA_HOME = "C:\Program Files\Android\openjdk\jdk-21.0.8"
$env:PATH = "$jdkBin;$buildTools;" + $env:PATH

$javac = "$jdkBin\javac.exe"
$jarTool = "$jdkBin\jar.exe"
$keytool = "$jdkBin\keytool.exe"
$aapt2 = "$buildTools\aapt2.exe"
$d8 = "$buildTools\d8.bat"
$zipalign = "$buildTools\zipalign.exe"
$apksigner = "$buildTools\apksigner.bat"

$buildDir = "$workspace\build\apk"
$outputApk = "$workspace\neon-overdrive.apk"

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "🚀 BUILDING NEON OVERDRIVE STANDALONE ANDROID APK (LOCAL)" -ForegroundColor Cyan
Write-Host "==========================================================" -ForegroundColor Cyan

# 1. Clean & create build folders
if (Test-Path $buildDir) {
    Remove-Item -Recurse -Force $buildDir
}
New-Item -ItemType Directory -Force -Path "$buildDir\src\com\antigravity\neonoverdrive" | Out-Null
New-Item -ItemType Directory -Force -Path "$buildDir\assets" | Out-Null
New-Item -ItemType Directory -Force -Path "$buildDir\res\values" | Out-Null
New-Item -ItemType Directory -Force -Path "$buildDir\gen" | Out-Null
New-Item -ItemType Directory -Force -Path "$buildDir\obj" | Out-Null
New-Item -ItemType Directory -Force -Path "$buildDir\bin" | Out-Null

# 2. Write AndroidManifest.xml
$manifestContent = @'
<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="com.antigravity.neonoverdrive"
    android:versionCode="1"
    android:versionName="1.0">

    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.VIBRATE" />

    <application
        android:label="Neon Overdrive"
        android:hasCode="true"
        android:hardwareAccelerated="true"
        android:theme="@android:style/Theme.NoTitleBar.Fullscreen">
        <activity
            android:name=".MainActivity"
            android:configChanges="orientation|keyboardHidden|screenSize|screenLayout"
            android:screenOrientation="sensorLandscape"
            android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>
'@
Set-Content -Path "$buildDir\AndroidManifest.xml" -Value $manifestContent -Encoding UTF8

# 3. Write strings.xml
$stringsContent = @'
<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">Neon Overdrive</string>
</resources>
'@
Set-Content -Path "$buildDir\res\values\strings.xml" -Value $stringsContent -Encoding UTF8

# 4. Write MainActivity.java
$javaContent = @'
package com.antigravity.neonoverdrive;

import android.app.Activity;
import android.os.Bundle;
import android.view.View;
import android.view.Window;
import android.view.WindowManager;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

public class MainActivity extends Activity {
    private WebView mWebView;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        requestWindowFeature(Window.FEATURE_NO_TITLE);
        getWindow().setFlags(WindowManager.LayoutParams.FLAG_FULLSCREEN,
                WindowManager.LayoutParams.FLAG_FULLSCREEN);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);

        hideSystemUI();

        mWebView = new WebView(this);
        setContentView(mWebView);

        WebSettings settings = mWebView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setAllowFileAccess(true);
        settings.setAllowContentAccess(true);
        settings.setMediaPlaybackRequiresUserGesture(false);

        mWebView.setWebViewClient(new WebViewClient());
        mWebView.loadUrl("file:///android_asset/index.html");
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) {
            hideSystemUI();
        }
    }

    private void hideSystemUI() {
        getWindow().getDecorView().setSystemUiVisibility(
                View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                | View.SYSTEM_UI_FLAG_FULLSCREEN
                | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
    }

    @Override
    protected void onPause() {
        super.onPause();
        if (mWebView != null) {
            mWebView.onPause();
            mWebView.pauseTimers();
        }
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (mWebView != null) {
            mWebView.onResume();
            mWebView.resumeTimers();
        }
        hideSystemUI();
    }

    @Override
    protected void onDestroy() {
        if (mWebView != null) {
            mWebView.destroy();
            mWebView = null;
        }
        super.onDestroy();
    }

    @Override
    public void onBackPressed() {
        if (mWebView != null && mWebView.canGoBack()) {
            mWebView.goBack();
        } else {
            super.onBackPressed();
        }
    }
}
'@
Set-Content -Path "$buildDir\src\com\antigravity\neonoverdrive\MainActivity.java" -Value $javaContent -Encoding UTF8

# 5. Copy Web Game assets from public
Write-Host "📦 Copying game assets into APK container..." -ForegroundColor Yellow
Get-ChildItem -Path "$workspace\public\*" -Exclude "neon-overdrive.apk","game_v1_backup" | Copy-Item -Destination "$buildDir\assets\" -Recurse -Force

# 6. AAPT2 Compile & Link
Write-Host "🔨 Compiling Android resources with AAPT2..." -ForegroundColor Yellow
& $aapt2 compile --dir "$buildDir\res" -o "$buildDir\compiled_res.zip"
& $aapt2 link "$buildDir\compiled_res.zip" -I $androidJar --manifest "$buildDir\AndroidManifest.xml" -A "$buildDir\assets" --java "$buildDir\gen" -o "$buildDir\bin\unaligned.apk"

# 7. Compile Java to Bytecode
Write-Host "☕ Compiling Java Activity..." -ForegroundColor Yellow
& $javac -cp $androidJar -d "$buildDir\obj" "$buildDir\src\com\antigravity\neonoverdrive\MainActivity.java" "$buildDir\gen\com\antigravity\neonoverdrive\R.java"

# 8. DEX Compilation via D8
Write-Host "⚡ Compiling bytecode to Dalvik DEX via D8..." -ForegroundColor Yellow
$classFiles = Get-ChildItem "$buildDir\obj\com\antigravity\neonoverdrive\*.class" | Select-Object -ExpandProperty FullName
& $d8 --output "$buildDir\bin" $classFiles

# 9. Pack classes.dex into unaligned APK
Write-Host "📦 Injecting classes.dex into APK..." -ForegroundColor Yellow
Push-Location "$buildDir\bin"
& $jarTool -uf "$buildDir\bin\unaligned.apk" "classes.dex"
Pop-Location

# 10. ZipAlign 4-byte boundary
Write-Host "📐 Aligning APK with zipalign..." -ForegroundColor Yellow
& $zipalign -f -p 4 "$buildDir\bin\unaligned.apk" "$buildDir\bin\aligned.apk"

# 11. Generate Keystore if needed and Sign APK
Write-Host "🔐 Signing APK with APKSigner..." -ForegroundColor Yellow
$keystore = "$buildDir\debug.keystore"
if (-not (Test-Path $keystore)) {
    & $keytool -genkey -v -keystore $keystore -alias androiddebugkey -storepass android -keypass android -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Neon Overdrive,O=Antigravity,C=US"
}

& $apksigner sign --ks $keystore --ks-pass "pass:android" --out $outputApk "$buildDir\bin\aligned.apk"

if (Test-Path $outputApk) {
    $apkItem = Get-Item $outputApk
    $apkMb = [Math]::Round(($apkItem.Length / 1MB), 2)
    Write-Host '==========================================================' -ForegroundColor Green
    Write-Host ('SUCCESS: APK BUILT: ' + $outputApk + ' (' + $apkMb + ' MB)') -ForegroundColor Green
    Write-Host '100% Local. Zero third-party cloud uploads. Completely private.' -ForegroundColor Green
    Write-Host '==========================================================' -ForegroundColor Green
} else {
    Write-Error 'APK file was not created!'
}
