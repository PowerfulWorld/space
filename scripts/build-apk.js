// ============================================================================
// NEON OVERDRIVE // STANDALONE OFFLINE LOCAL ANDROID APK BUILDER
// Optimized for Samsung Galaxy S21 FE (120Hz AMOLED 2X, Punch-hole cutout, 19.5:9)
// 100% Local Build using Google Android SDK & OpenJDK. Zero Cloud Uploads.
// ============================================================================

const fs = require('fs');
const path = require('path');
const { execSync, execFileSync } = require('child_process');

const workspace = path.resolve(__dirname, '..');

// 0. Locate OpenJDK and Android SDK
function resolveJavaHome() {
  const candidates = [
    process.env.JAVA_HOME,
    'C:\\Program Files\\Eclipse Adoptium\\jdk-17.0.20.101-hotspot',
    'C:\\Program Files\\Android\\openjdk\\jdk-21.0.8',
    'C:\\Program Files\\Java\\jdk-17',
    'C:\\Program Files\\Java\\jdk-21'
  ].filter(Boolean);

  for (const c of candidates) {
    if (fs.existsSync(path.join(c, 'bin', 'javac.exe'))) {
      return c;
    }
  }
  return 'C:\\Program Files\\Eclipse Adoptium\\jdk-17.0.20.101-hotspot';
}

function resolveAndroidSdk() {
  const candidates = [
    process.env.ANDROID_HOME,
    process.env.ANDROID_SDK_ROOT,
    path.join(process.env.LOCALAPPDATA || 'C:\\Users\\tsaur\\AppData\\Local', 'Android', 'Sdk'),
    'C:\\Program Files (x86)\\Android\\android-sdk'
  ].filter(Boolean);

  for (const c of candidates) {
    if (fs.existsSync(c)) {
      return c;
    }
  }
  return path.join(process.env.LOCALAPPDATA || 'C:\\Users\\tsaur\\AppData\\Local', 'Android', 'Sdk');
}

const javaHome = resolveJavaHome();
const jdkBin = path.join(javaHome, 'bin');
const sdkRoot = resolveAndroidSdk();

// Find latest android.jar
let androidJar = path.join(sdkRoot, 'platforms', 'android-36', 'android.jar');
if (!fs.existsSync(androidJar)) {
  const platformsDir = path.join(sdkRoot, 'platforms');
  if (fs.existsSync(platformsDir)) {
    const plats = fs.readdirSync(platformsDir).sort().reverse();
    for (const p of plats) {
      const candidate = path.join(platformsDir, p, 'android.jar');
      if (fs.existsSync(candidate)) {
        androidJar = candidate;
        break;
      }
    }
  }
}

// Find latest build tools
let buildTools = path.join(sdkRoot, 'build-tools', '36.0.0');
if (!fs.existsSync(buildTools)) {
  const btDir = path.join(sdkRoot, 'build-tools');
  if (fs.existsSync(btDir)) {
    const bts = fs.readdirSync(btDir).sort().reverse();
    if (bts.length > 0) {
      buildTools = path.join(btDir, bts[0]);
    }
  }
}

const javac = path.join(jdkBin, 'javac.exe');
const jarTool = path.join(jdkBin, 'jar.exe');
const keytool = path.join(jdkBin, 'keytool.exe');
const aapt2 = path.join(buildTools, 'aapt2.exe');
const d8 = path.join(buildTools, 'd8.bat');
const zipalign = path.join(buildTools, 'zipalign.exe');
const apksigner = path.join(buildTools, 'apksigner.bat');

const buildDir = path.join(workspace, 'build', 'apk');
const outputApk = path.join(workspace, 'neon-overdrive.apk');
const publicApk = path.join(workspace, 'public', 'neon-overdrive.apk');

console.log('==========================================================');
console.log('🚀 BUILDING NEON OVERDRIVE STANDALONE ANDROID APK (LOCAL)');
console.log('📱 Target Device: Samsung Galaxy S21 FE (120Hz, AMOLED 2X, 19.5:9)');
console.log(`☕ Java Home:    ${javaHome}`);
console.log(`🤖 Android SDK:  ${sdkRoot}`);
console.log(`📦 Build Tools:  ${buildTools}`);
console.log('==========================================================');

// 1. Clean & prepare directory structure
if (fs.existsSync(buildDir)) {
  fs.rmSync(buildDir, { recursive: true, force: true });
}

const dirs = [
  path.join(buildDir, 'src', 'com', 'antigravity', 'neonoverdrive'),
  path.join(buildDir, 'assets'),
  path.join(buildDir, 'res', 'values'),
  path.join(buildDir, 'res', 'mipmap-xxhdpi'),
  path.join(buildDir, 'gen'),
  path.join(buildDir, 'obj'),
  path.join(buildDir, 'bin')
];
dirs.forEach(d => fs.mkdirSync(d, { recursive: true }));

// Copy app icon to Android launcher mipmap resource
const iconSrc = path.join(workspace, 'public', 'assets', 'icon.png');
if (fs.existsSync(iconSrc)) {
  fs.copyFileSync(iconSrc, path.join(buildDir, 'res', 'mipmap-xxhdpi', 'ic_launcher.png'));
}

// 2. Write AndroidManifest.xml (with Samsung Galaxy 19.5:9 aspect ratio and hardware acceleration)
const manifest = `<?xml version="1.0" encoding="utf-8"?>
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
        
        <!-- Support up to 21:9 ultra-wide displays (Samsung Galaxy S21 FE 19.5:9) -->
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
</manifest>`;
fs.writeFileSync(path.join(buildDir, 'AndroidManifest.xml'), manifest, 'utf8');

// 3. Write strings.xml
const strings = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">Neon Overdrive</string>
</resources>`;
fs.writeFileSync(path.join(buildDir, 'res', 'values', 'strings.xml'), strings, 'utf8');

// 4. Write MainActivity.java (Optimized for Samsung Galaxy S21 FE: 120Hz display, Cutout handling, Hardware WebView)
const javaSource = `package com.antigravity.neonoverdrive;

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
`;
fs.writeFileSync(path.join(buildDir, 'src', 'com', 'antigravity', 'neonoverdrive', 'MainActivity.java'), javaSource, 'utf8');

// 5. Copy Web Game assets from public
console.log('📦 [1/6] Copying game assets into Android container...');
fs.cpSync(path.join(workspace, 'public'), path.join(buildDir, 'assets'), {
  recursive: true,
  filter: (src) => !src.includes('neon-overdrive.apk') && !src.includes('game_v1_backup')
});

// 6. AAPT2 Compile & Link
console.log('🔨 [2/6] Compiling Android resources with AAPT2...');
execFileSync(aapt2, [
  'compile',
  '--dir', path.join(buildDir, 'res'),
  '-o', path.join(buildDir, 'compiled_res.zip')
], { stdio: 'inherit' });

execFileSync(aapt2, [
  'link',
  path.join(buildDir, 'compiled_res.zip'),
  '-I', androidJar,
  '--manifest', path.join(buildDir, 'AndroidManifest.xml'),
  '-A', path.join(buildDir, 'assets'),
  '--java', path.join(buildDir, 'gen'),
  '-o', path.join(buildDir, 'bin', 'unaligned.apk')
], { stdio: 'inherit' });

// 7. Compile Java to Bytecode
console.log('☕ [3/6] Compiling Java Activity with OpenJDK...');
const javaFiles = [
  path.join(buildDir, 'src', 'com', 'antigravity', 'neonoverdrive', 'MainActivity.java'),
  path.join(buildDir, 'gen', 'com', 'antigravity', 'neonoverdrive', 'R.java')
];
execFileSync(javac, [
  '-cp', androidJar,
  '-d', path.join(buildDir, 'obj'),
  ...javaFiles
], { stdio: 'inherit' });

// 8. DEX Compilation via D8
console.log('⚡ [4/6] Compiling bytecode to Dalvik DEX via D8...');
const classDir = path.join(buildDir, 'obj', 'com', 'antigravity', 'neonoverdrive');
const classFiles = fs.readdirSync(classDir).filter(f => f.endsWith('.class')).map(f => path.join(classDir, f));

execSync(`"${d8}" --lib "${androidJar}" --output "${path.join(buildDir, 'bin')}" ${classFiles.map(f => `"${f}"`).join(' ')}`, {
  env: { ...process.env, JAVA_HOME: javaHome },
  stdio: 'inherit'
});

// 9. Pack classes.dex into unaligned APK
console.log('📦 [5/6] Injecting classes.dex into APK...');
execFileSync(jarTool, [
  '-uf', path.join(buildDir, 'bin', 'unaligned.apk'),
  '-C', path.join(buildDir, 'bin'),
  'classes.dex'
], { stdio: 'inherit' });

// 10. ZipAlign 4-byte boundary
console.log('📐 [6/6] Aligning & Signing APK with zipalign and apksigner...');
execFileSync(zipalign, [
  '-f', '-p', '4',
  path.join(buildDir, 'bin', 'unaligned.apk'),
  path.join(buildDir, 'bin', 'aligned.apk')
], { stdio: 'inherit' });

// 11. Generate Keystore if needed and Sign APK
const keystore = path.join(buildDir, 'debug.keystore');
if (!fs.existsSync(keystore)) {
  execFileSync(keytool, [
    '-genkey', '-v',
    '-keystore', keystore,
    '-alias', 'androiddebugkey',
    '-storepass', 'android',
    '-keypass', 'android',
    '-keyalg', 'RSA',
    '-keysize', '2048',
    '-validity', '10000',
    '-dname', 'CN=Neon Overdrive,O=Antigravity,C=US'
  ], { stdio: 'inherit' });
}

execSync(`"${apksigner}" sign --ks "${keystore}" --ks-pass pass:android --out "${outputApk}" "${path.join(buildDir, 'bin', 'aligned.apk')}"`, {
  env: { ...process.env, JAVA_HOME: javaHome },
  stdio: 'inherit'
});

// Also copy to public/neon-overdrive.apk for in-browser download
fs.copyFileSync(outputApk, publicApk);

if (fs.existsSync(outputApk)) {
  const stat = fs.statSync(outputApk);
  const mb = (stat.size / (1024 * 1024)).toFixed(2);
  console.log('==========================================================');
  console.log(`✅ STANDALONE APK CREATED SUCCESSFULLY:`);
  console.log(`   Location: ${outputApk}`);
  console.log(`   Web Path: ${publicApk}`);
  console.log(`   Size:     ${mb} MB`);
  console.log(`   Target:   Samsung Galaxy S21 FE (120Hz + Full Cutout Ready)`);
  console.log('==========================================================');
} else {
  console.error('❌ Failed to produce APK.');
  process.exit(1);
}
