// Pinned horizontal scroll: vertical scroll progress through a tall section
// drives a `transform: translateX` on the panel track. Transform-only, so it
// holds 60fps. ease=1 tracks Lenis 1:1.
const clamp01 = (v) => Math.min(1, Math.max(0, v));

export class HorizontalScroll {
  constructor(section, { ease = 1, onProgress = null } = {}) {
    this.section = section;
    this.viewport = section.querySelector('.h-sticky');
    this.track = section.querySelector('.h-track');
    this.panels = [...section.querySelectorAll('.h-panel')];
    this.bar = section.querySelector('.h-progress span');
    this.ease = ease;
    this.onProgress = onProgress;
    this.current = 0;
    this.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (this.reduced) {
      this._apply(0); // CSS stacks the panels vertically; nothing to translate
      return;
    }

    this.io = new IntersectionObserver(([e]) => {
      this.visible = e.isIntersecting;
      if (this.visible) this._wake();
    });
    this.io.observe(section);
    addEventListener('scroll', (this._onScroll = () => this._wake()), { passive: true });
    addEventListener('resize', (this._onResize = () => this._wake()), { passive: true });
    this._wake();
  }

  progress() {
    const r = this.section.getBoundingClientRect();
    const span = r.height - innerHeight;
    return span <= 0 ? 0 : clamp01(-r.top / span);
  }

  // Horizontal travel = how far the track content overflows the sticky
  // viewport. Measure the track against the viewport, not itself — a
  // max-content track reports equal scroll/client width (zero overflow).
  distance() {
    return Math.max(0, this.track.scrollWidth - this.viewport.clientWidth);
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
    this._apply(this.current);
    if (this.visible || this.current !== target) requestAnimationFrame(this._tick);
    else this.running = false;
  };

  _apply(p) {
    this.track.style.transform = `translate3d(${(-p * this.distance()).toFixed(1)}px, 0, 0)`;
    if (this.bar) this.bar.style.transform = `scaleX(${p.toFixed(3)})`;
    const active = Math.round(p * (this.panels.length - 1));
    this.panels.forEach((el, i) => el.classList.toggle('is-active', i === active));
    this.onProgress?.(p);
  }
}
