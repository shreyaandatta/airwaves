import { describe, it, expect } from 'vitest';
import { RollingStats, FpsCounter, formatMs } from '../src/latency';

describe('RollingStats', () => {
  it('reports null quantiles until a sample arrives', () => {
    const stats = new RollingStats();
    expect(stats.median).toBeNull();
    expect(stats.p95).toBeNull();
    expect(stats.count).toBe(0);
  });

  it('computes median and p95 over the window', () => {
    const stats = new RollingStats();
    for (let ms = 1; ms <= 100; ms++) stats.push(ms);
    expect(stats.median).toBe(50);
    expect(stats.p95).toBe(95);
  });

  it('is robust to a single outlier (median barely moves)', () => {
    const stats = new RollingStats();
    for (let i = 0; i < 99; i++) stats.push(10);
    stats.push(5000); // one GC pause / dropped frame
    expect(stats.median).toBe(10);
  });

  it('slides: old samples fall out at capacity', () => {
    const stats = new RollingStats(10);
    for (let i = 0; i < 10; i++) stats.push(100); // all slow…
    for (let i = 0; i < 10; i++) stats.push(1); // …then all fast
    expect(stats.count).toBe(10);
    expect(stats.median).toBe(1); // the slow era is forgotten
  });
});

describe('FpsCounter', () => {
  it('reports ~60 fps for 16.67ms frame spacing', () => {
    const fps = new FpsCounter();
    for (let i = 0; i <= 60; i++) fps.tick(i * (1000 / 60));
    expect(fps.fps).toBeGreaterThan(59);
    expect(fps.fps).toBeLessThan(61);
  });

  it('only counts frames inside the window', () => {
    const fps = new FpsCounter(1000);
    fps.tick(0);
    fps.tick(10_000);
    fps.tick(10_100); // 2 frames 100ms apart -> 10 fps
    expect(fps.fps).toBeCloseTo(10, 0);
  });
});

describe('formatMs', () => {
  it('renders numbers with one decimal and null as a dash', () => {
    expect(formatMs(43.21)).toBe('43.2ms');
    expect(formatMs(null)).toBe('—');
  });
});
