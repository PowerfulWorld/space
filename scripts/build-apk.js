// ============================================================================
// NEON OVERDRIVE // STANDALONE OFFLINE LOCAL ANDROID APK BUILDER
// 100% Local Build using Google Android SDK & OpenJDK. Zero Cloud Uploads.
// ============================================================================

const fs = require('fs');
const path = require('path');
const { execSync, execFileSync } = require('child_process');

const workspace = path.resolve(__dirname, '..');
const jdkBin = process.env.JDK_BIN || 'C:\\Program Files\\Android\\openjdk\\jdk-21.0.8\\bin';
const androidJar = process.env.ANDROID_JAR || 'C:\\Program Files (x86)\\Android\\android-sdk\\platforms\\android-36\\android.jar';
const buildTools = process.env.BUILD_TOOLS || 'C:\\Users\\a-malakhov\\AppData\\Local\\Android\\Sdk\\build-tools\\36.0.0';

const javac = path.join(jdkBin, 'javac.exe');
const jarTool = path.join(jdkBin, 'jar.exe');
const keytool = path.join(jdkBin, 'keytool.exe');
const aapt2 = path.join(buildTools, 'aapt2.exe');
const d8 = path.join(buildTools, 'd8.bat');
const zipalign = path.join(buildTools, 'zipalign.exe');
const apksigner = path.join(buildTools, 'apksigner.bat');

const buildDir = path.join(workspace, 'build', 'apk');
const outputApk = path.join(workspace, 'neon-overdrive.apk');

console.log('==========================================================');
console.log('🚀 BUILDING NEON OVERDRIVE STANDALONE ANDROID APK (LOCAL)');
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

// 2. Write AndroidManifest.xml
const manifest = `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="com.antigravity.neonoverdrive"
    android:versionCode="1"
    android:versionName="1.0">

    <uses-sdk android:minSdkVersion="24" android:targetSdkVersion="35" />

    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.VIBRATE" />

    <application
        android:label="Neon Overdrive"
        android:icon="@mipmap/ic_launcher"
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
</manifest>`;
fs.writeFileSync(path.join(buildDir, 'AndroidManifest.xml'), manifest, 'utf8');

// 3. Write strings.xml
const strings = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">Neon Overdrive</string>
</resources>`;
fs.writeFileSync(path.join(buildDir, 'res', 'values', 'strings.xml'), strings, 'utf8');

// 4. Write MainActivity.java
const javaSource = `package com.antigravity.neonoverdrive;

import android.app.Activity;
import android.content.pm.ActivityInfo;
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
        setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE);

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
console.log('☕ [3/6] Compiling Java Activity with OpenJDK 21...');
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
  env: { ...process.env, JAVA_HOME: 'C:\\Program Files\\Android\\openjdk\\jdk-21.0.8' },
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
  env: { ...process.env, JAVA_HOME: 'C:\\Program Files\\Android\\openjdk\\jdk-21.0.8' },
  stdio: 'inherit'
});

if (fs.existsSync(outputApk)) {
  const stat = fs.statSync(outputApk);
  const mb = (stat.size / (1024 * 1024)).toFixed(2);
  console.log('==========================================================');
  console.log(`✅ STANDALONE APK CREATED SUCCESSFULLY:`);
  console.log(`   Location: ${outputApk}`);
  console.log(`   Size:     ${mb} MB`);
  console.log(`   Security: 100% Local. Zero third-party cloud uploads.`);
  console.log('==========================================================');
} else {
  console.error('❌ Failed to produce APK.');
  process.exit(1);
}
