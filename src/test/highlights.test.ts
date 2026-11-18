import { describe, it, expect } from 'vitest';
import { spots, collectionUrl } from '@/data/museum';
describe('featured collection', () => {
  it('every open gallery with a building has 2-4 featured objects', () => { for (const s of spots.filter(s=>s.building&&!s.closed)) { const n=s.highlights?.length??0; expect(n).toBeGreaterThanOrEqual(2); expect(n).toBeLessThanOrEqual(4); } });
  it('links to the museum collection page', () => { expect(collectionUrl(1118)).toBe('https://www.bcmuseum.or.kr/ko/collection/1118/view'); });
});
