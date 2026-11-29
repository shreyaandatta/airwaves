// Lenis smooth scroll — canonical lerp-mode setup.
// lerp is delta-time damped, so the feel is identical on 60Hz and 120Hz+.
import Lenis from 'lenis';
import 'lenis/dist/lenis.css'; // required compatibility CSS — do not omit

let lenis = null;

export function initSmoothScroll() {
  if (lenis) return lenis;
  // Accessibility first: never smooth-scroll under reduced motion.
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return null;

  lenis = new Lenis({
    autoRaf: true, // Lenis drives its own requestAnimationFrame loop
    lerp: 0.05, // 0.1 is the default; 0.05 is floatier/"premium"
    wheelMultiplier: 1,
  });
  return lenis;
}

export const smoothScrollActive = () => !!lenis;
export const pauseSmoothScroll = () => lenis?.stop();
export const resumeSmoothScroll = () => lenis?.start();

export function smoothScrollTo(target, opts = {}) {
  if (lenis) return lenis.scrollTo(target, opts);
  window.scrollTo({ top: typeof target === 'number' ? target : 0, behavior: 'smooth' });
}
