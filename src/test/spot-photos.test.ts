import { describe, it, expect } from 'vitest';
import { spots, spotPhotos } from '@/data/museum';
describe('gallery slideshow photos', () => {
  it('has one official museum photo per gallery, in gallery order', () => {
    expect(spots.map(s => s.id)).toEqual(['hall','edu','onggi','stone','porcelain','story']);
    for (const s of spots) expect(spotPhotos[s.id]).toMatch(/^https:\/\/www\.bcmuseum\.or\.kr\//);
  });
});
