import { describe, it, expect } from 'vitest';
import { buildRideTimeline, rideTotalSeconds, clampYaw, rideSpots } from '@/lib/ride';
describe('time ride', () => {
  it('lasts between 3 and 5 minutes', () => { const s = rideTotalSeconds(buildRideTimeline()); expect(s).toBeGreaterThanOrEqual(180); expect(s).toBeLessThanOrEqual(300); });
  it('introduces every artifact of every gallery once', () => { const tl = buildRideTimeline(); expect(tl.filter(s => s.kind === 'artifact').length).toBe(rideSpots().reduce((a, s) => a + s.artifacts.length, 0)); });
  it('view only turns left/right within limit', () => { expect(clampYaw(5)).toBe(1); expect(clampYaw(-5)).toBe(-1); });
});
