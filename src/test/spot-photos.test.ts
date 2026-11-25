import { describe, it, expect } from 'vitest';
import { spots, spotPhotos } from '@/data/museum';
describe('gallery slideshow photos', () => {
  it('has one photo per gallery, in gallery order', () => {
    expect(spots.map(s => s.id)).toEqual(['hall','edu','onggi','stone','porcelain','story']);
    expect(Object.keys(spotPhotos).sort()).toEqual([...spots.map(s => s.id)].sort());
  });
  it('uses the official museum photo for the five exhibition galleries', () => {
    for (const id of ['hall','edu','onggi','stone','porcelain'] as const) {
      expect(spotPhotos[id]).toMatch(/^https:\/\/www\.bcmuseum\.or\.kr\//);
    }
  });
  it('uses a generated story illustration for the origin story slide', () => {
    expect(spotPhotos.story).toContain('/museum-story-slide.png');
    expect(spotPhotos.story).not.toContain('bcmuseum.or.kr');
  });
});
