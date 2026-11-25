import { describe, expect, it } from 'vitest';
import { spots, museum, directionLines, captionDuration, audioPath, IDLE_SECONDS, IDLE_COUNTDOWN_SECONDS } from '@/data/museum';
describe('Supplied municipal museum rules',()=>{
 it('uses the supplied museum and address',()=>{expect(museum.name.ko).toBe('부천시립박물관');expect(museum.address.ko).toBe('경기도 부천시 오정구 소사로 638');});
 it('uses supplied last admission and free admission',()=>{expect(museum.hours.ko).toBe('화~일 09:30~18:00 (입장 마감 17:00)');expect(museum.fee.ko).toBe('무료');});
 it('has five open galleries and a separate epilogue',()=>{expect(spots.filter(s=>s.building).map(s=>s.id)).toEqual(['hall','edu','onggi','stone','porcelain']);expect(spots.every(s=>s.closed===false)).toBe(true);expect(spots.find(s=>s.id==='story')?.building).toBeUndefined();});
 it('lists the official permanent-exhibit sections per gallery',()=>{expect(spots.filter(s=>s.building).map(s=>s.artifacts.length)).toEqual([2,11,9,9,12]);});
 it('provides no fabricated audio files or cues',()=>{expect(spots.filter(s=>s.id!=='hall'&&s.id!=='onggi'&&s.id!=='porcelain'&&s.id!=='stone').every(s=>!s.audio.available&&s.audio.cues.ko.length===0&&s.audio.cues.en.length===0)).toBe(true);expect(audioPath('hall','en')).toBe('/audio/hall_en.mp3');});
 it('times captions at approximately six characters per second',()=>{expect(captionDuration('가나다라마바사아자차카타')).toBe(2);});
 it('requires outdoor travel between buildings',()=>{const here=spots.find(s=>s.id==='hall');const target=spots.find(s=>s.id==='edu');if(!here||!target)throw new Error('Missing gallery');expect(directionLines(here,target,'ko')).toEqual(['야외로 이동해 통합관으로 가세요.','2층으로 엘리베이터 또는 계단을 이용하세요.','교육전시실으로 이동하세요.']);});
 it('uses stairs or elevator between floors in the same building',()=>{const here=spots.find(s=>s.id==='hall');const target=spots.find(s=>s.id==='onggi');if(!here||!target)throw new Error('Missing gallery');expect(directionLines(here,target,'en')[0]).toBe('Take the elevator or stairs to floor 2.');});
 it('warns after 60 seconds and returns home ten seconds later',()=>{expect(IDLE_SECONDS).toBe(60);expect(IDLE_COUNTDOWN_SECONDS).toBe(10);});
});

it('uses the uploaded hall recording and matching bilingual timestamp arrays',()=>{
 const hall=spots.find(s=>s.id==='hall'); if(!hall)throw new Error('Missing hall');
 expect(hall.audio.available).toBe(true); expect(hall.audio.src).toContain('/__l5e/assets-v1/');
 expect(hall.audio.cues.ko).toEqual([0,4.3,9.76,17.86,20.5,25.44,31.52,34.62,38.88,43.64,47.92,51.4,57.1,60.78]);
 expect(hall.audio.cues.en).toEqual(hall.audio.cues.ko);
 expect(hall.lines.ko).toHaveLength(14); expect(hall.lines.en).toHaveLength(14);
});

import { getSpot as getOnggi } from '@/data/museum';
describe('Onggi recorded narration', () => {
 it('has ten Korean and English captions sharing the recorded cue times', () => {
  const o = getOnggi('onggi');
  if (!o) throw new Error('Missing onggi gallery');
  expect(o.audio.available).toBe(true);
  expect(o.lines.ko).toHaveLength(10); expect(o.lines.en).toHaveLength(10);
  expect(o.audio.cues.ko).toEqual([0,5.6,9.18,12.76,17.98,22.88,26.8,31.34,34.22,37.16]);
  expect(o.audio.cues.en).toEqual(o.audio.cues.ko);
 });
});

describe('European porcelain recorded narration', () => {
 it('has nine bilingual captions sharing the recorded cue times', () => {
  const p = getOnggi('porcelain');
  if (!p) throw new Error('Missing porcelain gallery');
  expect(p.audio.available).toBe(true);
  expect(p.lines.ko).toHaveLength(9); expect(p.lines.en).toHaveLength(9);
  expect(p.audio.cues.ko).toEqual([0,5.82,9.54,14,18.04,22.16,26.88,32.24,35.2]);
  expect(p.audio.cues.en).toEqual(p.audio.cues.ko);
 });
});


describe('Viewing stone recorded narration', () => {
 it('uses the uploaded recording with bilingual cues at the five spoken sentence starts', () => {
  const stone = getOnggi('stone');
  if (!stone) throw new Error('Missing viewing stone gallery');
  expect(stone.audio.available).toBe(true);
  expect(stone.audio.src).toContain('/stone-introduction.mp3');
  expect(stone.audio.cues.ko).toEqual([0,5.662,12.815,24.161,33.995]);
  expect(stone.audio.cues.en).toEqual(stone.audio.cues.ko);
  expect(stone.lines.ko).toHaveLength(5);
  expect(stone.lines.en).toHaveLength(5);
 });
});
