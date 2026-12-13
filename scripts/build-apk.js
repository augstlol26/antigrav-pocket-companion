import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const JDK_PATH = 'Q:\\Antigravity\\tools\\JDK17\\jdk-17.0.12+7';
process.env.JAVA_HOME = JDK_PATH;
process.env.PATH = `${path.join(JDK_PATH, 'bin')};${process.env.PATH}`;

const ANDROID_SDK = 'Q:\\Antigravity\\tools\\AndroidSDK';
const BUILD_TOOLS = path.join(ANDROID_SDK, 'build-tools', '35.0.0');
const ANDROID_JAR = path.join(ANDROID_SDK, 'platforms', 'android-35', 'android.jar');

const JAVAC = path.join(JDK_PATH, 'bin', 'javac.exe');
const KEYTOOL = path.join(JDK_PATH, 'bin', 'keytool.exe');
const JAR = path.join(JDK_PATH, 'bin', 'jar.exe');
const AAPT2 = path.join(BUILD_TOOLS, 'aapt2.exe');
const D8 = path.join(BUILD_TOOLS, 'd8.bat');
const ZIPALIGN = path.join(BUILD_TOOLS, 'zipalign.exe');
const APKSIGNER = path.join(BUILD_TOOLS, 'apksigner.bat');

const BUILD_DIR = path.join(rootDir, 'android-build');
const GEN_DIR = path.join(BUILD_DIR, 'gen');
const COMPILED_RES = path.join(BUILD_DIR, 'compiled-res');
const BIN_DIR = path.join(BUILD_DIR, 'bin');
const ASSETS_DIR = path.join(BUILD_DIR, 'assets');

console.log('🚀 STARTING NATIVE ANDROID APK BUILD');

// Clean & prepare build directories
[BUILD_DIR, GEN_DIR, COMPILED_RES, BIN_DIR, ASSETS_DIR].forEach((dir) => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});

// Step 1: Copy built web assets to Android assets
const distPath = path.join(rootDir, 'dist');
if (!fs.existsSync(distPath)) {
  console.log('Building web bundle first...');
  execSync('npm run build', { stdio: 'inherit', cwd: rootDir });
}
const targetAssets = path.join(ASSETS_DIR, 'dist');
if (fs.existsSync(targetAssets)) fs.rmSync(targetAssets, { recursive: true, force: true });
fs.cpSync(distPath, targetAssets, { recursive: true });
console.log('✓ Web bundle embedded into Android assets');

// Step 2: Compile Android Resources
console.log('✓ Compiling Android resources with AAPT2...');
const resZip = path.join(COMPILED_RES, 'res.zip');
execSync(`"${AAPT2}" compile --dir "${path.join(rootDir, 'android-src', 'res')}" -o "${resZip}"`, { stdio: 'inherit' });

// Step 3: Link Android Resources & generate R.java
console.log('✓ Linking APK package and generating R.java...');
const unalignedApk = path.join(BUILD_DIR, 'unaligned.apk');
const manifestXml = path.join(rootDir, 'android-src', 'AndroidManifest.xml');
execSync(
  `"${AAPT2}" link -I "${ANDROID_JAR}" --manifest "${manifestXml}" -o "${unalignedApk}" --java "${GEN_DIR}" -A "${ASSETS_DIR}" "${resZip}" --auto-add-overlay`,
  { stdio: 'inherit' }
);

// Step 4: Compile Java Sources
console.log('✓ Compiling Java classes with JDK 17...');
const mainActivityJava = path.join(rootDir, 'android-src', 'src', 'com', 'antigravity', 'companion', 'MainActivity.java');
const rJava = path.join(GEN_DIR, 'com', 'antigravity', 'companion', 'R.java');
execSync(
  `"${JAVAC}" -cp "${ANDROID_JAR}" -d "${BIN_DIR}" "${mainActivityJava}" "${rJava}"`,
  { stdio: 'inherit' }
);

// Step 5: Convert classes to Dalvik Executable (classes.dex)
console.log('✓ Converting bytecode to Dalvik Executable (classes.dex) with D8...');
const compDir = path.join(BIN_DIR, 'com', 'antigravity', 'companion');
const classFiles = fs.readdirSync(compDir)
  .filter(f => f.endsWith('.class'))
  .map(f => `"${path.join(compDir, f)}"`);

execSync(
  `"${D8}" --lib "${ANDROID_JAR}" --output "${BIN_DIR}" ${classFiles.join(' ')}`,
  { stdio: 'inherit' }
);


// Step 6: Add classes.dex into unaligned.apk
console.log('✓ Packaging classes.dex into APK...');
const dexFile = path.join(BIN_DIR, 'classes.dex');
execSync(`"${JAR}" -uf "${unalignedApk}" -C "${BIN_DIR}" classes.dex`, { stdio: 'inherit' });

// Step 7: ZipAlign the APK
console.log('✓ Aligning APK with zipalign...');
const alignedApk = path.join(BUILD_DIR, 'aligned.apk');
if (fs.existsSync(alignedApk)) fs.unlinkSync(alignedApk);
execSync(`"${ZIPALIGN}" -f -p 4 "${unalignedApk}" "${alignedApk}"`, { stdio: 'inherit' });

// Step 8: Create debug keystore if missing
const keystorePath = path.join(BUILD_DIR, 'debug.keystore');
if (!fs.existsSync(keystorePath)) {
  console.log('✓ Generating debug keystore...');
  execSync(
    `"${KEYTOOL}" -genkeypair -v -keystore "${keystorePath}" -storepass android -alias androiddebugkey -keypass android -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Android Debug,O=Android,C=US"`,
    { stdio: 'inherit' }
  );
}

// Step 9: Sign APK with apksigner
console.log('✓ Signing APK with apksigner...');
const finalApk = path.join(BUILD_DIR, 'antigrav-pocket-companion.apk');
execSync(
  `"${APKSIGNER}" sign --ks "${keystorePath}" --ks-pass pass:android --key-pass pass:android --ks-key-alias androiddebugkey --out "${finalApk}" "${alignedApk}"`,
  { stdio: 'inherit' }
);

// Step 10: Copy final APK to public and dist for direct mobile download
const publicApk = path.join(rootDir, 'public', 'antigrav-companion.apk');
const distApk = path.join(rootDir, 'dist', 'antigrav-companion.apk');
fs.copyFileSync(finalApk, publicApk);
if (fs.existsSync(distPath)) {
  fs.copyFileSync(finalApk, distApk);
}

const stats = fs.statSync(finalApk);
const sizeMb = (stats.size / (1024 * 1024)).toFixed(2);

console.log('=================================================================');
console.log('🎉 NATIVE ANDROID APK COMPILED & SIGNED SUCCESSFULLY!');
console.log(`📦 APK File: ${finalApk}`);
console.log(`📊 APK Size: ${sizeMb} MB`);
console.log(`🌐 Ready for direct phone download at /download/antigrav-companion.apk`);
console.log('=================================================================');
