import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/DRACOLoader.js';
import { RGBELoader } from 'three/addons/RGBELoader.js';

// Configuration
const config = {
  camera: { fov: 18.75, near: 0.5, far: 60 },
  cameraIntroPosition: [0, 10, 5.875],
  cameraPosition: [0, 8.75, 10],
  cameraTarget: [0, -0.35, 0],
  cameraZoom: {
    cameraPosition: [0, 3.925, 10],
    lidRotation: Math.PI / 1.625,
    positionOffset: [0, -3.025, -6.25],
    targetOffset: [0, 0.165, 0]
  },
  model: {
    position: [0, 0.5, 0],
    scaleStart: 1.15,
    scaleEnd: 1.0125,
    rotationOffsetY: Math.PI
  },
  lights: {
    mainLightInitialPos: [0, 232.5, -52.5],
    mainLightFinalPos: [0, 250, -125],
    leftLightInitialPos: [-65, 275, 62.5],
    leftLightFinalPos: [-47.5, 250, -10],
    rightLightInitialPos: [65, 275, 62.5],
    rightLightFinalPos: [47.5, 250, -10],
    fillLightInitialPos: [-115, 80, -35],
    fillLightFinalPos: [-1.125, 1.75, -3.5],
    fillLight2InitialPos: [115, 80, -33],
    fillLight2FinalPos: [1.125, 1.75, -3.5],
    topLightPos: [0, 22.5, 15.25],
    topLightZoomPos: [0, 12.275, 15.25]
  },
  animation: {
    rotationY: Math.PI,
    rotationX_amp: -0.23725 * Math.PI,
    lidRotation: Math.PI / 1.3725,
    lidRestOffset: Math.PI,
    posY_start: -0.5375,
    posY_delta: -0.6625,
    posZ_delta: 0.625
  },
  scrollDistances: {
    rotationVh: 300,
    aboutOverlapVh: 25,
    zoomInVh: 160,
    typingVh: 375,
    scaleVh: 175,
    pauseVh: 65.75,
    zoomOutVh: 160,
    SectionsBGapVh: 12.5,
    projectsFadeInVh: 100,
    skillsFadeOutVh: 100,
    skillsZoomInVh: 160,
    skillsViewVh: 250,
    skillsZoomOutVh: 160,
    closingOverlapVh: 25,
    closingVh: 200,
    endPaddingVh: 62.5
  },
  perf: {
    canvasBgColor: 0x250022
  }
};

// Default Content State
const defaultContent = {
  name: "Alae Kerkas",
  subtitle: "AI Engineer & Web Developer",
  bio: [
    "I'm Alae Kerkas, a full-stack developer passionate about creating digital products",
    "with clean design, modern technologies, and scalable solutions. My goal is to turn ideas",
    "into intuitive, high-quality products that people genuinely enjoy using."
  ],
  projects: [
    { title: "Project 4 — FullStack Platform", url: "http://localhost:3000/", imageSrc: "/projects/Project4.webp" },
    { title: "Project 1 — Python & AI System", url: "http://127.0.0.1:8000/", imageSrc: "/projects/Project1.webp" },
    { title: "Project 6 — YourHome Real Estate", url: "https://yourhome.ma/", imageSrc: "/projects/Project6.webp" }
  ]
};

// Authentic Skills Folders from Original Site
const skillsFolders = [
  {
    name: "FrontEnd",
    color: "#005c5c",
    tag: "INTERFACE",
    description: "Responsive, accessible interfaces built with modern frameworks, clean semantics and reusable components, with close attention to layout, typography, performance and every last pixel across devices.",
    skills: ["HTML", "CSS", "JavaScript", "TypeScript", "React", "Next.js", "Tailwind", "Bootstrap"]
  },
  {
    name: "Animation×3D",
    color: "#005c5c",
    tag: "MOTION",
    description: "Scroll-driven storytelling, fluid page transitions and real-time 3D scenes in the browser, tuned for smooth frame rates so every interaction feels natural, polished and alive.",
    skills: ["GSAP", "Lenis", "Barba.js", "Three.js", "WebGL", "Blender"]
  },
  {
    name: "BackEnd",
    color: "#005c5c",
    tag: "SERVER",
    description: "Robust REST APIs and server logic, from authentication and validation to business rules and integrations, structured to stay fast, secure, well tested and easy to maintain as projects grow.",
    skills: ["Node.js", "Express.js", "Python", "Java", "PHP", "C#", "Laravel"]
  },
  {
    name: "Database",
    color: "#005c5c",
    tag: "DATA",
    description: "Relational and document data models designed for integrity and speed, with clean schemas, indexed queries, migrations and backups that keep data reliable as applications scale.",
    skills: ["MySQL", "PostgreSQL", "MongoDB", "Redis"]
  },
  {
    name: "DevOps×Tools",
    color: "#005c5c",
    tag: "DEPLOY",
    description: "Containerized environments, disciplined version control and automated build and deployment pipelines, plus hosting and edge tooling that keep every project shipping smoothly and reproducibly.",
    skills: ["Docker", "Git", "GitHub", "GitLab", "Cloudflare", "Netlify"]
  },
  {
    name: "Design×Editing",
    color: "#005c5c",
    tag: "VISUALS",
    description: "Visual identity, interface mockups, prototypes and motion edits that turn raw ideas into polished, consistent visuals, from first sketch to the final exported asset.",
    skills: ["Photoshop", "Canva", "Figma", "Adobe After Effects"]
  },
  {
    name: "AI×Data",
    color: "#005c5c",
    tag: "MODELS",
    description: "Data analysis, computer vision and machine learning experiments, from cleaning raw datasets and exploring them to training, evaluating and shipping working models.",
    skills: ["Python", "PyTorch", "Pandas", "NumPy", "OpenCV"]
  }
];

let contentState = { ...defaultContent };

function loadSavedContent() {
  try {
    const saved = localStorage.getItem('alaeerk_custom_content');
    if (saved) {
      const parsed = JSON.parse(saved);
      contentState = { ...defaultContent, ...parsed };
    }
  } catch (err) {
    console.warn('Could not read saved content:', err);
  }
}

// Global functions for Admin & Navigation
let drawScreenGlobal = null;
let switchSectionGlobal = null;
let lenisInstance = null;

// Critically / smoothly damped spring stepper (frame-rate independent)
function createSpring(initial = 0, omega = 8.5, zeta = 1.0) {
  return { x: initial, v: 0, omega, zeta };
}

function stepSpring(spring, target, dt) {
  // Substep if dt is large to guarantee unconditional stability
  const clampedDt = Math.min(dt, 0.05);
  const f = 1 + 2 * clampedDt * spring.zeta * spring.omega;
  const oo = spring.omega * spring.omega;
  const hoo = clampedDt * oo;
  const hhoo = clampedDt * hoo;
  const detInv = 1 / (f + hhoo);
  const detX = f * spring.x + clampedDt * spring.v + hhoo * target;
  const detV = spring.v + hoo * (target - spring.x);
  spring.x = detX * detInv;
  spring.v = detV * detInv;
  if (Math.abs(target - spring.x) < 1e-5 && Math.abs(spring.v) < 1e-5) {
    spring.x = target;
    spring.v = 0;
  }
  return spring.x;
}

function smoothstep(t) {
  const c = Math.min(1, Math.max(0, t));
  return c * c * (3 - 2 * c);
}

// Application Initialization
export function initApp() {
  loadSavedContent();
  initLenis();
  initScrollProgress();
  initAudioBars();
  initHeroAnimation();
  init3DScene();
  initAdminMode();
}

// 1. Lenis Smooth Scrolling (synced with main 3D render loop; native touch momentum on mobile)
function initLenis() {
  if (typeof window.Lenis !== 'undefined') {
    const isTouchDevice =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(pointer: coarse)').matches;

    lenisInstance = new window.Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      syncTouch: !isTouchDevice,
      wheelMultiplier: 1.05,
      touchMultiplier: 1.6
    });

    // Fallback rAF if canvas is unavailable
    if (!document.querySelector('.three-canvas')) {
      function raf(time) {
        lenisInstance.raf(time);
        requestAnimationFrame(raf);
      }
      requestAnimationFrame(raf);
    }
  }
}

// 2. Smooth Scroll Progress Bar
function initScrollProgress() {
  const fill = document.querySelector('.scroll-progress-fill');
  const head = document.querySelector('.scroll-progress-head');
  if (!fill) return;

  let targetProgress = 0;
  let currentProgress = 0;
  let rafRunning = false;

  function readTarget() {
    const scrollY = window.scrollY;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    targetProgress = maxScroll > 0 ? Math.min(1, Math.max(0, scrollY / maxScroll)) : 0;
    if (!rafRunning) {
      rafRunning = true;
      requestAnimationFrame(tick);
    }
  }

  function tick() {
    currentProgress += (targetProgress - currentProgress) * 0.16;
    if (Math.abs(targetProgress - currentProgress) < 0.0002) {
      currentProgress = targetProgress;
      rafRunning = false;
    } else {
      requestAnimationFrame(tick);
    }
    fill.style.width = `${(currentProgress * 100).toFixed(3)}%`;
    if (head) {
      if (currentProgress > 0.004) {
        head.classList.add('visible');
      } else {
        head.classList.remove('visible');
      }
    }
  }

  window.addEventListener('scroll', readTarget, { passive: true });
  readTarget();
}

// 3. Smooth Organic Audio Wave Bars (cubic-eased ramp-up/down & gradient glow)
function initAudioBars() {
  const soundBtn = document.querySelector('.site-nav__sound');
  const audio = document.querySelector('audio');
  const bars = Array.from(document.querySelectorAll('.site-nav__wave-bar'));
  if (!soundBtn || !audio) return;

  const peaks = [
    0.28, 0.48, 0.74, 0.42, 0.9, 0.58, 0.34, 0.82, 0.52, 1.0,
    0.4, 0.68, 0.86, 0.46, 0.76, 0.32, 0.62, 0.94, 0.5, 0.8,
    0.38, 0.72, 0.56, 0.88, 0.44, 0.66, 0.98, 0.54, 0.78, 0.36
  ];
  const barMeta = bars.map((el, idx) => ({
    el,
    peak: peaks[idx % peaks.length],
    duration: 1.44 + (idx % 12) * 0.16,
    phase: idx * 0.09
  }));

  const idleRgb = [0, 92, 92];
  const topRgb = [209, 224, 249];
  const botRgb = [137, 255, 247];
  const idleScale = 0.28;
  const minActiveScale = 0.22;
  const rampMs = 650;

  let animId = null;
  let waveOrigin = 0;
  let intensity = 0;
  let startIntensity = 0;
  let targetIntensity = 0;
  let transitionStart = 0;

  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function lerpRgb(a, b, t) {
    const r = Math.round(a[0] + (b[0] - a[0]) * t);
    const g = Math.round(a[1] + (b[1] - a[1]) * t);
    const bl = Math.round(a[2] + (b[2] - a[2]) * t);
    return `rgb(${r}, ${g}, ${bl})`;
  }

  function setIdleBars() {
    barMeta.forEach(({ el }) => {
      el.style.transform = `scaleY(${idleScale})`;
      el.style.background = '';
      el.style.backgroundColor = '';
      el.style.boxShadow = 'none';
    });
  }
  setIdleBars();

  function tickWave(now) {
    const ts = now || Date.now();
    const rawT = Math.min(1, (ts - transitionStart) / rampMs);
    const easedT = easeInOutCubic(rawT);
    intensity = startIntensity + (targetIntensity - startIntensity) * easedT;

    barMeta.forEach(({ el, peak, duration, phase }) => {
      const cycle = ((ts - waveOrigin) / 1000 / duration + phase) % 1;
      const osc = 0.5 - Math.cos(cycle * Math.PI * 2) * 0.5;
      const activeScale = minActiveScale + (peak - minActiveScale) * osc;
      const scale = idleScale + (activeScale - idleScale) * intensity;
      const cTop = lerpRgb(idleRgb, topRgb, intensity);
      const cBot = lerpRgb(idleRgb, botRgb, intensity);
      const glow = intensity * (0.3 + scale * 0.7);
      el.style.transform = `scaleY(${scale.toFixed(4)})`;
      el.style.background = `linear-gradient(to bottom, ${cTop}, ${cBot})`;
      el.style.boxShadow = glow > 0.01
        ? `0 0 ${(8 + glow * 14).toFixed(1)}px ${(glow * 2.5).toFixed(1)}px rgba(137, 255, 247, ${(glow * 0.32).toFixed(3)})`
        : 'none';
    });

    if (rawT >= 1 && targetIntensity === 0) {
      animId = null;
      setIdleBars();
    } else {
      animId = requestAnimationFrame(tickWave);
    }
  }

  function transitionTo(nextTarget) {
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (!waveOrigin) waveOrigin = now;
    startIntensity = intensity;
    targetIntensity = nextTarget;
    transitionStart = now;
    if (!animId) {
      animId = requestAnimationFrame(tickWave);
    }
  }

  soundBtn.addEventListener('click', async () => {
    try {
      if (audio.paused) {
        await audio.play();
        soundBtn.setAttribute('aria-label', 'Pause music');
        transitionTo(1);
      } else {
        audio.pause();
        soundBtn.setAttribute('aria-label', 'Play music');
        transitionTo(0);
      }
    } catch (e) {
      console.warn('Audio play prevented:', e);
      transitionTo(0);
    }
  });
}

// 4. Hero Section Animation
function initHeroAnimation() {
  const letters = Array.from(document.querySelectorAll('.heroRow .letter'));
  if (!letters.length) return;

  const prefersReduced =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let revealed = false;
  function revealLetters() {
    if (revealed) return;
    revealed = true;
    if (prefersReduced) {
      letters.forEach((l) => {
        l.style.opacity = '1';
        l.style.transform = 'translateY(0)';
        l.style.willChange = 'auto';
      });
      return;
    }
    if (typeof window.gsap !== 'undefined') {
      window.gsap.fromTo(
        letters,
        { opacity: 0, y: 46 },
        {
          opacity: 1,
          y: 0,
          stagger: 0.11,
          duration: 1.9,
          ease: 'power3.out',
          force3D: true,
          onComplete: () => {
            letters.forEach((l) => {
              l.style.willChange = 'auto';
            });
          }
        }
      );
    } else {
      letters.forEach((l, idx) => {
        l.style.transition = `opacity 1.2s cubic-bezier(0.22, 1, 0.36, 1) ${idx * 90}ms, transform 1.2s cubic-bezier(0.22, 1, 0.36, 1) ${idx * 90}ms`;
        l.style.opacity = '1';
        l.style.transform = 'translateY(0)';
      });
    }
  }

  // Trigger smoothly once fonts are ready
  const startAfterFonts = () => setTimeout(revealLetters, 160);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(startAfterFonts).catch(startAfterFonts);
  } else {
    startAfterFonts();
  }
  window.addEventListener('scroll', revealLetters, { once: true, passive: true });
  window.addEventListener('pointerdown', revealLetters, { once: true, passive: true });
}

// Pixel Folder Icon Bitmap
const folderBitmap = [
  '0111111000000000',
  '0111111000000000',
  '1111111111111111',
  '1111111111111111',
  '1111111111111111',
  '1111111111111111',
  '1111111111111111',
  '1111111111111111',
  '1111111111111111',
  '1111111111111111',
  '1111111111111111',
  '1111111111111111'
];

function drawFolderIcon(ctx, x, y, width, color) {
  const cell = width / 16;
  ctx.fillStyle = color;
  // Crisp 2-rect pixel folder (86x faster than 172 per-pixel fillRect calls)
  ctx.fillRect(Math.round(x + cell), Math.round(y), Math.ceil(cell * 6), Math.ceil(cell * 2));
  ctx.fillRect(Math.round(x), Math.round(y + cell * 2), Math.ceil(width), Math.ceil(cell * 10));
}

// 5. 3D WebGL Scene & Laptop Model
function init3DScene() {
  const canvas = document.querySelector('.three-canvas');
  if (!canvas) return;

  // 3D Model Meshes (declared early to prevent TDZ ReferenceError)
  let model = null;
  let lidMesh = null;
  let displayMesh = null;
  let keyboardMesh = null;
  let keysTextMesh = null;
  let powerLedMesh = null;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(config.perf.canvasBgColor);

  const isMobileViewport = () => window.innerWidth <= 768;

  const camera = new THREE.PerspectiveCamera(
    config.camera.fov,
    window.innerWidth / Math.max(1, window.innerHeight),
    config.camera.near,
    config.camera.far
  );
  camera.position.set(...config.cameraIntroPosition);
  camera.lookAt(...config.cameraTarget);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance'
  });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobileViewport() ? 1.5 : 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  // Studio Lights
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.55);
  scene.add(ambientLight);

  const mainLight = new THREE.DirectionalLight(0xdcd0f0, 4.5);
  mainLight.position.set(...config.lights.mainLightInitialPos);
  mainLight.castShadow = true;
  const shadowSize = isMobileViewport() ? 512 : 1024;
  mainLight.shadow.mapSize.set(shadowSize, shadowSize);
  scene.add(mainLight);

  const leftLight = new THREE.DirectionalLight(0x00fed8, 2.2);
  leftLight.position.set(...config.lights.leftLightInitialPos);
  scene.add(leftLight);

  const rightLight = new THREE.DirectionalLight(0xefe0f9, 2.2);
  rightLight.position.set(...config.lights.rightLightInitialPos);
  scene.add(rightLight);

  const topLight = new THREE.PointLight(0xffffff, 2.2, 50);
  topLight.position.set(...config.lights.topLightPos);
  scene.add(topLight);

  // HDR Environment
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  pmremGenerator.compileEquirectangularShader();
  const rgbeLoader = new RGBELoader();

  rgbeLoader.load('/textures/cyclorama_hard_light_1k.hdr', (texture) => {
    const envMap = pmremGenerator.fromEquirectangular(texture).texture;
    scene.environment = envMap;
    texture.dispose();
  }, undefined, (err) => console.warn('HDR load failed:', err));

  // Preload & pre-scale screen media into exact-size offscreen canvases (zero decode/resize hitch)
  function createCachedCanvas(img, targetW, targetH) {
    try {
      const c = document.createElement('canvas');
      c.width = targetW;
      c.height = targetH;
      const cctx = c.getContext('2d');
      if (cctx && cctx.drawImage) {
        cctx.drawImage(img, 0, 0, targetW, targetH);
        return c;
      }
    } catch (e) {}
    return img;
  }

  const meImage = new Image();
  meImage.src = '/images/Me.png';
  let meImageLoaded = false;
  let meCachedSource = meImage;
  meImage.onload = () => {
    const finish = () => {
      meCachedSource = createCachedCanvas(meImage, 214, 310);
      meImageLoaded = true;
      markScreenDirty(true);
    };
    if (meImage.decode) meImage.decode().then(finish).catch(finish);
    else finish();
  };

  const projectImages = contentState.projects.map((p) => {
    const img = new Image();
    img.src = p.imageSrc;
    const item = { ...p, img, cachedSource: img, loaded: false };
    img.onload = () => {
      const finish = () => {
        item.cachedSource = createCachedCanvas(img, 882, 358);
        item.loaded = true;
        markScreenDirty(true);
      };
      if (img.decode) img.decode().then(finish).catch(finish);
      else finish();
    };
    return item;
  });

  // Video Avatar (pixelatedMe)
  const videoEl = document.createElement('video');
  videoEl.src = '/videos/pixelatedMe.webm';
  videoEl.muted = true;
  videoEl.loop = true;
  videoEl.playsInline = true;
  videoEl.crossOrigin = 'anonymous';
  videoEl.autoplay = true;
  videoEl.play().catch(() => {});
  if (videoEl.addEventListener) {
    videoEl.addEventListener('canplay', () => markScreenDirty(true));
    videoEl.addEventListener('loadeddata', () => markScreenDirty(true));
  }
  window.addEventListener('click', () => { if (videoEl.paused) videoEl.play().catch(() => {}); }, { once: true });
  window.addEventListener('scroll', () => { if (videoEl.paused) videoEl.play().catch(() => {}); }, { once: true });

  const videoCanvas = document.createElement('canvas');
  videoCanvas.width = 152;
  videoCanvas.height = 152;
  const vctx = videoCanvas.getContext('2d', { willReadFrequently: true });

  // 2D Canvas Texture for 3D Laptop Screen (944 x 590)
  const screenCanvas = document.createElement('canvas');
  screenCanvas.width = 944;
  screenCanvas.height = 590;
  const ctx = screenCanvas.getContext('2d', { alpha: false });
  const screenTexture = new THREE.CanvasTexture(screenCanvas);
  screenTexture.colorSpace = THREE.SRGBColorSpace;
  screenTexture.wrapS = THREE.ClampToEdgeWrapping;
  screenTexture.wrapT = THREE.ClampToEdgeWrapping;
  screenTexture.generateMipmaps = false;
  if (typeof THREE.LinearFilter !== 'undefined') {
    screenTexture.minFilter = THREE.LinearFilter;
    screenTexture.magFilter = THREE.LinearFilter;
  }
  screenTexture.flipY = false;
  if (screenTexture.repeat && screenTexture.repeat.set) {
    screenTexture.repeat.set(-1, 1);
  }
  if (screenTexture.offset && screenTexture.offset.set) {
    screenTexture.offset.set(1, 0);
  }
  if (screenTexture.updateMatrix) {
    screenTexture.updateMatrix();
  }
  screenTexture.matrixAutoUpdate = false;
  screenTexture.anisotropy = 4;

  let activeProjectIndex = 0;
  const sectionList = ['about', 'work', 'skills'];
  let currentSectionIndex = 0;
  let currentSectionName = 'about';
  let openedFolderIndex = null;

  // Interactive bounding boxes & hover/transition state for laptop screen
  let screenHitBoxes = [];
  let cachedContentHitBoxes = [];
  let hoveredHitKey = null;
  let screenTransitionStart = 0;
  let screenTransitionDir = 1;
  const screenTransitionMs = 220;
  let screenDirty = true;
  let contentDirty = true;

  // Reusable gradients (zero per-frame gradient allocations)
  const bgGrad = ctx.createLinearGradient(0, 0, screenCanvas.width, screenCanvas.height);
  bgGrad.addColorStop(0, '#121521');
  bgGrad.addColorStop(0.55, '#10131e');
  bgGrad.addColorStop(1, '#171124');

  const headerGrad = ctx.createLinearGradient(0, 0, screenCanvas.width, 0);
  headerGrad.addColorStop(0, '#261438');
  headerGrad.addColorStop(0.55, '#19192e');
  headerGrad.addColorStop(1, '#0e253b');

  const lineGrad = ctx.createLinearGradient(0, 52, screenCanvas.width, 52);
  lineGrad.addColorStop(0, 'rgba(239, 224, 249, 0.16)');
  lineGrad.addColorStop(0.5, 'rgba(0, 254, 216, 0.35)');
  lineGrad.addColorStop(1, 'rgba(239, 224, 249, 0.12)');

  // Offscreen content buffer so slide-in transitions blit 1 bitmap instead of redrawing vectors/text every frame
  const contentBufferCanvas = document.createElement('canvas');
  contentBufferCanvas.width = screenCanvas.width;
  contentBufferCanvas.height = screenCanvas.height;
  const cctx = contentBufferCanvas.getContext('2d');

  // Pre-rendered Skills overview cache (pre-warms Rubik Pixels glyphs & 7 cards at startup!)
  const skillsGridCacheCanvas = document.createElement('canvas');
  skillsGridCacheCanvas.width = screenCanvas.width;
  skillsGridCacheCanvas.height = screenCanvas.height;
  const sgctx = skillsGridCacheCanvas.getContext('2d');
  let skillsGridCached = false;
  let skillsGridHitBoxes = [];

  function buildSkillsGridCache() {
    if (!sgctx) return;
    if (sgctx.clearRect) sgctx.clearRect(0, 0, skillsGridCacheCanvas.width, skillsGridCacheCanvas.height);
    skillsGridHitBoxes = [];
    drawSkillsGridTo(sgctx, null, skillsGridHitBoxes);
    skillsGridCached = true;
  }

  function drawSkillsGridTo(targetCtx, activeHoverKey, hitList) {
    targetCtx.fillStyle = '#f5e9ff';
    targetCtx.font = '400 30px "Rubik Pixels", monospace';
    targetCtx.fillText('SKILLS & TECHNOLOGIES', 45, 92);

    targetCtx.fillStyle = '#d1e0f9';
    targetCtx.font = '500 12.5px "Manrope", sans-serif';
    targetCtx.fillText('Click any folder on the 3D model to inspect tools & experience', 45, 115);

    const colW = 415;
    const rowH = 82;
    skillsFolders.forEach((f, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const x = 45 + col * (colW + 25);
      const y = 135 + row * (rowH + 12);
      const folderKey = `folder:${idx}`;
      const isHovered = activeHoverKey === folderKey;

      targetCtx.fillStyle = isHovered ? '#22273a' : '#181b26';
      targetCtx.beginPath();
      targetCtx.roundRect(x, y, colW, rowH, 8);
      targetCtx.fill();

      targetCtx.strokeStyle = isHovered ? '#00fed8' : 'rgba(239, 224, 249, 0.08)';
      targetCtx.lineWidth = isHovered ? 1.6 : 1;
      targetCtx.beginPath();
      targetCtx.roundRect(x, y, colW, rowH, 8);
      targetCtx.stroke();

      drawFolderIcon(targetCtx, x + 14, y + 15, 34, isHovered ? '#00fed8' : f.color);

      targetCtx.fillStyle = isHovered ? '#008078' : '#005c5c';
      targetCtx.beginPath();
      targetCtx.roundRect(x + 58, y + 14, 76, 20, 4);
      targetCtx.fill();
      targetCtx.fillStyle = '#efe0f9';
      targetCtx.font = '700 10px "Manrope", sans-serif';
      targetCtx.fillText(f.tag, x + 66, y + 28);

      targetCtx.fillStyle = isHovered ? '#ffffff' : '#f5e9ff';
      targetCtx.font = '700 16px "Unigeo-Regular", sans-serif';
      targetCtx.fillText(f.name, x + 144, y + 29);

      targetCtx.fillStyle = isHovered ? '#d7cee6' : '#b8adc5';
      targetCtx.font = '11.5px "Manrope", sans-serif';
      targetCtx.fillText(f.skills.slice(0, 5).join(' • '), x + 14, y + 60);

      hitList.push({
        key: folderKey,
        type: 'folder',
        index: idx,
        x,
        y,
        w: colW,
        h: rowH
      });
    });
  }

  function markScreenDirty(withContent = true) {
    screenDirty = true;
    if (withContent) contentDirty = true;
  }

  function triggerScreenTransition(dir = 1) {
    screenTransitionDir = dir;
    screenTransitionStart = typeof performance !== 'undefined' ? performance.now() : Date.now();
    markScreenDirty(true);
  }

  function getTransitionState(nowTs) {
    if (!screenTransitionStart) return { alpha: 1, offset: 0, active: false };
    const elapsed = (nowTs || (typeof performance !== 'undefined' ? performance.now() : Date.now())) - screenTransitionStart;
    if (elapsed >= screenTransitionMs) {
      screenTransitionStart = 0;
      return { alpha: 1, offset: 0, active: false };
    }
    const raw = Math.max(0, Math.min(1, elapsed / screenTransitionMs));
    const eased = 1 - Math.pow(1 - raw, 3);
    return {
      alpha: 0.25 + 0.75 * eased,
      offset: (1 - eased) * 18 * screenTransitionDir,
      active: true
    };
  }

  function renderSectionContentBuffer(section) {
    cachedContentHitBoxes = [];
    if (!cctx) return;
    if (cctx.clearRect) cctx.clearRect(0, 0, contentBufferCanvas.width, contentBufferCanvas.height);

    if (section === 'about') {
      // Big background typography - high-contrast visible slate-indigo
      cctx.fillStyle = '#242a3d';
      cctx.font = '700 76px "RF Dewi", sans-serif';
      cctx.fillText('CREATIVE', 40, 138);
      cctx.fillText('DEVELOPER', 40, 212);
      cctx.textAlign = 'right';
      cctx.fillText('DIGITAL', screenCanvas.width - 40, 278);
      cctx.fillText('ENGINEERING', screenCanvas.width - 40, 348);
      cctx.fillText('& AI JUNIOR', screenCanvas.width - 40, 418);
      cctx.textAlign = 'left';

      // Profile photo (centered)
      const px = 365, py = 85, pw = 214, ph = 310;
      if (meImageLoaded) {
        cctx.save();
        cctx.beginPath();
        cctx.roundRect(px, py, pw, ph, 10);
        cctx.clip();
        cctx.drawImage(meCachedSource, px, py, pw, ph);
        cctx.restore();

        cctx.strokeStyle = '#00fed8';
        cctx.lineWidth = 2.2;
        cctx.beginPath();
        cctx.roundRect(px, py, pw, ph, 10);
        cctx.stroke();
      } else {
        cctx.fillStyle = '#1c2030';
        cctx.beginPath();
        cctx.roundRect(px, py, pw, ph, 10);
        cctx.fill();
        cctx.fillStyle = '#00fed8';
        cctx.font = '700 16px "Unigeo-Regular", sans-serif';
        cctx.fillText('ALAE KERKAS', px + 40, py + ph / 2);
      }

      // Video avatar (pixelatedMe)
      if (videoEl.readyState >= 2) {
        try {
          vctx.clearRect(0, 0, 152, 152);
          vctx.drawImage(videoEl, 0, 0, 152, 152);
          const frame = vctx.getImageData(0, 0, 152, 152);
          const d = frame.data;
          for (let i = 0; i < d.length; i += 4) {
            const r = d[i], g = d[i + 1], b = d[i + 2];
            if (g > 80 && g > r * 1.25 && g > b * 1.25) {
              d[i + 3] = 0;
            }
          }
          vctx.putImageData(frame, 0, 0);
          cctx.drawImage(videoCanvas, 690, 84, 152, 152);
        } catch (e) {
          cctx.drawImage(videoEl, 690, 84, 152, 152);
        }
      } else if (meImageLoaded) {
        cctx.save();
        cctx.beginPath();
        cctx.arc(690 + 76, 84 + 76, 68, 0, Math.PI * 2);
        cctx.clip();
        cctx.drawImage(meImage, 365 + 35, 100, 144, 144, 690, 84, 152, 152);
        cctx.restore();
      }

      // Name & title badge
      cctx.fillStyle = '#00fed8';
      cctx.font = '700 22px "Unigeo-Regular", sans-serif';
      cctx.fillText(contentState.name, 40, 458);
      cctx.fillStyle = '#dcd3ea';
      cctx.font = '600 13px "Manrope", sans-serif';
      cctx.fillText(contentState.subtitle, 40, 480);

      // Bio text lines
      cctx.fillStyle = '#f5f2fa';
      cctx.font = '500 12.5px "Manrope", sans-serif';
      const lines = contentState.bio;
      lines.forEach((line, i) => {
        cctx.fillText(line, 40, 502 + i * 16);
      });

    } else if (section === 'work') {
      const pMedia = projectImages[activeProjectIndex];
      const pLive = contentState.projects[activeProjectIndex] || pMedia;
      const pTitle = pLive.title || pMedia.title;
      const pUrl = pLive.url || pMedia.url;
      const isCardHovered = hoveredHitKey === 'project_open';

      cctx.fillStyle = '#181b26';
      cctx.beginPath();
      cctx.roundRect(30, 65, screenCanvas.width - 60, 452, 10);
      cctx.fill();

      cctx.strokeStyle = isCardHovered ? 'rgba(0, 254, 216, 0.7)' : 'rgba(239, 224, 249, 0.14)';
      cctx.lineWidth = isCardHovered ? 2 : 1;
      cctx.beginPath();
      cctx.roundRect(30, 65, screenCanvas.width - 60, 452, 10);
      cctx.stroke();

      cctx.fillStyle = '#232738';
      cctx.beginPath();
      cctx.roundRect(30, 65, screenCanvas.width - 60, 42, [10, 10, 0, 0]);
      cctx.fill();

      cctx.fillStyle = '#ff5f56';
      cctx.beginPath(); cctx.arc(55, 86, 6, 0, Math.PI * 2); cctx.fill();
      cctx.fillStyle = '#ffbd2e';
      cctx.beginPath(); cctx.arc(75, 86, 6, 0, Math.PI * 2); cctx.fill();
      cctx.fillStyle = '#27c93f';
      cctx.beginPath(); cctx.arc(95, 86, 6, 0, Math.PI * 2); cctx.fill();

      cctx.fillStyle = '#10131c';
      cctx.beginPath();
      cctx.roundRect(120, 72, screenCanvas.width - 240, 28, 6);
      cctx.fill();
      cctx.fillStyle = '#00fed8';
      cctx.font = '600 12px "Manrope", sans-serif';
      cctx.fillText('🔗 ' + pUrl + ' • CLICK DISPLAY TO OPEN DEMO ↗', 136, 90);

      if (pMedia && pMedia.loaded) {
        cctx.drawImage(pMedia.cachedSource || pMedia.img, 31, 107, screenCanvas.width - 62, 358);
      } else {
        cctx.fillStyle = '#141722';
        cctx.fillRect(31, 107, screenCanvas.width - 62, 358);
        cctx.fillStyle = '#00fed8';
        cctx.font = '700 28px "Unigeo-Regular", sans-serif';
        cctx.fillText(pTitle, 60, 260);
        cctx.fillStyle = '#ffffff';
        cctx.font = '500 14px "Manrope", sans-serif';
        cctx.fillText('Click to launch full interactive live deployment: ' + pUrl, 60, 295);
      }

      cctx.fillStyle = '#181b26';
      cctx.beginPath();
      cctx.roundRect(30, 465, screenCanvas.width - 60, 52, [0, 0, 10, 10]);
      cctx.fill();
      cctx.fillStyle = '#efe0f9';
      cctx.font = '700 16px "Unigeo-Regular", sans-serif';
      cctx.fillText(pTitle, 45, 496);

      projectImages.forEach((_, idx) => {
        const dotX = screenCanvas.width - 108 + idx * 26;
        const dotY = 492;
        const dotKey = `project_dot:${idx}`;
        const isActiveDot = idx === activeProjectIndex;
        const isHoverDot = hoveredHitKey === dotKey;

        cctx.fillStyle = isActiveDot ? '#00fed8' : isHoverDot ? '#b2f7ef' : '#454a62';
        cctx.beginPath();
        cctx.arc(dotX, dotY, isActiveDot || isHoverDot ? 7 : 5.5, 0, Math.PI * 2);
        cctx.fill();

        cachedContentHitBoxes.push({
          key: dotKey,
          type: 'project_dot',
          index: idx,
          x: dotX - 11,
          y: dotY - 11,
          w: 22,
          h: 22
        });
      });

      cachedContentHitBoxes.push({
        key: 'project_open',
        type: 'project_open',
        url: pUrl,
        x: 30,
        y: 65,
        w: screenCanvas.width - 60,
        h: 452
      });

    } else if (section === 'skills') {
      if (openedFolderIndex === null) {
        const isFolderHover = hoveredHitKey && hoveredHitKey.startsWith('folder:');
        if (skillsGridCached && !isFolderHover) {
          // Instant 1:1 blit from pre-warmed Skills bitmap (zero glyph rasterization stall!)
          cctx.drawImage(skillsGridCacheCanvas, 0, 0);
          cachedContentHitBoxes = skillsGridHitBoxes.slice();
        } else {
          drawSkillsGridTo(cctx, hoveredHitKey, cachedContentHitBoxes);
        }
      } else {
        const folder = skillsFolders[openedFolderIndex];
        const isCloseHover = hoveredHitKey === 'folder_close';

        cctx.fillStyle = '#1c2132';
        cctx.font = '700 70px "RF Dewi", sans-serif';
        cctx.fillText(folder.name.toUpperCase(), 45, 140);

        const closeX = screenCanvas.width - 230;
        const closeY = 70;
        cctx.fillStyle = isCloseHover ? '#00fed8' : '#222738';
        cctx.beginPath();
        cctx.roundRect(closeX, closeY, 195, 36, 18);
        cctx.fill();
        cctx.strokeStyle = '#00fed8';
        cctx.lineWidth = 1.5;
        cctx.stroke();
        cctx.fillStyle = isCloseHover ? '#0b0e17' : '#00fed8';
        cctx.font = '700 12px "Manrope", sans-serif';
        cctx.fillText('✕ BACK TO FOLDERS', closeX + 26, closeY + 23);

        cachedContentHitBoxes.push({
          key: 'folder_close',
          type: 'folder_close',
          x: closeX,
          y: closeY,
          w: 195,
          h: 36
        });

        cctx.fillStyle = '#005c5c';
        cctx.beginPath();
        cctx.roundRect(45, 75, 84, 24, 4);
        cctx.fill();
        cctx.fillStyle = '#efe0f9';
        cctx.font = '700 11px "Manrope", sans-serif';
        cctx.fillText(folder.tag, 54, 91);

        cctx.fillStyle = '#f5e9ff';
        cctx.font = '700 24px "Unigeo-Regular", sans-serif';
        cctx.fillText(folder.name, 142, 94);

        cctx.fillStyle = '#f3effa';
        cctx.font = '400 14px "Manrope", sans-serif';
        wrapText(cctx, folder.description, 45, 175, 850, 22);

        cctx.fillStyle = '#00fed8';
        cctx.font = '700 15px "Unigeo-Regular", sans-serif';
        cctx.fillText('TECHNOLOGIES & TOOLS:', 45, 275);

        folder.skills.forEach((skill, sIdx) => {
          const sx = 45 + (sIdx % 4) * 215;
          const sy = 300 + Math.floor(sIdx / 4) * 44;

          cctx.fillStyle = '#1f2436';
          cctx.beginPath();
          cctx.roundRect(sx, sy, 200, 34, 6);
          cctx.fill();

          cctx.strokeStyle = 'rgba(0, 254, 216, 0.22)';
          cctx.lineWidth = 1;
          cctx.stroke();

          cctx.fillStyle = '#00fed8';
          cctx.fillRect(sx + 12, sy + 13, 8, 8);

          cctx.fillStyle = '#ffffff';
          cctx.font = '600 13px "Manrope", sans-serif';
          cctx.fillText(skill, sx + 28, sy + 22);
        });
      }
    }

    contentDirty = false;
  }

  function drawScreen(section = 'about', nowTs = null, forceContent = false) {
    if (forceContent || contentDirty) {
      renderSectionContentBuffer(section);
    }

    screenHitBoxes = [];
    const { alpha: contentAlpha, offset: contentOffset } = getTransitionState(nowTs);

    // Base background
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, screenCanvas.width, screenCanvas.height);

    // Header bar
    ctx.fillStyle = headerGrad;
    ctx.fillRect(0, 0, screenCanvas.width, 52);

    ctx.fillStyle = lineGrad;
    ctx.fillRect(0, 51, screenCanvas.width, 1.5);

    ctx.fillStyle = '#00fed8';
    ctx.beginPath();
    ctx.arc(20, 27, 3.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#efe0f9';
    ctx.font = '700 13px "Unigeo-Regular", sans-serif';
    ctx.fillText('ALAEKERKAS // LAPTOP OS', 32, 32);

    const tabs = [
      { id: 'about', label: '[ 1. ABOUT ]', x: 480, w: 120 },
      { id: 'work', label: '[ 2. WORK ]', x: 615, w: 110 },
      { id: 'skills', label: '[ 3. SKILLS ]', x: 740, w: 110 }
    ];

    tabs.forEach((tab) => {
      const hitKey = `tab:${tab.id}`;
      const isCurrent = section === tab.id;
      const isHovered = hoveredHitKey === hitKey;

      if (isCurrent || isHovered) {
        ctx.fillStyle = isCurrent ? 'rgba(0, 254, 216, 0.12)' : 'rgba(239, 224, 249, 0.08)';
        ctx.beginPath();
        ctx.roundRect(tab.x - 10, 10, tab.w, 32, 6);
        ctx.fill();
      }

      if (isCurrent) {
        ctx.fillStyle = '#00fed8';
        ctx.fillRect(tab.x - 4, 48, tab.w - 12, 2.5);
      }

      ctx.fillStyle = isCurrent ? '#00fed8' : isHovered ? '#efe0f9' : '#8d82a3';
      ctx.font = isCurrent ? '700 13px "Unigeo-Regular", sans-serif' : '600 12px "Manrope", sans-serif';
      ctx.fillText(tab.label, tab.x, 31);
      screenHitBoxes.push({ key: hitKey, type: 'tab', tab: tab.id, x: tab.x - 10, y: 8, w: tab.w, h: 36 });
    });

    // Composite cached section bitmap with smooth slide + fade (1 single fast blit!)
    ctx.save();
    ctx.globalAlpha = contentAlpha;
    ctx.drawImage(contentBufferCanvas, Math.round(contentOffset), 0);
    ctx.restore();

    for (let i = 0; i < cachedContentHitBoxes.length; i++) {
      screenHitBoxes.push(cachedContentHitBoxes[i]);
    }

    // BUILT-IN ON-SCREEN ARROW BUTTONS (at bottom of 3D laptop display)
    const btnY = 532;
    const btnW = 125;
    const btnH = 40;
    const isPrevHover = hoveredHitKey === 'prev';
    const isNextHover = hoveredHitKey === 'next';

    // Prev Button
    ctx.fillStyle = isPrevHover ? '#00fed8' : '#181b26';
    ctx.beginPath();
    ctx.roundRect(30, btnY, btnW, btnH, 8);
    ctx.fill();
    ctx.strokeStyle = '#00fed8';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = isPrevHover ? '#0b0e17' : '#00fed8';
    ctx.font = '700 13px "Unigeo-Regular", sans-serif';
    ctx.fillText('◀ PREV', 62, btnY + 25);

    screenHitBoxes.push({
      key: 'prev',
      type: 'prev',
      x: 30,
      y: btnY,
      w: btnW,
      h: btnH
    });

    // Next Button
    const nextX = screenCanvas.width - 30 - btnW;
    ctx.fillStyle = isNextHover ? '#00fed8' : '#181b26';
    ctx.beginPath();
    ctx.roundRect(nextX, btnY, btnW, btnH, 8);
    ctx.fill();
    ctx.strokeStyle = '#00fed8';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = isNextHover ? '#0b0e17' : '#00fed8';
    ctx.font = '700 13px "Unigeo-Regular", sans-serif';
    ctx.fillText('NEXT ▶', nextX + 32, btnY + 25);

    screenHitBoxes.push({
      key: 'next',
      type: 'next',
      x: nextX,
      y: btnY,
      w: btnW,
      h: btnH
    });

    // Center Navigation Hint on screen
    ctx.fillStyle = '#978dab';
    ctx.font = '600 12px "Manrope", sans-serif';
    ctx.textAlign = 'center';
    let hintText = '3D MODEL KEYBOARD ARROWS OR SCREEN BUTTONS TO NAVIGATE';
    if (section === 'work') {
      hintText = `PROJECT ${activeProjectIndex + 1} OF ${projectImages.length} • USE 3D ARROW KEYS TO SWITCH`;
    } else if (section === 'skills') {
      hintText = 'CLICK FOLDERS TO OPEN • 3D LAPTOP ARROWS TO NAVIGATE';
    }
    ctx.fillText(hintText, screenCanvas.width / 2, btnY + 25);
    ctx.textAlign = 'left';

    // Upload updated 2D canvas pixels to GPU without forcing a shader recompile
    screenTexture.needsUpdate = true;
    screenDirty = false;
  }

  function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
    const words = text.split(' ');
    let line = '';
    for (let n = 0; n < words.length; n++) {
      const testLine = line + words[n] + ' ';
      const metrics = ctx.measureText(testLine);
      if (metrics.width > maxWidth && n > 0) {
        ctx.fillText(line, x, y);
        line = words[n] + ' ';
        y += lineHeight;
      } else {
        line = testLine;
      }
    }
    ctx.fillText(line, x, y);
  }

  drawScreenGlobal = (sec) => {
    if (sec) {
      currentSectionName = sec;
      currentSectionIndex = sectionList.indexOf(sec);
    }
    markScreenDirty(true);
    drawScreen(currentSectionName, null, true);
  };

  // Pre-build Skills bitmap & initial screen draw
  buildSkillsGridCache();
  drawScreen('about', null, true);

  // Re-warm Skills cache & redraw once all custom fonts (including Rubik Pixels) are loaded
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      buildSkillsGridCache();
      markScreenDirty(true);
    });
  }

  // Navigation controller via Arrows
  function switchNext() {
    if (currentSectionName === 'work') {
      if (activeProjectIndex < projectImages.length - 1) {
        activeProjectIndex++;
      } else {
        currentSectionIndex = (currentSectionIndex + 1) % sectionList.length;
        currentSectionName = sectionList[currentSectionIndex];
        openedFolderIndex = null;
      }
    } else {
      currentSectionIndex = (currentSectionIndex + 1) % sectionList.length;
      currentSectionName = sectionList[currentSectionIndex];
      openedFolderIndex = null;
    }
    triggerScreenTransition(1);
  }

  function switchPrev() {
    if (currentSectionName === 'work') {
      if (activeProjectIndex > 0) {
        activeProjectIndex--;
      } else {
        currentSectionIndex = (currentSectionIndex - 1 + sectionList.length) % sectionList.length;
        currentSectionName = sectionList[currentSectionIndex];
        openedFolderIndex = null;
      }
    } else {
      currentSectionIndex = (currentSectionIndex - 1 + sectionList.length) % sectionList.length;
      currentSectionName = sectionList[currentSectionIndex];
      openedFolderIndex = null;
    }
    triggerScreenTransition(-1);
  }

  switchSectionGlobal = { next: switchNext, prev: switchPrev };

  // Bind Physical Computer Keyboard Arrow Keys (ignore when typing in Admin inputs)
  window.addEventListener('keydown', (e) => {
    if (['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      switchNext();
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      switchPrev();
    }
  });

  // Load 3D Model
  const dracoLoader = new DRACOLoader();
  dracoLoader.setDecoderPath('/draco/');

  const gltfLoader = new GLTFLoader();
  gltfLoader.setDRACOLoader(dracoLoader);

  gltfLoader.load(
    '/models/LenovoLegion7iGen9VF.glb',
    (gltf) => {
      model = gltf.scene;
      model.position.set(...config.model.position);
      model.scale.setScalar(config.model.scaleStart);
      model.rotation.y = config.model.rotationOffsetY;

      model.traverse((node) => {
        if (node.isMesh) {
          node.castShadow = true;
          node.receiveShadow = true;

          const name = node.name || '';
          if (name === 'Lid') {
            lidMesh = node;
          } else if (name === 'Display') {
            displayMesh = node;
            // MeshBasicMaterial with polygonOffset and DoubleSide so backing never occludes it!
            node.material = new THREE.MeshBasicMaterial({
              color: 0xffffff,
              map: screenTexture,
              transparent: false,
              side: THREE.DoubleSide,
              depthTest: true,
              depthWrite: false,
              polygonOffset: true,
              polygonOffsetFactor: -8,
              polygonOffsetUnits: -8,
              toneMapped: false
            });
            node.renderOrder = 999;
          } else if (name.includes('MonitorBacking')) {
            node.renderOrder = 1;
            node.material = new THREE.MeshStandardMaterial({
              color: new THREE.Color('#000000'),
              roughness: 0.1,
              metalness: 0.9
            });
          } else if (name === 'PowerButtonLED') {
            powerLedMesh = node;
            node.material = new THREE.MeshStandardMaterial({
              color: new THREE.Color('#33ffcc'),
              emissive: new THREE.Color('#005c5c'),
              emissiveIntensity: 0.8
            });
          } else if (name === 'KeyboardKeys' || name.includes('Keyboard')) {
            keyboardMesh = node;
            node.material.metalness = 0.9;
            node.material.roughness = 0.28;
            node.material.color = new THREE.Color('#202021');
          } else if (name === 'KeysText') {
            keysTextMesh = node;
          } else if (name.includes('Chassis') || name.includes('Trackpad') || name.includes('Bezzel') || name.includes('Frame')) {
            node.material.metalness = 0.92;
            node.material.roughness = 0.28;
            node.material.color = new THREE.Color('#202021');
          }
        }
      });

      scene.add(model);

      // Sync scroll and draw current section immediately
      updateSceneScroll(window.scrollY, true);
      drawScreen(currentSectionName, null, true);
    },
    undefined,
    (err) => {
      console.warn('Error loading GLTF model:', err);
    }
  );

  // 3D Raycasting for Model Arrow Buttons & Screen Controls
  const raycaster = new THREE.Raycaster();
  const mouse = new THREE.Vector2();

  function triggerKeyFlash() {
    if (powerLedMesh && powerLedMesh.material) {
      powerLedMesh.material.emissiveIntensity = 3.5;
      setTimeout(() => {
        if (powerLedMesh && powerLedMesh.material) powerLedMesh.material.emissiveIntensity = 0.8;
      }, 140);
    }
  }

  function updateHoveredKey(nextKey) {
    if (nextKey !== hoveredHitKey) {
      const prev = hoveredHitKey;
      hoveredHitKey = nextKey;
      // Only rebuild content buffer if hover affected a content-area item (folder/card/dot/close)
      const affectsContent = (k) =>
        k && (k.startsWith('folder') || k.startsWith('project_'));
      markScreenDirty(Boolean(affectsContent(prev) || affectsContent(nextKey)));
    }
  }

  // Hover detection for interactive cursor styling & crisp on-screen highlights (desktop pointers)
  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(mouse, camera);

    if (displayMesh || keyboardMesh) {
      const targets = [displayMesh, keyboardMesh, keysTextMesh].filter(Boolean);
      const intersects = raycaster.intersectObjects(targets);
      if (intersects.length > 0) {
        const hit = intersects[0];
        if (hit.object === displayMesh && hit.uv) {
          const sx = (1 - hit.uv.x) * screenCanvas.width;
          const sy = hit.uv.y * screenCanvas.height;
          const hoveredBox = screenHitBoxes.find(
            (b) => sx >= b.x && sx <= b.x + b.w && sy >= b.y && sy <= b.y + b.h
          );
          canvas.style.cursor = hoveredBox ? 'pointer' : 'default';
          updateHoveredKey(hoveredBox ? hoveredBox.key : null);
          return;
        } else if (hit.object === keyboardMesh || hit.object === keysTextMesh) {
          canvas.style.cursor = 'pointer';
          updateHoveredKey(null);
          return;
        }
      }
    }
    canvas.style.cursor = 'default';
    updateHoveredKey(null);
  }, { passive: true });

  canvas.addEventListener('pointerleave', () => {
    canvas.style.cursor = 'default';
    updateHoveredKey(null);
  }, { passive: true });

  // Horizontal Touch Swipe on 3D Laptop Canvas (mobile-friendly section/project navigation)
  let touchStartX = 0;
  let touchStartY = 0;
  let touchStartTime = 0;
  let swipeHandled = false;

  canvas.addEventListener('touchstart', (e) => {
    if (!e.touches || e.touches.length !== 1) return;
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
    touchStartTime = Date.now();
    swipeHandled = false;
  }, { passive: true });

  canvas.addEventListener('touchend', (e) => {
    if (!e.changedTouches || e.changedTouches.length !== 1) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    const dy = e.changedTouches[0].clientY - touchStartY;
    const elapsed = Date.now() - touchStartTime;
    if (elapsed < 550 && Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy) * 1.35) {
      swipeHandled = true;
      triggerKeyFlash();
      if (dx < 0) switchNext();
      else switchPrev();
      setTimeout(() => { swipeHandled = false; }, 320);
    }
  }, { passive: true });

  // Click / Tap handler for 3D model: Keyboard Arrow Keys and Laptop Screen Controls
  canvas.addEventListener('click', (e) => {
    if (swipeHandled) return;
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(mouse, camera);

    if (displayMesh || keyboardMesh) {
      const targets = [displayMesh, keyboardMesh, keysTextMesh].filter(Boolean);
      const intersects = raycaster.intersectObjects(targets);
      if (intersects.length > 0) {
        const hit = intersects[0];

        // 1. Click / Tap on Laptop Display (generous tap padding on mobile phones)
        if (hit.object === displayMesh && hit.uv) {
          const sx = (1 - hit.uv.x) * screenCanvas.width;
          const sy = hit.uv.y * screenCanvas.height;
          const pad = isMobileViewport() ? 14 : 0;

          // Check exact hit first, then padded touch-friendly hit on mobile
          const match =
            screenHitBoxes.find(
              (b) => sx >= b.x && sx <= b.x + b.w && sy >= b.y && sy <= b.y + b.h
            ) ||
            (pad > 0
              ? screenHitBoxes.find(
                  (b) =>
                    sx >= b.x - pad &&
                    sx <= b.x + b.w + pad &&
                    sy >= b.y - pad &&
                    sy <= b.y + b.h + pad
                )
              : null);

          if (match) {
            if (match.type === 'prev') {
              triggerKeyFlash();
              switchPrev();
              return;
            } else if (match.type === 'next') {
              triggerKeyFlash();
              switchNext();
              return;
            } else if (match.type === 'tab') {
              const nextIdx = sectionList.indexOf(match.tab);
              const dir = nextIdx >= currentSectionIndex ? 1 : -1;
              currentSectionName = match.tab;
              currentSectionIndex = nextIdx;
              openedFolderIndex = null;
              triggerScreenTransition(dir);
              return;
            } else if (match.type === 'project_dot') {
              if (match.index !== activeProjectIndex) {
                const dir = match.index > activeProjectIndex ? 1 : -1;
                activeProjectIndex = match.index;
                triggerScreenTransition(dir);
              }
              return;
            } else if (match.type === 'project_open') {
              if (match.url) window.open(match.url, '_blank');
              return;
            } else if (match.type === 'folder') {
              openedFolderIndex = match.index;
              triggerScreenTransition(1);
              return;
            } else if (match.type === 'folder_close') {
              openedFolderIndex = null;
              triggerScreenTransition(-1);
              return;
            }
          }

          // Fallback: Left edge -> prev, Right edge -> next
          if (hit.uv.x < 0.25) {
            switchPrev();
          } else if (hit.uv.x > 0.75) {
            switchNext();
          }
        }

        // 2. Click on Physical 3D Keyboard (Built-in Arrow Keys Cluster)
        else if ((hit.object === keyboardMesh || hit.object === keysTextMesh) && model) {
          triggerKeyFlash();
          const localPt = model.worldToLocal(hit.point.clone());

          // Arrow keys cluster is on bottom-right of Lenovo Legion keyboard:
          if (localPt.x > 0.85) {
            // Right Arrow key clicked
            switchNext();
          } else if (localPt.x > 0.4 && localPt.x <= 0.85) {
            // Left Arrow key clicked
            switchPrev();
          } else if (localPt.x > 0) {
            // Right side of keyboard clicked
            switchNext();
          } else {
            // Left side of keyboard clicked
            switchPrev();
          }
        }
      }
    }
  });

  // Mouse Parallax & Tilt - Stable, Frame-rate Independent & Non-accumulating
  let mouseTargetX = 0;
  let mouseTargetY = 0;
  let mouseCurrentX = 0;
  let mouseCurrentY = 0;

  window.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    mouseTargetX = (e.clientX / window.innerWidth - 0.5) * 2;
    mouseTargetY = (e.clientY / window.innerHeight - 0.5) * 2;
  }, { passive: true });

  // Pre-allocated vectors (zero per-frame GC allocations)
  const camIntroVec = new THREE.Vector3(...config.cameraIntroPosition);
  const camPosVec = new THREE.Vector3(...config.cameraPosition);
  const camZoomVec = new THREE.Vector3(...config.cameraZoom.cameraPosition);
  const camTargetBaseVec = new THREE.Vector3(...config.cameraTarget);
  const camTargetZoomVec = new THREE.Vector3(
    config.cameraTarget[0] + config.cameraZoom.targetOffset[0],
    config.cameraTarget[1] + config.cameraZoom.targetOffset[1],
    config.cameraTarget[2] + config.cameraZoom.targetOffset[2]
  );
  const tmpCamVec = new THREE.Vector3();
  const tmpCamCurVec = new THREE.Vector3();
  const baseCamPos = new THREE.Vector3(...config.cameraIntroPosition);
  const baseCamTarget = new THREE.Vector3(...config.cameraTarget);

  // Responsive camera framing so 100% of the laptop & display fit cleanly on portrait phones & tablets
  let mobileDistScale = 1.0;
  let mobileExploreScale = 1.0;
  let stableVh = Math.max(1, window.innerHeight);
  let lastViewportW = window.innerWidth;

  function applyResponsiveCamera() {
    const w = Math.max(1, window.innerWidth);
    const h = Math.max(1, window.innerHeight);
    const aspect = w / h;
    camera.aspect = aspect;

    const refAspect = 1.28;
    if (aspect < refAspect) {
      const baseHalfTan = Math.tan((config.camera.fov * Math.PI) / 360);
      const aspectRatio = refAspect / Math.max(aspect, 0.42);
      const fovBoost = Math.min(2.15, aspectRatio);
      const nextFov = (2 * Math.atan(baseHalfTan * fovBoost) * 180) / Math.PI;
      camera.fov = Math.min(40, Math.max(config.camera.fov, nextFov));
      // Extra pullback on very narrow portrait phones so neither side of the laptop ever crops
      mobileDistScale = aspectRatio > 2.15 ? Math.min(1.42, aspectRatio / 2.15) : 1.0;
      mobileExploreScale = w <= 640 ? 0.35 : 0.65;
    } else {
      camera.fov = config.camera.fov;
      mobileDistScale = 1.0;
      mobileExploreScale = 1.0;
    }
    if (camera.updateProjectionMatrix) {
      camera.updateProjectionMatrix();
    }
  }
  applyResponsiveCamera();

  // Pre-allocated studio light positions for smooth reflection sweep
  const mainLightInitVec = new THREE.Vector3(...config.lights.mainLightInitialPos);
  const mainLightFinalVec = new THREE.Vector3(...config.lights.mainLightFinalPos);
  const leftLightInitVec = new THREE.Vector3(...config.lights.leftLightInitialPos);
  const leftLightFinalVec = new THREE.Vector3(...config.lights.leftLightFinalPos);
  const rightLightInitVec = new THREE.Vector3(...config.lights.rightLightInitialPos);
  const rightLightFinalVec = new THREE.Vector3(...config.lights.rightLightFinalPos);
  const topLightInitVec = new THREE.Vector3(...config.lights.topLightPos);
  const topLightZoomVec = new THREE.Vector3(...config.lights.topLightZoomPos);

  // Spring states for balanced, cinematic scroll-driven 3D choreography
  const rotSpring = createSpring(0, 6.4, 1.0);
  const scaleSpring = createSpring(0, 6.4, 1.0);
  const zoomSpring = createSpring(0, 5.4, 1.04);
  const closeSpring = createSpring(0, 6.2, 1.0);
  const lidSpring = createSpring(0, 9.5, 0.94);
  const leanSpring = createSpring(0, 8.2, 0.96);
  const exploreSpring = createSpring(0, 6.2, 1.0);

  let targetP1 = 0;
  let targetPScale = 0;
  let targetPZoom = 0;
  let targetPClose = 0;
  let targetLidOpen = 0;
  let targetExplore = 0;
  let lastScrollY = window.scrollY || 0;
  let lastScrollSection = 'about';
  let lastScrollProjectIndex = 0;

  function lerpNum(a, b, t) {
    return a + (b - a) * t;
  }

  function clamp01(v) {
    return Math.min(1, Math.max(0, v));
  }

  // Compute scroll targets across a well-paced 1450vh timeline (stable against mobile URL bar resize)
  function updateSceneScroll(scrollY, snap = false) {
    const curVh = Math.max(1, stableVh);

    // 1. Cinematic intro rotation & lid opening (0.6vh -> 3.0vh: full 2.4vh on screen, never rushed)
    targetP1 = clamp01((scrollY - curVh * 0.6) / (curVh * 2.4));
    targetPScale = clamp01((scrollY - curVh * 0.6) / (curVh * 1.9));

    // 2. Continuous zoom choreography with ZERO flat plateaus anywhere:
    //    2.6->4.0vh: zoom IN to About (0 -> 1.0)
    //    4.0->5.0vh: zoom OUT smoothly for About->Work transition (1.0 -> 0.48)
    //    5.0->6.2vh: zoom IN into Work Project 1 (0.48 -> 0.92)
    //    6.2->7.0vh: subtle breath out across Project 2 (0.92 -> 0.70)
    //    7.0->7.8vh: subtle breath in across Project 3 (0.70 -> 0.92)
    //    7.8->8.8vh: zoom OUT smoothly for Work->Skills transition (0.92 -> 0.46)
    //    8.8->10.0vh: zoom IN into Skills (0.46 -> 1.0)
    //    10.0->11.2vh: gentle pull into Closing Outro (1.0 -> 0.84)
    const zoomInAbout = clamp01((scrollY - curVh * 2.6) / (curVh * 1.4));
    const zoomOutToWork = clamp01((scrollY - curVh * 4.0) / (curVh * 1.0));
    const zoomInWork = clamp01((scrollY - curVh * 5.0) / (curVh * 1.2));
    const workBreathOut = clamp01((scrollY - curVh * 6.2) / (curVh * 0.8));
    const workBreathIn = clamp01((scrollY - curVh * 7.0) / (curVh * 0.8));
    const zoomOutToSkills = clamp01((scrollY - curVh * 7.8) / (curVh * 1.0));
    const zoomInSkills = clamp01((scrollY - curVh * 8.8) / (curVh * 1.2));
    const skillsEaseOut = clamp01((scrollY - curVh * 10.0) / (curVh * 1.2));

    let desiredZoom = smoothstep(zoomInAbout);
    if (scrollY > curVh * 4.0) {
      desiredZoom = lerpNum(1.0, 0.48, smoothstep(zoomOutToWork));
    }
    if (scrollY > curVh * 5.0) {
      desiredZoom = lerpNum(0.48, 0.92, smoothstep(zoomInWork));
    }
    if (scrollY > curVh * 6.2) {
      desiredZoom = lerpNum(0.92, 0.70, smoothstep(workBreathOut));
    }
    if (scrollY > curVh * 7.0) {
      desiredZoom = lerpNum(0.70, 0.92, smoothstep(workBreathIn));
    }
    if (scrollY > curVh * 7.8) {
      desiredZoom = lerpNum(0.92, 0.46, smoothstep(zoomOutToSkills));
    }
    if (scrollY > curVh * 8.8) {
      desiredZoom = lerpNum(0.46, 1.0, smoothstep(zoomInSkills));
    }
    if (scrollY > curVh * 10.0) {
      desiredZoom = lerpNum(1.0, 0.84, smoothstep(skillsEaseOut));
    }
    targetPZoom = desiredZoom;

    // 3. Continuous gentle sweep through Work & Skills (3.4vh -> 11.2vh)
    targetExplore = clamp01((scrollY - curVh * 3.4) / (curVh * 7.8));

    // 4. Majestic closing outro (11.2vh -> 14.1vh: full 2.9vh smooth close)
    targetPClose = clamp01((scrollY - curVh * 11.2) / (curVh * 2.9));
    targetLidOpen = clamp01(targetP1 * 1.22) * (1 - targetPClose);

    if (snap) {
      rotSpring.x = targetP1; rotSpring.v = 0;
      scaleSpring.x = targetPScale; scaleSpring.v = 0;
      zoomSpring.x = targetPZoom; zoomSpring.v = 0;
      closeSpring.x = targetPClose; closeSpring.v = 0;
      lidSpring.x = targetLidOpen; lidSpring.v = 0;
      leanSpring.x = 0; leanSpring.v = 0;
      exploreSpring.x = targetExplore; exploreSpring.v = 0;
    }

    // Section mapping synced cleanly with camera zoom beats
    let scrollSection = 'about';
    let scrollProjIdx = lastScrollProjectIndex;
    if (scrollY < curVh * 4.5) {
      scrollSection = 'about';
    } else if (scrollY >= curVh * 4.5 && scrollY < curVh * 8.3) {
      scrollSection = 'work';
      const workProgress = (scrollY - curVh * 4.5) / (curVh * 3.8);
      scrollProjIdx = Math.min(projectImages.length - 1, Math.max(0, Math.floor(workProgress * projectImages.length)));
    } else {
      scrollSection = 'skills';
    }

    if (scrollSection !== lastScrollSection) {
      const prevIdx = sectionList.indexOf(lastScrollSection);
      const nextIdx = sectionList.indexOf(scrollSection);
      lastScrollSection = scrollSection;
      currentSectionName = scrollSection;
      currentSectionIndex = nextIdx;
      openedFolderIndex = null;
      if (scrollSection === 'work') {
        activeProjectIndex = scrollProjIdx;
        lastScrollProjectIndex = scrollProjIdx;
      }
      if (!snap) triggerScreenTransition(nextIdx >= prevIdx ? 1 : -1);
      else markScreenDirty(true);
    } else if (scrollSection === 'work' && scrollProjIdx !== lastScrollProjectIndex) {
      const dir = scrollProjIdx > lastScrollProjectIndex ? 1 : -1;
      lastScrollProjectIndex = scrollProjIdx;
      if (currentSectionName === 'work' && activeProjectIndex !== scrollProjIdx) {
        activeProjectIndex = scrollProjIdx;
        if (!snap) triggerScreenTransition(dir);
        else markScreenDirty(true);
      }
    }
  }

  updateSceneScroll(window.scrollY || 0, true);

  function handleViewportResize() {
    const nextW = window.innerWidth;
    const nextH = window.innerHeight;
    // Only update scroll unit height on width/orientation change or large height shift (ignores mobile URL bar bounce)
    if (nextW !== lastViewportW || Math.abs(nextH - stableVh) > 160) {
      stableVh = Math.max(1, nextH);
      lastViewportW = nextW;
    }
    applyResponsiveCamera();
    renderer.setSize(nextW, nextH);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobileViewport() ? 1.5 : 2));
    updateSceneScroll(window.scrollY);
  }

  window.addEventListener('scroll', () => updateSceneScroll(window.scrollY), { passive: true });
  window.addEventListener('resize', handleViewportResize);
  window.addEventListener('orientationchange', () => setTimeout(handleViewportResize, 120));

  // Unified high-refresh Render Loop (Lenis + Springs + Dynamic Lights + Screen Transitions)
  let lastFrameTime = typeof performance !== 'undefined' ? performance.now() : Date.now();
  let lastVideoDraw = 0;
  let lastVideoTime = -1;

  function animate(rafTime) {
    requestAnimationFrame(animate);

    const now = typeof rafTime === 'number'
      ? rafTime
      : (typeof performance !== 'undefined' ? performance.now() : Date.now());
    const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) / 1000));
    lastFrameTime = now;

    // Sync Lenis smooth scroll immediately before reading scrollY
    if (lenisInstance) {
      lenisInstance.raf(now);
    }

    const curScrollY = window.scrollY || 0;
    const scrollDelta = curScrollY - lastScrollY;
    lastScrollY = curScrollY;
    if (Math.abs(scrollDelta) > 0.05) {
      updateSceneScroll(curScrollY);
    }

    // Step springs smoothly
    const p1Raw = stepSpring(rotSpring, targetP1, dt);
    const pScaleRaw = stepSpring(scaleSpring, targetPScale, dt);
    const pZoomRaw = stepSpring(zoomSpring, targetPZoom, dt);
    const pCloseRaw = stepSpring(closeSpring, targetPClose, dt);
    const lidOpenVal = stepSpring(lidSpring, targetLidOpen, dt);
    const exploreVal = stepSpring(exploreSpring, targetExplore, dt);

    // Subtle scroll-velocity lean (damped back to 0 smoothly)
    const rawVelocity = Math.max(-1, Math.min(1, scrollDelta / 65));
    const leanVal = stepSpring(leanSpring, rawVelocity * (1 - pZoomRaw * 0.72), dt);

    const p1 = smoothstep(p1Raw);
    const pScale = smoothstep(pScaleRaw);
    const pZoom = clamp01(pZoomRaw);
    const pClose = smoothstep(pCloseRaw);

    // Frame-rate independent mouse parallax damping
    const mouseAlpha = 1 - Math.exp(-6.5 * dt);
    mouseCurrentX += (mouseTargetX - mouseCurrentX) * mouseAlpha;
    mouseCurrentY += (mouseTargetY - mouseCurrentY) * mouseAlpha;

    // Subtle ambient idle float + continuous smooth camera sweep across zoomed exploration
    const floatAmp = 0.018 * (1 - pZoom * 0.82);
    const floatY = Math.sin(now * 0.0014) * floatAmp;
    const floatRoll = Math.cos(now * 0.0011) * 0.006 * (1 - pZoom * 0.85);
    const exploreActive = pZoom * (1 - pClose);
    const exploreYaw = ((exploreVal - 0.5) * 0.10 + Math.sin(exploreVal * Math.PI * 2) * 0.025) * exploreActive;
    const exploreCamX = ((exploreVal - 0.5) * 0.36) * exploreActive;
    const exploreCamY = (Math.sin(exploreVal * Math.PI) * 0.07) * exploreActive;
    const exploreCamZ = (exploreVal * 0.32) * exploreActive;

    const baseModelRotY =
      config.model.rotationOffsetY +
      config.animation.rotationY * p1 +
      config.animation.rotationY * pClose +
      exploreYaw;
    const baseModelRotX =
      Math.sin(p1 * Math.PI) * config.animation.rotationX_amp * (1 - pClose);
    const baseModelPosY =
      config.animation.posY_start + config.animation.posY_delta * p1 * (1 - pClose);
    const baseModelPosZ = config.animation.posZ_delta * p1 * (1 - pClose);
    const activeScale = lerpNum(
      config.model.scaleStart,
      config.model.scaleEnd,
      pScale * (1 - pClose)
    );

    if (model && model.rotation && model.position) {
      const parallaxScale = 1 - pZoom * 0.55;
      model.rotation.y = baseModelRotY + mouseCurrentX * 0.032 * parallaxScale;
      model.rotation.x = baseModelRotX + mouseCurrentY * 0.022 * parallaxScale + leanVal * 0.035;
      model.rotation.z = floatRoll - leanVal * 0.018;
      model.position.y = baseModelPosY + floatY;
      model.position.z = baseModelPosZ;
      if (model.scale && model.scale.setScalar) {
        model.scale.setScalar(activeScale);
      }
    }

    // Smooth lid hinge with zoom angle refinement
    if (lidMesh && lidMesh.rotation) {
      const lidTargetAngle = lerpNum(
        config.animation.lidRotation,
        config.cameraZoom.lidRotation,
        pZoom * (1 - pClose)
      );
      lidMesh.rotation.x = config.animation.lidRestOffset - lidTargetAngle * lidOpenVal;
    }

    // Smooth camera position & target interpolation (aspect-aware pullback on portrait mobile)
    tmpCamVec.lerpVectors(camIntroVec, camPosVec, p1);
    tmpCamCurVec.lerpVectors(tmpCamVec, camZoomVec, pZoom * (1 - pClose));
    baseCamPos.lerpVectors(tmpCamCurVec, camIntroVec, pClose);
    baseCamTarget.lerpVectors(camTargetBaseVec, camTargetZoomVec, pZoom * (1 - pClose));

    const camParallaxScale = (1 - pZoom * 0.65) * mobileExploreScale;
    camera.position.copy(baseCamPos);
    if (mobileDistScale !== 1.0) {
      camera.position.x = baseCamTarget.x + (camera.position.x - baseCamTarget.x) * mobileDistScale;
      camera.position.y = baseCamTarget.y + (camera.position.y - baseCamTarget.y) * mobileDistScale;
      camera.position.z = baseCamTarget.z + (camera.position.z - baseCamTarget.z) * mobileDistScale;
    }
    camera.position.x += mouseCurrentX * 0.075 * camParallaxScale + exploreCamX * mobileExploreScale;
    camera.position.y -= mouseCurrentY * 0.055 * camParallaxScale - exploreCamY * mobileExploreScale;
    camera.position.z += exploreCamZ * mobileExploreScale;
    camera.lookAt(baseCamTarget);

    // Smooth studio lighting sweep for gliding metallic reflections
    const lightBlend = p1 * (1 - pClose);
    if (mainLight.position && mainLight.position.lerpVectors) {
      mainLight.position.lerpVectors(mainLightInitVec, mainLightFinalVec, lightBlend);
      leftLight.position.lerpVectors(leftLightInitVec, leftLightFinalVec, lightBlend);
      rightLight.position.lerpVectors(rightLightInitVec, rightLightFinalVec, lightBlend);
      topLight.position.lerpVectors(topLightInitVec, topLightZoomVec, pZoom * (1 - pClose));
    }

    // Animate screen transition, dirty redraw, or live video avatar frame (strictly once per rAF!)
    const needsTransitionDraw = screenTransitionStart > 0;
    if (screenDirty || needsTransitionDraw) {
      drawScreen(currentSectionName, now);
    } else if (
      currentSectionName === 'about' &&
      videoEl.readyState >= 2 &&
      !videoEl.paused &&
      now - lastVideoDraw > 100 &&
      videoEl.currentTime !== lastVideoTime
    ) {
      lastVideoDraw = now;
      lastVideoTime = videoEl.currentTime;
      drawScreen('about', now, true);
    }

    renderer.render(scene, camera);
  }
  animate();
}

// 6. Admin Mode Implementation
function initAdminMode() {
  const adminBtn = document.getElementById('adminBtn');
  const adminModal = document.getElementById('adminModal');
  const adminCloseBtn = document.getElementById('adminCloseBtn');
  const adminSaveBtn = document.getElementById('adminSaveBtn');
  const adminResetBtn = document.getElementById('adminResetBtn');

  if (!adminBtn || !adminModal) return;

  let isModalOpen = false;

  function openModal() {
    populateAdminFields();
    adminModal.style.display = 'flex';
    isModalOpen = true;
    requestAnimationFrame(() => {
      adminModal.classList.add('is-open');
    });
  }

  function closeModal() {
    isModalOpen = false;
    adminModal.classList.remove('is-open');
    setTimeout(() => {
      if (!isModalOpen) adminModal.style.display = 'none';
    }, 240);
  }

  function populateAdminFields() {
    const nameInput = document.getElementById('adminName');
    const subtitleInput = document.getElementById('adminSubtitle');
    const bioInput = document.getElementById('adminBio');
    const p1Title = document.getElementById('adminP1Title');
    const p1Url = document.getElementById('adminP1Url');
    const p2Title = document.getElementById('adminP2Title');
    const p2Url = document.getElementById('adminP2Url');
    const p3Title = document.getElementById('adminP3Title');
    const p3Url = document.getElementById('adminP3Url');

    if (nameInput) nameInput.value = contentState.name || '';
    if (subtitleInput) subtitleInput.value = contentState.subtitle || '';
    if (bioInput) bioInput.value = (contentState.bio || []).join(String.fromCharCode(10));
    if (p1Title && contentState.projects[0]) p1Title.value = contentState.projects[0].title;
    if (p1Url && contentState.projects[0]) p1Url.value = contentState.projects[0].url;
    if (p2Title && contentState.projects[1]) p2Title.value = contentState.projects[1].title;
    if (p2Url && contentState.projects[1]) p2Url.value = contentState.projects[1].url;
    if (p3Title && contentState.projects[2]) p3Title.value = contentState.projects[2].title;
    if (p3Url && contentState.projects[2]) p3Url.value = contentState.projects[2].url;
  }

  adminBtn.addEventListener('click', () => {
    if (isModalOpen) closeModal();
    else openModal();
  });

  if (adminCloseBtn) {
    adminCloseBtn.addEventListener('click', closeModal);
  }

  // Click backdrop outside dialog to close smoothly
  adminModal.addEventListener('click', (e) => {
    if (e.target === adminModal) closeModal();
  });

  // Keyboard shortcuts: 'E' to toggle, 'Escape' to close
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isModalOpen) {
      closeModal();
      return;
    }
    if ((e.key === 'e' || e.key === 'E') && !['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) {
      if (isModalOpen) {
        closeModal();
      } else {
        openModal();
      }
    }
  });

  if (adminSaveBtn) {
    adminSaveBtn.addEventListener('click', () => {
      const nameInput = document.getElementById('adminName');
      const subtitleInput = document.getElementById('adminSubtitle');
      const bioInput = document.getElementById('adminBio');
      const p1Title = document.getElementById('adminP1Title');
      const p1Url = document.getElementById('adminP1Url');
      const p2Title = document.getElementById('adminP2Title');
      const p2Url = document.getElementById('adminP2Url');
      const p3Title = document.getElementById('adminP3Title');
      const p3Url = document.getElementById('adminP3Url');

      if (nameInput && nameInput.value) contentState.name = nameInput.value;
      if (subtitleInput && subtitleInput.value) contentState.subtitle = subtitleInput.value;
      if (bioInput && bioInput.value) {
        contentState.bio = bioInput.value.split(String.fromCharCode(10)).filter(Boolean);
      }
      if (p1Title && contentState.projects[0]) contentState.projects[0].title = p1Title.value;
      if (p1Url && contentState.projects[0]) contentState.projects[0].url = p1Url.value;
      if (p2Title && contentState.projects[1]) contentState.projects[1].title = p2Title.value;
      if (p2Url && contentState.projects[1]) contentState.projects[1].url = p2Url.value;
      if (p3Title && contentState.projects[2]) contentState.projects[2].title = p3Title.value;
      if (p3Url && contentState.projects[2]) contentState.projects[2].url = p3Url.value;

      try {
        localStorage.setItem('alaeerk_custom_content', JSON.stringify(contentState));
      } catch (err) {
        console.warn('Could not save to localStorage:', err);
      }

      if (drawScreenGlobal) drawScreenGlobal();
      closeModal();
    });
  }

  if (adminResetBtn) {
    adminResetBtn.addEventListener('click', () => {
      try {
        localStorage.removeItem('alaeerk_custom_content');
      } catch (err) {}
      contentState = {
        ...defaultContent,
        bio: [...defaultContent.bio],
        projects: defaultContent.projects.map((p) => ({ ...p }))
      };
      populateAdminFields();
      if (drawScreenGlobal) drawScreenGlobal();
    });
  }
}
