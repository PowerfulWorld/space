# ============================================================================
# NEON OVERDRIVE // STANDALONE OFFLINE LOCAL ANDROID APK BUILDER
# Optimized for Samsung Galaxy S21 FE (120Hz AMOLED 2X, Punch-hole cutout, 19.5:9)
# 100% Local Build using Google Android SDK & OpenJDK. Zero Cloud Uploads.
# ============================================================================

$ErrorActionPreference = "Stop"

$workspace = (Get-Item "$PSScriptRoot\..").FullName

# 0. Resolve JDK
$javaHome = if ($env:JAVA_HOME -and (Test-Path "$env:JAVA_HOME\bin\javac.exe")) {
    $env:JAVA_HOME
} elseif (Test-Path "C:\Program Files\Eclipse Adoptium\jdk-17.0.20.101-hotspot\bin\javac.exe") {
    "C:\Program Files\Eclipse Adoptium\jdk-17.0.20.101-hotspot"
} elseif (Test-Path "C:\Program Files\Android\openjdk\jdk-21.0.8\bin\javac.exe") {
    "C:\Program Files\Android\openjdk\jdk-21.0.8"
} else {
    $cmd = Get-Command javac -ErrorAction SilentlyContinue
    if ($cmd) { (Get-Item $cmd.Source).Directory.Parent.FullName } else { "C:\Program Files\Eclipse Adoptium\jdk-17.0.20.101-hotspot" }
}

$jdkBin = "$javaHome\bin"
$env:JAVA_HOME = $javaHome

# Resolve Android SDK
$sdkRoot = if ($env:ANDROID_HOME -and (Test-Path $env:ANDROID_HOME)) {
    $env:ANDROID_HOME
} elseif (Test-Path "$env:LOCALAPPDATA\Android\Sdk") {
    "$env:LOCALAPPDATA\Android\Sdk"
} elseif (Test-Path "C:\Users\tsaur\AppData\Local\Android\Sdk") {
    "C:\Users\tsaur\AppData\Local\Android\Sdk"
} else {
    "C:\Program Files (x86)\Android\android-sdk"
}

# Resolve android.jar
$androidJar = "$sdkRoot\platforms\android-36\android.jar"
if (-not (Test-Path $androidJar)) {
    $latestPlat = Get-ChildItem "$sdkRoot\platforms" -ErrorAction SilentlyContinue | Sort-Object Name -Descending | Select-Object -First 1
    if ($latestPlat) { $androidJar = "$($latestPlat.FullName)\android.jar" }
}

# Resolve Build Tools
$buildTools = "$sdkRoot\build-tools\36.0.0"
if (-not (Test-Path $buildTools)) {
    $latestBt = Get-ChildItem "$sdkRoot\build-tools" -ErrorAction SilentlyContinue | Sort-Object Name -Descending | Select-Object -First 1
    if ($latestBt) { $buildTools = $latestBt.FullName }
}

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
$publicApk = "$workspace\public\neon-overdrive.apk"

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "BUILDING NEON OVERDRIVE STANDALONE ANDROID APK (LOCAL)" -ForegroundColor Cyan
Write-Host "Target Device: Samsung Galaxy S21 FE [120Hz, AMOLED 2X, 19.5:9]" -ForegroundColor Cyan
Write-Host "Java Home:    $javaHome" -ForegroundColor DarkGray
Write-Host "Android SDK:  $sdkRoot" -ForegroundColor DarkGray
Write-Host "Build Tools:  $buildTools" -ForegroundColor DarkGray
Write-Host "==========================================================" -ForegroundColor Cyan

# 1. Clean & create build folders
if (Test-Path $buildDir) {
    Remove-Item -Recurse -Force $buildDir
}
New-Item -ItemType Directory -Force -Path "$buildDir\src\com\antigravity\neonoverdrive" | Out-Null
New-Item -ItemType Directory -Force -Path "$buildDir\assets" | Out-Null
New-Item -ItemType Directory -Force -Path "$buildDir\res\values" | Out-Null
New-Item -ItemType Directory -Force -Path "$buildDir\res\mipmap-xxhdpi" | Out-Null
New-Item -ItemType Directory -Force -Path "$buildDir\gen" | Out-Null
New-Item -ItemType Directory -Force -Path "$buildDir\obj" | Out-Null
New-Item -ItemType Directory -Force -Path "$buildDir\bin" | Out-Null

# Copy app icon
if (Test-Path "$workspace\public\assets\icon.png") {
    Copy-Item "$workspace\public\assets\icon.png" "$buildDir\res\mipmap-xxhdpi\ic_launcher.png" -Force
}

$utf8NoBom = New-Object System.Text.UTF8Encoding($false)
function Write-Utf8File($filePath, $text) {
    [System.IO.File]::WriteAllText($filePath, $text, $utf8NoBom)
}

# 2. Write AndroidManifest.xml (Optimized for 19.5:9 displays and hardware acceleration)
$manifestContent = @'
<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="com.antigravity.neonoverdrive"
    android:versionCode="2"
    android:versionName="2.0.88">

    <uses-sdk android:minSdkVersion="24" android:targetSdkVersion="35" />

    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.VIBRATE" />

    <application
        android:label="Neon Overdrive"
        android:icon="@mipmap/ic_launcher"
        android:hasCode="true"
        android:hardwareAccelerated="true"
        android:resizeableActivity="true"
        android:theme="@android:style/Theme.NoTitleBar.Fullscreen">
        
        <!-- Support up to 21:9 displays (Samsung Galaxy S21 FE 19.5:9) -->
        <meta-data android:name="android.max_aspect" android:value="2.4" />

        <activity
            android:name=".MainActivity"
            android:configChanges="orientation|keyboardHidden|screenSize|screenLayout|smallestScreenSize|uiMode"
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
Write-Utf8File "$buildDir\AndroidManifest.xml" $manifestContent

# 3. Write strings.xml
$stringsContent = @'
<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">Neon Overdrive</string>
</resources>
'@
Write-Utf8File "$buildDir\res\values\strings.xml" $stringsContent

# 4. Write MainActivity.java (Optimized for Samsung Galaxy S21 FE: 120Hz display, Cutout handling, Hardware WebView)
$javaContent = @'
package com.antigravity.neonoverdrive;

import android.app.Activity;
import android.content.pm.ActivityInfo;
import android.os.Build;
import android.os.Bundle;
import android.view.Display;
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
        setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE);

        // Samsung Galaxy S21 FE Display Cutout: extend canvas edge-to-edge past punch-hole camera
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            WindowManager.LayoutParams lp = getWindow().getAttributes();
            lp.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(lp);
        }

        // Samsung Galaxy S21 FE: Request highest refresh rate (120Hz Dynamic AMOLED)
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            try {
                Display display = getDisplay();
                if (display != null) {
                    Display.Mode[] modes = display.getSupportedModes();
                    Display.Mode bestMode = null;
                    for (Display.Mode m : modes) {
                        if (bestMode == null || m.getRefreshRate() > bestMode.getRefreshRate()) {
                            bestMode = m;
                        }
                    }
                    if (bestMode != null && bestMode.getRefreshRate() >= 115.0f) {
                        WindowManager.LayoutParams lp = getWindow().getAttributes();
                        lp.preferredDisplayModeId = bestMode.getModeId();
                        getWindow().setAttributes(lp);
                    }
                }
            } catch (Exception ignored) {}
        }

        hideSystemUI();

        // Hardware-accelerated WebView for fluid 120 FPS WebGL / 2D Canvas
        mWebView = new WebView(this);
        mWebView.setLayerType(View.LAYER_TYPE_HARDWARE, null);
        setContentView(mWebView);

        WebSettings settings = mWebView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setAllowFileAccess(true);
        settings.setAllowContentAccess(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setCacheMode(WebSettings.LOAD_NO_CACHE);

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
Write-Utf8File "$buildDir\src\com\antigravity\neonoverdrive\MainActivity.java" $javaContent

# 5. Copy Web Game assets from public
Write-Host "[1/6] Copying game assets into APK container..." -ForegroundColor Yellow
Copy-Item -Path "$workspace\public\*" -Destination "$buildDir\assets" -Recurse -Force -Exclude "neon-overdrive.apk","game_v1_backup"

# 6. AAPT2 Compile & Link
Write-Host "[2/6] Compiling Android resources with AAPT2..." -ForegroundColor Yellow
& $aapt2 compile --dir "$buildDir\res" -o "$buildDir\compiled_res.zip"
& $aapt2 link "$buildDir\compiled_res.zip" -I $androidJar --manifest "$buildDir\AndroidManifest.xml" -A "$buildDir\assets" --java "$buildDir\gen" -o "$buildDir\bin\unaligned.apk"

# 7. Compile Java to Bytecode
Write-Host "[3/6] Compiling Java Activity with OpenJDK..." -ForegroundColor Yellow
& $javac -cp $androidJar -d "$buildDir\obj" "$buildDir\src\com\antigravity\neonoverdrive\MainActivity.java" "$buildDir\gen\com\antigravity\neonoverdrive\R.java"

# 8. DEX Compilation via D8
Write-Host "[4/6] Compiling bytecode to Dalvik DEX via D8..." -ForegroundColor Yellow
$classFiles = Get-ChildItem "$buildDir\obj\com\antigravity\neonoverdrive\*.class" | Select-Object -ExpandProperty FullName
& $d8 --lib $androidJar --output "$buildDir\bin" $classFiles

# 9. Pack classes.dex into unaligned APK
Write-Host "[5/6] Injecting classes.dex into APK..." -ForegroundColor Yellow
Push-Location "$buildDir\bin"
& $jarTool -uf "$buildDir\bin\unaligned.apk" "classes.dex"
Pop-Location

# 10. ZipAlign 4-byte boundary
Write-Host "[6/6] Aligning & Signing APK with zipalign and apksigner..." -ForegroundColor Yellow
& $zipalign -f -p 4 "$buildDir\bin\unaligned.apk" "$buildDir\bin\aligned.apk"

# 11. Generate Keystore if needed and Sign APK
$keystore = "$buildDir\debug.keystore"
if (-not (Test-Path $keystore)) {
    & $keytool -genkey -v -keystore $keystore -alias androiddebugkey -storepass android -keypass android -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Neon Overdrive,O=Antigravity,C=US"
}

& $apksigner sign --ks $keystore --ks-pass "pass:android" --out $outputApk "$buildDir\bin\aligned.apk"

# Copy to public folder as well
Copy-Item $outputApk $publicApk -Force

if (Test-Path $outputApk) {
    $apkItem = Get-Item $outputApk
    $apkMb = [Math]::Round(($apkItem.Length / 1MB), 2)
    Write-Host "==========================================================" -ForegroundColor Green
    Write-Host "SUCCESS: APK CREATED: $outputApk" -ForegroundColor Green
    Write-Host "   Web Path: $publicApk" -ForegroundColor Green
    Write-Host "   Size:     $apkMb MB" -ForegroundColor Green
    Write-Host "   Target:   Samsung Galaxy S21 FE (120Hz + Full Cutout Ready)" -ForegroundColor Green
    Write-Host "   Security: 100% Local. Zero third-party cloud uploads." -ForegroundColor Green
    Write-Host "==========================================================" -ForegroundColor Green
} else {
    Write-Error "APK file was not created!"
}
