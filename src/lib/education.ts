import { useEffect, useState } from 'react';
import { type Lang } from '@/data/museum';
import { galleryData, useGallery, type GalleryId } from '@/lib/gallery';

export interface FavoritesStorage { getItem(key:string):string|null; setItem(key:string,value:string):void }
export const FAVORITES_KEY='bucheon-education-favorites-v1';
export function readFavorites(storage:FavoritesStorage,id:GalleryId='edu'):number[] {
 try { const values:unknown=JSON.parse(storage.getItem(id==='edu'?FAVORITES_KEY:'bucheon-onggi-favorites-v1')??'[]'); return Array.isArray(values)? [...new Set(values.filter((v):v is number=>typeof v==='number'&&galleryData(id).objects.some(o=>o.id===v)))]:[]; } catch { return []; }
}
export function saveFavorites(storage:FavoritesStorage,ids:number[],id:GalleryId='edu') { storage.setItem(id==='edu'?FAVORITES_KEY:'bucheon-onggi-favorites-v1',JSON.stringify(ids)); }
export function toggleFavorite(ids:number[],id:number) { return ids.includes(id)?ids.filter(v=>v!==id):[...ids,id]; }
export function searchEducation(query:string,lang:Lang,id:GalleryId='edu') {
 const {exhibits:educationExhibits,objects:educationObjects}=galleryData(id);
 const q=query.trim().normalize('NFKC').toLocaleLowerCase();
 if(!q)return {exhibits:educationExhibits,objects:educationObjects};
 const matches=(ko:string,en:string)=>`${ko} ${en}`.normalize('NFKC').toLocaleLowerCase().includes(q);
 return {exhibits:educationExhibits.filter(e=>matches(e.titleKo,e.titleEn)),objects:educationObjects.filter(o=>matches(o.nameKo,o.nameEn))};
}
export function useEducationPreferences() {
 const {id}=useGallery();const prefix=id==='edu'?'bucheon-education':'bucheon-onggi';const eventName=`${prefix}-preferences`;
 const [favorites,setFavorites]=useState<number[]>([]);
 const [large,setLarge]=useState(false);
 const [storageError,setStorageError]=useState(false);
 useEffect(()=>{
  const read=()=>{try {setFavorites(readFavorites(localStorage,id));setLarge(localStorage.getItem(`${prefix}-large`)==='1');}catch{setStorageError(true);}};
  read();window.addEventListener('storage',read);window.addEventListener(eventName,read);
  return ()=>{window.removeEventListener('storage',read);window.removeEventListener(eventName,read);};
 },[id,eventName,prefix]);
 const toggle=(objectId:number)=>{let current=favorites;try{current=readFavorites(localStorage,id);}catch{} const next=toggleFavorite(current,objectId);setFavorites(next);try{saveFavorites(localStorage,next,id);window.dispatchEvent(new Event(eventName));}catch{setStorageError(true);}};
 const resize=()=>{const next=!large;setLarge(next);try{localStorage.setItem(`${prefix}-large`,next?'1':'0');window.dispatchEvent(new Event(eventName));}catch{setStorageError(true);}};
 return {favorites,toggle,large,resize,storageError};
}