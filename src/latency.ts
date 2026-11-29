// Rolling latency statistics for the ?hud=1 diagnostics overlay.
// Pure and DOM-free so the math can be unit-tested: the HUD reports
// median/p95 over a sliding window of recent samples, which is robust
// to the occasional GC pause or dropped frame that would wreck a mean.

export class RollingStats {
  private samples: number[] = [];

  constructor(private readonly capacity: number = 240) {}

  push(value: number): void {
    this.samples.push(value);
    if (this.samples.length > this.capacity) this.samples.shift();
  }

  get count(): number {
    return this.samples.length;
  }

  clear(): void {
    this.samples = [];
  }

  // Nearest-rank quantile over the current window; null until a sample exists.
  quantile(q: number): number | null {
    if (this.samples.length === 0) return null;
    const sorted = [...this.samples].sort((a, b) => a - b);
    const rank = Math.min(sorted.length - 1, Math.max(0, Math.ceil(q * sorted.length) - 1));
    return sorted[rank];
  }

  get median(): number | null {
    return this.quantile(0.5);
  }

  get p95(): number | null {
    return this.quantile(0.95);
  }
}

// Frames-per-second over a sliding time window of frame timestamps.
export class FpsCounter {
  private times: number[] = [];

  constructor(private readonly windowMs: number = 1000) {}

  tick(nowMs: number): void {
    this.times.push(nowMs);
    const cutoff = nowMs - this.windowMs;
    while (this.times.length && this.times[0] < cutoff) this.times.shift();
  }

  get fps(): number {
    if (this.times.length < 2) return 0;
    const spanMs = this.times[this.times.length - 1] - this.times[0];
    return spanMs > 0 ? ((this.times.length - 1) * 1000) / spanMs : 0;
  }
}

export function formatMs(value: number | null): string {
  return value === null ? '—' : `${value.toFixed(1)}ms`;
}
