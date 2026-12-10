/**
 * Request limits that protect the free API quotas.
 *  - per visitor (IP): per hour and per day
 *  - global: per day (Gemini Flash-Lite free tier is ~500 requests/day, and each
 *    question uses 2 model calls, so the default of 200 questions leaves a margin)
 * In-memory: fine for one server instance. Counters reset if the server restarts.
 */
import type { NextFunction, Request, Response } from 'express';
import { config } from '../config.js';

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

class SlidingWindow {
  private hits: number[] = [];
  constructor(private windowMs: number) {}
  /** Returns 0 if allowed (and records the hit), else seconds until a slot frees up. */
  take(limit: number, now: number): number {
    this.hits = this.hits.filter((t) => now - t < this.windowMs);
    if (this.hits.length >= limit) return Math.ceil((this.hits[0] + this.windowMs - now) / 1000);
    this.hits.push(now);
    return 0;
  }
  /** Check only, without recording. */
  wait(limit: number, now: number): number {
    this.hits = this.hits.filter((t) => now - t < this.windowMs);
    return this.hits.length >= limit ? Math.ceil((this.hits[0] + this.windowMs - now) / 1000) : 0;
  }
  get size() {
    return this.hits.length;
  }
}

interface Visitor {
  hour: SlidingWindow;
  day: SlidingWindow;
  lastSeen: number;
}

const visitors = new Map<string, Visitor>();
const globalDay = new SlidingWindow(DAY);

// Forget idle visitors so memory cannot grow without bound.
setInterval(() => {
  const now = Date.now();
  for (const [k, v] of visitors) if (now - v.lastSeen > DAY) visitors.delete(k);
}, HOUR).unref();

export function clientId(req: Request): string {
  return req.ip || req.socket.remoteAddress || 'unknown';
}

/** Used by the route: a limit hit sends the friendly "rate_limited" response. */
export function checkRateLimit(req: Request, now = Date.now()): { ok: true } | { ok: false; retryAfterSeconds: number } {
  const id = clientId(req);
  let v = visitors.get(id);
  if (!v) {
    v = { hour: new SlidingWindow(HOUR), day: new SlidingWindow(DAY), lastSeen: now };
    visitors.set(id, v);
  }
  v.lastSeen = now;
  const { perIpPerHour, perIpPerDay, globalPerDay } = config.limits;
  // Check all three before recording any, so a refused request uses no quota.
  const waits = [v.hour.wait(perIpPerHour, now), v.day.wait(perIpPerDay, now), globalDay.wait(globalPerDay, now)];
  const retry = Math.max(...waits);
  if (retry > 0) return { ok: false, retryAfterSeconds: retry };
  v.hour.take(perIpPerHour, now);
  v.day.take(perIpPerDay, now);
  globalDay.take(globalPerDay, now);
  return { ok: true };
}

/** Express middleware form (not used by the assistant route, which wants a JSON body). */
export function rateLimit(req: Request, res: Response, next: NextFunction) {
  const r = checkRateLimit(req);
  if (r.ok) return next();
  res.setHeader('Retry-After', String(r.retryAfterSeconds));
  res.status(429).json({ error: 'rate_limited', retryAfterSeconds: r.retryAfterSeconds });
}

/** Test helper. */
export function resetRateLimits() {
  visitors.clear();
  (globalDay as unknown as { hits: number[] }).hits = [];
}
