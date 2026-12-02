/**
 * Optional ride performance probe. Active only when `?debugPerf=1`.
 * Disabled path is a boolean gate — no allocations, no timers, no logs.
 */

const FRAME_SOFT = 16.7;
const FRAME_HARD = 33;
const FRAME_WARN = 50;

let enabled = false;
let qualityName = 'unknown';
let lastRafMs = 0;
/** @type {null | {
 *   gap: number,
 *   marks: Record<string, number>,
 *   builds: { id: string, ms: number }[],
 *   u: number,
 *   stopIndex: number,
 *   activeSeg: string,
 *   glow: boolean,
 *   shadowUpdated: boolean,
 * }} */
let frame = null;
let dropCount = 0;
/** @type {object[]} */
let dropLog = [];
const DROP_LOG_CAP = 80;
/** @type {Record<string, number>} */
let maxMarks = Object.create(null);

export function isRidePerfEnabled() {
  return enabled;
}

/** Recent drop payloads (debugPerf only). Also mirrored to `window.__RIDE_PERF_DROPS`. */
export function getRidePerfDrops() {
  return dropLog.slice();
}

/**
 * @param {{ enabled?: boolean, quality?: string }} options
 */
export function initRidePerf(options = {}) {
  enabled = options.enabled === true;
  qualityName = options.quality || 'unknown';
  lastRafMs = 0;
  frame = null;
  dropCount = 0;
  dropLog = [];
  maxMarks = Object.create(null);
  if (typeof window !== 'undefined') {
    if (enabled) {
      window.__RIDE_PERF_DROPS = dropLog;
      window.__RIDE_PERF_MAX = maxMarks;
    } else {
      if (window.__RIDE_PERF_DROPS) delete window.__RIDE_PERF_DROPS;
      if (window.__RIDE_PERF_MAX) delete window.__RIDE_PERF_MAX;
    }
  }
  if (enabled) {
    console.info(`[ride-perf] enabled · quality=${qualityName} · drops >${FRAME_SOFT}ms only`);
  }
}

/** @param {number} nowMs performance.now() / rAF timestamp */
export function ridePerfBeginFrame(nowMs) {
  if (!enabled) return;
  const gap = lastRafMs > 0 ? nowMs - lastRafMs : 0;
  lastRafMs = nowMs;
  frame = {
    gap,
    marks: Object.create(null),
    builds: [],
    u: 0,
    stopIndex: 0,
    activeSeg: '',
    glow: false,
    shadowUpdated: false,
  };
}

/**
 * @param {string} name
 * @param {number} ms
 */
export function ridePerfAdd(name, ms) {
  if (!enabled || !frame || !(ms > 0)) return;
  frame.marks[name] = (frame.marks[name] || 0) + ms;
}

/**
 * @param {string} id
 * @param {number} ms
 */
export function ridePerfBuild(id, ms) {
  if (!enabled || !frame) return;
  frame.builds.push({ id, ms });
  ridePerfAdd('Segment.build', ms);
}

/**
 * @param {{ u?: number, stopIndex?: number, activeSeg?: string, glow?: boolean, shadowUpdated?: boolean }} ctx
 */
export function ridePerfContext(ctx) {
  if (!enabled || !frame) return;
  if (ctx.u != null) frame.u = ctx.u;
  if (ctx.stopIndex != null) frame.stopIndex = ctx.stopIndex;
  if (ctx.activeSeg != null) frame.activeSeg = ctx.activeSeg;
  if (ctx.glow != null) frame.glow = ctx.glow;
  if (ctx.shadowUpdated != null) frame.shadowUpdated = ctx.shadowUpdated;
}

/**
 * Time a sync function only when probe is on.
 * @template T
 * @param {string} name
 * @param {() => T} fn
 * @returns {T}
 */
export function ridePerfTime(name, fn) {
  if (!enabled) return fn();
  const t0 = performance.now();
  const value = fn();
  ridePerfAdd(name, performance.now() - t0);
  return value;
}

export function ridePerfEndFrame() {
  if (!enabled || !frame) return;
  const snapshot = frame;
  frame = null;

  // Always track per-mark peaks so before/after comparisons work without drops.
  for (const name of Object.keys(snapshot.marks)) {
    const ms = snapshot.marks[name];
    if (ms > (maxMarks[name] || 0)) maxMarks[name] = ms;
  }

  const gap = snapshot.gap;
  // Skip first frame / tiny gaps; only record drops.
  if (!(gap > FRAME_SOFT)) return;

  dropCount += 1;
  const marks = snapshot.marks;
  const ranked = Object.keys(marks)
    .map((name) => ({ name, ms: marks[name] }))
    .sort((a, b) => b.ms - a.ms);

  // Outer wall times only — nested marks (ensureAround/build/align) are diagnostic detail.
  const accounted =
    (marks['EnvironmentManager.update'] || 0) +
    (marks['ShadowManager.update'] || 0) +
    (marks['PostProcessing.render'] || 0);
  const unexplained = Math.max(0, gap - accounted);
  const top = ranked[0];
  const buildTop = snapshot.builds.slice().sort((a, b) => b.ms - a.ms)[0];

  let suspect = 'unknown';
  if (buildTop && buildTop.ms >= 8) suspect = `Segment.build:${buildTop.id}`;
  else if ((marks['SceneGrounding.alignNear'] || 0) >= 6) suspect = 'SceneGrounding.alignNear';
  else if ((marks['ShadowManager.update'] || 0) >= 6) suspect = 'ShadowManager.update';
  else if ((marks['PostProcessing.composer'] || 0) >= 8 || (marks['PostProcessing.bloom'] || 0) >= 8) {
    suspect = 'PostProcessing.bloom';
  } else if ((marks['PostProcessing.scene'] || 0) >= 8) suspect = 'PostProcessing.scene';
  else if ((marks['PostProcessing.render'] || 0) >= 8) suspect = 'PostProcessing.render';
  else if ((marks['EnvironmentManager._ensureAround'] || 0) >= 8) suspect = 'EnvironmentManager._ensureAround';
  else if ((marks['EnvironmentManager.update'] || 0) >= 10) suspect = 'EnvironmentManager.update';
  else if (unexplained >= gap * 0.55 && unexplained >= 8) suspect = 'GPU/GC/other (unexplained)';

  const level = gap >= FRAME_WARN ? 'warn' : gap >= FRAME_HARD ? 'hard' : 'soft';
  const payload = {
    level,
    quality: qualityName,
    frameMs: +gap.toFixed(2),
    stopIndex: snapshot.stopIndex,
    u: +snapshot.u.toFixed(4),
    activeSeg: snapshot.activeSeg || '-',
    glow: snapshot.glow,
    shadowUpdated: snapshot.shadowUpdated,
    suspect,
    builds: snapshot.builds.map((b) => `${b.id}:${b.ms.toFixed(1)}ms`),
    marks: ranked.map((r) => `${r.name}=${r.ms.toFixed(1)}ms`),
    unexplainedMs: +unexplained.toFixed(1),
    dropCount,
  };

  dropLog.push(payload);
  if (dropLog.length > DROP_LOG_CAP) dropLog.shift();

  const line = `[ride-perf] ${level} drop ${payload.frameMs}ms · q=${payload.quality} · stop=${payload.stopIndex} · seg=${payload.activeSeg} · suspect=${suspect}`;
  if (gap >= FRAME_WARN) console.warn(line, payload);
  else if (gap >= FRAME_HARD) console.info(line, payload);
  else console.debug(line, payload);
}
