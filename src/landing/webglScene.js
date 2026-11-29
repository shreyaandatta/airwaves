// A generalized scroll-driven Three.js scene. Geometry
// uploads once; each scroll frame only moves the camera / pivot — a live
// GPU scene, resolution-independent and ~60fps at 4K. One instance drives
// the headphone hero, another the note accent; each is configured with a
// `build` (placeholder content) and `apply` (scroll → transform) callback,
// and both accept a real .glb via `modelUrl`.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const clamp01 = (v) => Math.min(1, Math.max(0, v));

export class WebglScene {
  // ease=1 tracks scroll 1:1 — required while Lenis smooths the page
  // (two stacked smoothing filters read as lag).
  constructor(mount, { ease = 1, modelUrl = null, build, apply, fov = 55, onProgress = null } = {}) {
    this.ease = ease;
    this.apply = apply || ((p, { pivot }) => (pivot.rotation.y = p * Math.PI * 2));
    this.onProgress = onProgress;
    this.current = 0;
    this.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

    this.canvas = document.createElement('canvas');
    Object.assign(this.canvas.style, { position: 'absolute', inset: 0, width: '100%', height: '100%' });
    mount.appendChild(this.canvas);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(fov, 1, 0.05, 100);
    this.camera.position.set(0, 0, 5.6);

    // All content lives under one pivot so scroll math never cares whether
    // it's the placeholder or a loaded .glb.
    this.pivot = new THREE.Group();
    this.scene.add(this.pivot);
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0x33507a, 1.15));
    const key = new THREE.DirectionalLight(0xffffff, 2.2);
    key.position.set(3, 5, 4);
    this.scene.add(key);
    const rim = new THREE.DirectionalLight(0x9db8ff, 0.8);
    rim.position.set(-4, 1, -3);
    this.scene.add(rim);

    if (build) build({ scene: this.scene, pivot: this.pivot, THREE });
    if (modelUrl) this._loadModel(modelUrl);

    this._resize();
    this.ro = new ResizeObserver(() => this._resize());
    this.ro.observe(mount);
    // Run the loop only while the scene is on screen.
    this.io = new IntersectionObserver(([e]) => {
      this.visible = e.isIntersecting;
      if (this.visible) this._wake();
    });
    this.io.observe(this.canvas);
    addEventListener('scroll', (this._onScroll = () => this._wake()), { passive: true });

    if (this.reduced) this._applyNow(0);
    else this._wake();
  }

  // Scroll progress 0..1 across the enclosing section (tall, with the canvas
  // inside a sticky full-height wrapper).
  progress() {
    const r = this.canvas.closest('section').getBoundingClientRect();
    const span = r.height - innerHeight;
    return span <= 0 ? 0 : clamp01(-r.top / span);
  }

  _wake() {
    if (!this.running && !this.reduced) {
      this.running = true;
      requestAnimationFrame(this._tick);
    }
  }

  _tick = () => {
    const target = this.progress();
    this.current += (target - this.current) * this.ease;
    if (Math.abs(target - this.current) < 0.0005) this.current = target;
    this._applyNow(this.current);
    if (this.visible || this.current !== target) requestAnimationFrame(this._tick);
    else this.running = false;
  };

  _applyNow(p) {
    this.apply(p, { camera: this.camera, pivot: this.pivot, THREE });
    this.onProgress?.(p);
    this._render();
  }

  _loadModel(url) {
    new GLTFLoader().load(
      url,
      (gltf) => {
        this._fit(gltf.scene);
        this.pivot.clear();
        this.pivot.add(gltf.scene);
        this._render();
      },
      undefined,
      (err) => console.warn(`Model failed to load (${url}); keeping placeholder.`, err)
    );
  }

  // Center + scale any model to a known size so arbitrary .glb files frame
  // correctly under the shared camera.
  _fit(object) {
    const box = new THREE.Box3().setFromObject(object);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const s = 2.6 / Math.max(size.x, size.y, size.z);
    object.scale.setScalar(s);
    object.position.copy(center).multiplyScalar(-s);
  }

  _resize() {
    const w = this.canvas.clientWidth;
    const h = this.canvas.clientHeight;
    this.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); // cap 2; never below display
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    if (!this.running) this._applyNow(this.current);
  }

  _render() {
    this.renderer.render(this.scene, this.camera);
  }

  destroy() {
    this.io?.disconnect();
    this.ro?.disconnect();
    removeEventListener('scroll', this._onScroll);
    this.renderer.dispose();
  }
}
