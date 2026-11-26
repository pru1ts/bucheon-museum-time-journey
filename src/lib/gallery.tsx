import { createContext, useContext, type ReactNode } from 'react';
import { educationGallery, educationExhibits, educationObjects, onggiGallery, onggiExhibits, onggiObjects, getSpot } from '@/data/museum';

export type GalleryId='edu'|'onggi';
const GalleryContext=createContext<GalleryId>('edu');
export function GalleryProvider({id,children}:{id:GalleryId;children:ReactNode}) {
 return <GalleryContext.Provider value={id}>{children}</GalleryContext.Provider>;
}
export function galleryData(id:GalleryId) {
 return id==='onggi'
  ? {id,gallery:onggiGallery,exhibits:onggiExhibits,objects:onggiObjects,spot:getSpot('onggi'),explorePath:'/onggi/explore' as const,exhibitPath:'/onggi/exhibits/$exhibitId' as const,objectPath:'/onggi/objects/$objectId' as const}
  : {id,gallery:educationGallery,exhibits:educationExhibits,objects:educationObjects,spot:getSpot('edu'),explorePath:'/education/explore' as const,exhibitPath:'/education/exhibits/$exhibitId' as const,objectPath:'/education/objects/$objectId' as const};
}
export function useGallery(){return galleryData(useContext(GalleryContext));}