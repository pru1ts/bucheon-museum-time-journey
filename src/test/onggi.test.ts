import { describe, expect, it } from 'vitest';
import { onggiExhibits, onggiObjects, onggiGallery, getSpot } from '@/data/museum';
import { readFavorites, saveFavorites, searchEducation } from '@/lib/education';

describe('Onggi gallery parity',()=>{
 it('includes every confirmed onggi corner in order',()=>{
  expect(onggiExhibits.map(e=>e.id)).toEqual(['onggi1_1','onggi1_2','onggi1_3','onggi1_4','onggi1_5','onggi2_1','onggi2_2','onggi2_3','onggi2_4']);
  expect(onggiExhibits.map(e=>e.displayOrder)).toEqual([1,2,3,4,5,6,7,8,9]);
 });
 it('keeps missing corner media and coordinates unassigned',()=>{
  expect(onggiExhibits.every(e=>e.images.length===0&&e.position===null&&e.collectionItems.length===0)).toBe(true);
  expect(onggiGallery.planDetail).toBe('');
 });
 it('reuses the existing introduction recording',()=>{expect(onggiGallery.narration).toBe(getSpot('onggi')?.audio.src);});
 it('includes the four existing collection photos and no invented publication years',()=>{
  expect(onggiObjects.map(o=>o.id)).toEqual([1118,1121,1754,1115]);
  expect(onggiObjects.every(o=>o.images.length===1&&o.productionYear===''&&o.exhibitionId==='')).toBe(true);
 });
 it('searches onggi titles and bilingual object names without education results',()=>{
  expect(searchEducation('지역별','ko','onggi').exhibits.map(e=>e.id)).toEqual(['onggi2_2']);
  expect(searchEducation('tobacco','en','onggi').objects.map(o=>o.id)).toEqual([1115]);
  expect(searchEducation('대한지지','ko','onggi').objects).toEqual([]);
 });
 it('persists onggi favorites independently of education',()=>{
  const values=new Map<string,string>();const storage={getItem:(k:string)=>values.get(k)??null,setItem:(k:string,v:string)=>{values.set(k,v);}};
  saveFavorites(storage,[1118],'onggi');saveFavorites(storage,[1751]);
  expect(readFavorites(storage,'onggi')).toEqual([1118]);expect(readFavorites(storage)).toEqual([1751]);
  saveFavorites(storage,[],'onggi');expect(readFavorites(storage,'onggi')).toEqual([]);expect(readFavorites(storage)).toEqual([1751]);
 });
});
