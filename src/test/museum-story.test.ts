import { describe, expect, it } from 'vitest';
import { museumStory, getSpot } from '@/data/museum';
describe('Supplied museum origin chronology',()=>{
 it('distinguishes December 2020 trial operation from the official 2 March 2021 opening',()=>{
  expect(museumStory.timeline.find(e=>e.date==='2020-12')?.label.ko).toBe('제1종 종합박물관 등록·시범운영');
  expect(museumStory.timeline.at(-1)?.date).toBe('2021-03-02');
 });
 it('preserves the supplied donor quantities',()=>{
  expect(museumStory.donors.map(d=>d.collection.ko)).toEqual(['교육 자료 약 4,700점 제공','유럽자기 876점 기증','수석·관련 자료 약 2,200점 기증']);
 });
 it('keeps the epilogue separate from physical galleries and unavailable audio',()=>{
  expect(getSpot('story')?.building).toBeUndefined();
  expect(getSpot('story')?.audio.available).toBe(false);
 });
 it('marks the story narration as not produced yet',()=>{
  expect(museumStory.narration.available).toBe(false);
 });
});