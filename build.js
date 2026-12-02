const fs = require('fs');
const path = require('path');

const distDir = path.resolve(__dirname, 'dist');
const publicDir = path.resolve(__dirname, 'public');
const srcDir = path.resolve(__dirname, 'src');

// 1. Clean and create dist directories
if (fs.existsSync(distDir)) {
  fs.rmSync(distDir, { recursive: true, force: true });
}
fs.mkdirSync(distDir, { recursive: true });
fs.mkdirSync(path.join(distDir, '_nuxt'), { recursive: true });
fs.mkdirSync(path.join(distDir, 'vendor'), { recursive: true });
fs.mkdirSync(path.join(distDir, 'utils'), { recursive: true });

// Helper to copy directory recursively
function copyDirSync(src, dest) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dest, { recursive: true });
  const entries = fs.readdirSync(src, { withFileTypes: true });
  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirSync(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

// 2. Copy public assets into dist
copyDirSync(publicDir, distDir);

// 3. Copy vendor files
copyDirSync(path.join(srcDir, 'vendor'), path.join(distDir, 'vendor'));

// 4. Also ensure /utils/BufferGeometryUtils.js is directly available at /utils/
if (fs.existsSync(path.join(srcDir, 'vendor', 'utils', 'BufferGeometryUtils.js'))) {
  fs.copyFileSync(
    path.join(srcDir, 'vendor', 'utils', 'BufferGeometryUtils.js'),
    path.join(distDir, 'utils', 'BufferGeometryUtils.js')
  );
}

// 5. Copy CSS and JS into _nuxt
fs.copyFileSync(path.join(srcDir, 'style.css'), path.join(distDir, '_nuxt', 'entry.css'));
fs.copyFileSync(path.join(srcDir, 'app.js'), path.join(distDir, '_nuxt', 'app.js'));
fs.copyFileSync(path.join(srcDir, 'entry.js'), path.join(distDir, '_nuxt', 'entry.js'));

// 6. Generate index.html
// 30 wave bars
const waveBars = Array.from({ length: 30 })
  .map(() => '<span data-v-d7a19e82="" class="site-nav__wave-bar" style="transform: scaleY(0.28);"></span>')
  .join('');

const htmlContent = `<!DOCTYPE html>
<html class="lenis" lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>Alaeerk</title>
  <meta name="description" content="AI Engineer And Web Developer">
  <link rel="icon" type="image/x-icon" href="/favicon.ico">
  <script type="importmap">
  {
    "imports": {
      "three": "/vendor/three.module.js",
      "three/addons/": "/vendor/"
    }
  }
  </script>
  <link rel="stylesheet" href="/_nuxt/entry.css">
  <script src="/vendor/gsap.min.js"></script>
  <script src="/vendor/lenis.min.js"></script>
  <script type="module" src="/_nuxt/entry.js"></script>
</head>
<body>
  <div id="__nuxt">
    <div class="scroll-progress-wrap" data-v-76d021a0="">
      <div class="scroll-progress-track" data-v-76d021a0="">
        <div class="scroll-progress-fill" data-v-76d021a0="" style="width: 0%;">
          <div class="scroll-progress-head" data-v-76d021a0=""></div>
        </div>
      </div>
    </div>
    <nav class="site-nav" data-v-d7a19e82="">
      <div class="site-nav__brand" data-v-d7a19e82="">
        <div class="site-nav__title" data-v-d7a19e82=""> Alaeerk </div>
        <div class="site-nav__subtitle" data-v-d7a19e82="">
          No limits here. <br data-v-d7a19e82="">
          Improving every <br data-v-d7a19e82="">
          second.
        </div>
      </div>
      <button type="button" class="site-nav__sound" aria-label="Play music" data-v-d7a19e82="">
        ${waveBars}
      </button>
      <audio src="/audios/DOORS.mp3" preload="metadata" loop="" data-v-d7a19e82=""></audio>
      <a class="site-nav__contact" href="mailto:alaeerk@gmail.com" data-v-d7a19e82="">
        <span data-v-d7a19e82="">3</span>alaeerk@gmail.com 
      </a>
    </nav>
    <section class="heroSection" data-v-b553cda6="">
      <div class="heroBackground" data-v-b553cda6="">
        <div class="heroRow" data-v-b553cda6="">
          <span class="letter" data-v-b553cda6="">A</span>
          <span class="letter" data-v-b553cda6="">L</span>
          <span class="letter" data-v-b553cda6="">A</span>
          <span class="letter" data-v-b553cda6="">E</span>
        </div>
        <div class="heroRow" data-v-b553cda6="">
          <span class="letter" data-v-b553cda6="">E</span>
          <span class="letter" data-v-b553cda6="">R</span>
          <span class="letter" data-v-b553cda6="">K</span>
        </div>
      </div>
    </section>
    <div class="scroll-section" style="height:1450vh;" data-v-b0f9d4d5="">
      <div class="model-container" data-v-b0f9d4d5="">
        <canvas class="three-canvas" data-v-b0f9d4d5=""></canvas>
      </div>
    </div>

    <!-- Admin Mode Gear Button (Keyboard shortcut: 'E') -->
    <button class="admin-gear-btn" id="adminBtn" title="Admin Mode (Edit Content)" aria-label="Admin Settings">⚙</button>

    <!-- Admin Mode Modal -->
    <div class="admin-modal" id="adminModal" style="display: none;">
      <div class="admin-modal-content">
        <div class="admin-header">
          <h2>Edit Portfolio Content</h2>
          <button class="admin-close-btn" id="adminCloseBtn" aria-label="Close Admin Modal">✕</button>
        </div>
        <div class="admin-body">
          <div class="admin-field">
            <label for="adminName">Display Name</label>
            <input type="text" id="adminName" placeholder="Alae Kerkas">
          </div>
          <div class="admin-field">
            <label for="adminSubtitle">Subtitle / Title</label>
            <input type="text" id="adminSubtitle" placeholder="AI Engineer & Web Developer">
          </div>
          <div class="admin-field">
            <label for="adminBio">Bio / About Paragraph (New lines supported)</label>
            <textarea id="adminBio" rows="4" placeholder="Enter bio text..."></textarea>
          </div>
          <div class="admin-field">
            <label for="adminP1Title">Project 1 Title</label>
            <input type="text" id="adminP1Title" placeholder="Project 4 — FullStack Platform">
          </div>
          <div class="admin-field">
            <label for="adminP1Url">Project 1 URL</label>
            <input type="text" id="adminP1Url" placeholder="http://localhost:3000/">
          </div>
          <div class="admin-field">
            <label for="adminP2Title">Project 2 Title</label>
            <input type="text" id="adminP2Title" placeholder="Project 1 — Python & AI System">
          </div>
          <div class="admin-field">
            <label for="adminP2Url">Project 2 URL</label>
            <input type="text" id="adminP2Url" placeholder="http://127.0.0.1:8000/">
          </div>
          <div class="admin-field">
            <label for="adminP3Title">Project 3 Title</label>
            <input type="text" id="adminP3Title" placeholder="Project 6 — YourHome Real Estate">
          </div>
          <div class="admin-field">
            <label for="adminP3Url">Project 3 URL</label>
            <input type="text" id="adminP3Url" placeholder="https://yourhome.ma/">
          </div>
        </div>
        <div class="admin-footer">
          <button class="admin-btn admin-btn-reset" id="adminResetBtn">Reset to Default</button>
          <button class="admin-btn admin-btn-save" id="adminSaveBtn">Save Changes</button>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;

fs.writeFileSync(path.join(distDir, 'index.html'), htmlContent, 'utf-8');
console.log('Build completed successfully -> app/dist');
