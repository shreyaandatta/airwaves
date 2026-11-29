// Landing entry: Lenis smooth scroll + two scroll-driven WebGL scenes (the
// headphone hero on vertical scroll, the note accent inside the horizontal
// "how it works" section) + the pinned horizontal-scroll controller.
import { initSmoothScroll } from './smoothScroll.js';
import { WebglScene } from './webglScene.js';
import { HorizontalScroll } from './horizontalScroll.js';
import { buildHeadphone, applyHeadphone, buildNote, applyNoteSpin } from './models.js';
import './landing.css';

// ── 3D models ───────────────────────────────────────────────────────────
// Drop the Meshy exports into public/models/ and point these at them, e.g.
//   const HEADPHONE_MODEL_URL = 'models/headphone.glb';
// Keep paths relative (no leading slash) — the site deploys under a sub-path
// on GitHub Pages. Until then the procedural placeholders render.
const HEADPHONE_MODEL_URL = null;
const NOTE_MODEL_URL = null;

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

initSmoothScroll();

// ── Hero chapters: overlay copy that fades through as the headphone spins ─
const chapters = [...document.querySelectorAll('.chapter')];

function updateChapters(p) {
  const n = chapters.length;
  for (let i = 0; i < n; i++) {
    const center = n === 1 ? 0 : i / (n - 1);
    const half = 0.55 / Math.max(1, n - 1);
    const a = clamp01(1 - Math.abs(p - center) / half);
    const el = chapters[i];
    el.style.opacity = a.toFixed(3);
    el.style.transform = `translate3d(0, ${((p - center) * -120).toFixed(1)}px, 0)`;
    el.style.visibility = a > 0.001 ? 'visible' : 'hidden';
  }
}

const hero = new WebglScene(document.querySelector('.hero-canvas'), {
  ease: 1, // Lenis already smooths the page — track it 1:1 (stacking rule)
  modelUrl: HEADPHONE_MODEL_URL,
  build: buildHeadphone,
  apply: applyHeadphone,
  onProgress: reduced ? null : updateChapters, // reduced motion → static stacked chapters (CSS)
});

const note = new WebglScene(document.querySelector('.h-model'), {
  ease: 1,
  modelUrl: NOTE_MODEL_URL,
  build: buildNote,
  apply: applyNoteSpin,
  fov: 45,
});

const horizontal = new HorizontalScroll(document.querySelector('.h-scroll'));

if (import.meta.env.DEV) Object.assign(window, { __hero: hero, __note: note, __horizontal: horizontal });
