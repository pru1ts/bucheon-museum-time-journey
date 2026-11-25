import { describe, expect, it } from 'vitest';
import { educationExhibits, getEducationExhibit } from '@/data/museum';

describe('Uploaded education collage assignment', () => {
 it.each([1,2,3,4,5,6,7,8,9,10,11])('assigns panel %i to its matching education exhibit', (number) => {
  const exhibit = getEducationExhibit(`edu_${number}`);
  expect(exhibit?.images).toHaveLength(1);
  expect(exhibit?.images[0]).toMatch(new RegExp(`/education-exhibit-${String(number).padStart(2,'0')}\\.webp$`));
 });
 it('keeps the eleven panels distinct', () => {
  expect(new Set(educationExhibits.flatMap(exhibit => exhibit.images)).size).toBe(11);
 });
});