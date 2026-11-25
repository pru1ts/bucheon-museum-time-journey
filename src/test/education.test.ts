import { describe, expect, it } from 'vitest';
import { educationExhibits, educationObjects, getEducationObject, educationPlanAnchors } from '@/data/museum';
import { FAVORITES_KEY, readFavorites, saveFavorites, toggleFavorite, searchEducation } from '@/lib/education';
describe('Education content rules',()=>{
 it('uses the 11 supplied official corners in order',()=>{expect(educationExhibits.map(e=>e.titleKo)).toEqual(['삼국 조선의 교육','개화기 일제강점기의 교육','미군정기 6.25 전란기의 교육','문방구','시대별 공부방','1~7차 교육과정','부천교육의 역사 및 현황','성적표와 졸업','교복입어보기 체험','오늘은 운동회','추억의 교실']);expect(educationExhibits.map(e=>e.displayOrder)).toEqual([1,2,3,4,5,6,7,8,9,10,11]);});
 it('does not invent object-to-corner relationships',()=>{expect(educationExhibits.every(e=>e.collectionItems.length===0)).toBe(true);expect(educationObjects.every(o=>o.exhibitionId==='')).toBe(true);});
 it('uses the 11 numbered locations from the supplied official plan',()=>{expect(educationPlanAnchors).toEqual([[656,179],[603,109],[537,109],[401,138],[503,180],[554,206],[632,246],[634,286],[505,280],[305,252],[307,139]]);expect(educationExhibits.every(e=>e.position&&e.position.x>0&&e.position.x<100&&e.position.y>0&&e.position.y<100)).toBe(true);});
 it('hides unconfirmed school-bell material, year and donation',()=>{const bell=getEducationObject(1060);expect(bell?.material.ko).toBe('');expect(bell?.productionYear).toBe('');expect(bell?.donation.ko).toBe('');});
 it('stores verified paper material and publication years',()=>{expect(getEducationObject(1751)?.material.ko).toBe('지류');expect(getEducationObject(1751)?.productionYear).toBe('1899');expect(getEducationObject(1753)?.productionYear).toBe('1949');});
 it('searches exhibit titles and object names in both languages',()=>{expect(searchEducation('공부방','ko').exhibits.map(e=>e.id)).toEqual(['edu_5']);expect(searchEducation('대한지지','ko').objects.map(o=>o.id)).toEqual([1751]);expect(searchEducation('SCHOOL BELL','en').objects.map(o=>o.id)).toEqual([1060]);expect(searchEducation('없는유물','ko').objects).toEqual([]);});
});
describe('Login-free favorites',()=>{
 it('persists a favorite across new reads and removes it',()=>{const values=new Map<string,string>();const storage={getItem:(key:string)=>values.get(key)??null,setItem:(key:string,value:string)=>{values.set(key,value);}};saveFavorites(storage,toggleFavorite([],1751));expect(readFavorites(storage)).toEqual([1751]);saveFavorites(storage,toggleFavorite(readFavorites(storage),1751));expect(readFavorites(storage)).toEqual([]);expect(values.get(FAVORITES_KEY)).toBe('[]');});
 it('ignores invalid, unknown or duplicated stored objects',()=>{expect(readFavorites({getItem:()=> '[1751,1751,9999,"1060"]',setItem:()=>{}})).toEqual([1751]);expect(readFavorites({getItem:()=>'{invalid',setItem:()=>{}})).toEqual([]);});
});