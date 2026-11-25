import { useEffect, useState } from 'react';
import { educationExhibits, educationObjects, type Lang } from '@/data/museum';

export interface FavoritesStorage { getItem(key:string):string|null; setItem(key:string,value:string):void }
export const FAVORITES_KEY='bucheon-education-favorites-v1';
export function readFavorites(storage:FavoritesStorage):number[] {
 try { const values:unknown=JSON.parse(storage.getItem(FAVORITES_KEY)??'[]'); return Array.isArray(values)? [...new Set(values.filter((v):v is number=>typeof v==='number'&&educationObjects.some(o=>o.id===v)))]:[]; } catch { return []; }
}
export function saveFavorites(storage:FavoritesStorage,ids:number[]) { storage.setItem(FAVORITES_KEY,JSON.stringify(ids)); }
export function toggleFavorite(ids:number[],id:number) { return ids.includes(id)?ids.filter(v=>v!==id):[...ids,id]; }
export function searchEducation(query:string,lang:Lang) {
 const q=query.trim().normalize('NFKC').toLocaleLowerCase();
 if(!q)return {exhibits:educationExhibits,objects:educationObjects};
 const matches=(ko:string,en:string)=>`${ko} ${en}`.normalize('NFKC').toLocaleLowerCase().includes(q);
 return {exhibits:educationExhibits.filter(e=>matches(e.titleKo,e.titleEn)),objects:educationObjects.filter(o=>matches(o.nameKo,o.nameEn))};
}
export function useEducationPreferences() {
 const [favorites,setFavorites]=useState<number[]>([]);
 const [large,setLarge]=useState(false);
 const [storageError,setStorageError]=useState(false);
 useEffect(()=>{
  const read=()=>{try {setFavorites(readFavorites(localStorage));setLarge(localStorage.getItem('bucheon-education-large')==='1');}catch{setStorageError(true);}};
  read();window.addEventListener('storage',read);window.addEventListener('education-preferences',read);
  return ()=>{window.removeEventListener('storage',read);window.removeEventListener('education-preferences',read);};
 },[]);
 const toggle=(id:number)=>{let current=favorites;try{current=readFavorites(localStorage);}catch{} const next=toggleFavorite(current,id);setFavorites(next);try{saveFavorites(localStorage,next);window.dispatchEvent(new Event('education-preferences'));}catch{setStorageError(true);}};
 const resize=()=>{const next=!large;setLarge(next);try{localStorage.setItem('bucheon-education-large',next?'1':'0');window.dispatchEvent(new Event('education-preferences'));}catch{setStorageError(true);}};
 return {favorites,toggle,large,resize,storageError};
}