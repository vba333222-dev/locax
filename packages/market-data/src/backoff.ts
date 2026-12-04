export interface BackoffOptions {
  baseMs: number;
  maxMs: number;
  factor?: number;
  /** 0..1. 0.3 means each delay lands between 70% and 100% of the exponential value. */
  jitter?: number;
  random?: () => number;
}

/** Exponential backoff with jitter. `next()` returns the delay for the next attempt and advances the counter. */
export class Backoff {
  private n = 0;
  constructor(private readonly o: BackoffOptions) {}

  get attempts(): number {
    return this.n;
  }

  next(): number {
    const factor = this.o.factor ?? 2;
    const jitter = this.o.jitter ?? 0.3;
    const random = this.o.random ?? Math.random;
    const exp = Math.min(this.o.maxMs, this.o.baseMs * Math.pow(factor, this.n));
    this.n += 1;
    return Math.min(this.o.maxMs, Math.round(exp * (1 - jitter + random() * jitter)));
  }

  reset(): void {
    this.n = 0;
  }
}
