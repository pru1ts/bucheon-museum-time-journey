import { describe, it, expect } from 'vitest';
import { buildRideStations, clampYaw, rideSpots } from '@/lib/ride';
import * as ride from '@/lib/ride';
describe('time ride', () => {
  it('has no time limit', () => { expect(Object.keys(ride).some(k => /SECONDS|Total/i.test(k))).toBe(false); });
  it('places every artifact once on the left or right side', () => {
    const st = buildRideStations().filter(s => s.kind === 'room');
    const placed = st.flatMap(s => [s.left, s.right].filter(v => v !== undefined).map(i => s.spot!.artifacts[i!]!.id));
    const all = rideSpots().flatMap(s => s.artifacts.map(a => a.id));
    expect(placed.sort()).toEqual(all.sort());
  });
  it('view only turns left/front/right', () => { expect(clampYaw(5)).toBe(1); expect(clampYaw(-5)).toBe(-1); expect(clampYaw(0.2)).toBe(0); });
});
