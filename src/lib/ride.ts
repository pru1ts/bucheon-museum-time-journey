import { spots, type Spot } from '@/data/museum';
// Rider-driven ride: no timer. Each station places up to two artifacts, one on each side of the track.
export type RideStation = { kind: 'intro' | 'room' | 'outro'; spot?: Spot; left?: number | undefined; right?: number | undefined };
export const rideSpots = () => spots.filter(s => s.building && !s.closed);
export function buildRideStations(list: Spot[] = rideSpots()): RideStation[] {
  const out: RideStation[] = [{ kind: 'intro' }];
  for (const spot of list) for (let i = 0; i < spot.artifacts.length; i += 2)
    out.push({ kind: 'room', spot, left: i, right: i + 1 < spot.artifacts.length ? i + 1 : undefined });
  out.push({ kind: 'outro' });
  return out;
}
// View only turns: -1 left, 0 front, 1 right.
export const YAW_LIMIT = 1;
export const clampYaw = (y: number) => Math.max(-YAW_LIMIT, Math.min(YAW_LIMIT, Math.round(y)));
