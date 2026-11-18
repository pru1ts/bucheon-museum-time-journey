import { spots, type Spot } from '@/data/museum';
// Ride timeline: pure data so timing rules can be tested. Narration/artifacts come from museum data.
export const RIDE_INTRO_SECONDS = 12;
export const RIDE_TRAVEL_SECONDS = 6;
export const RIDE_SCENE_SECONDS = 40;
export const RIDE_OUTRO_SECONDS = 10;
export type RideSegment = { kind: 'intro' | 'travel' | 'artifact' | 'outro'; start: number; end: number; spot?: Spot; artifactIndex?: number };
export const rideSpots = () => spots.filter(s => s.building && !s.closed);
export function buildRideTimeline(list: Spot[] = rideSpots()): RideSegment[] {
  const out: RideSegment[] = []; let t = 0;
  const push = (s: Omit<RideSegment, 'start' | 'end'>, d: number) => { out.push({ ...s, start: t, end: t + d }); t += d; };
  push({ kind: 'intro' }, RIDE_INTRO_SECONDS);
  for (const spot of list) {
    push({ kind: 'travel', spot }, RIDE_TRAVEL_SECONDS);
    const n = Math.max(1, spot.artifacts.length);
    for (let i = 0; i < n; i++) push({ kind: 'artifact', spot, artifactIndex: i }, RIDE_SCENE_SECONDS / n);
  }
  push({ kind: 'outro' }, RIDE_OUTRO_SECONDS);
  return out;
}
export const rideTotalSeconds = (tl: RideSegment[]) => tl[tl.length - 1]?.end ?? 0;
export const segmentAt = (tl: RideSegment[], t: number): RideSegment => tl.find(s => t < s.end) ?? tl[tl.length - 1]!;
export const YAW_LIMIT = 1;
export const clampYaw = (y: number) => Math.max(-YAW_LIMIT, Math.min(YAW_LIMIT, y));
