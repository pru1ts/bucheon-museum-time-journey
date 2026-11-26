import { createFileRoute, notFound } from '@tanstack/react-router';
import { getOnggiObject } from '@/data/museum';
import { EducationFrame, educationHead } from '@/components/education/EducationFrame';
import { EducationObjectDetail } from '@/components/education/EducationViews';
import { GalleryProvider } from '@/lib/gallery';
export const Route=createFileRoute('/onggi/objects/$objectId')({
 loader:({params})=>{if(!getOnggiObject(params.objectId))throw notFound();},
 head:({params})=>educationHead(getOnggiObject(params.objectId)?.nameKo??'옹기 소장품을 찾을 수 없어요','부천시립박물관 옹기전시실의 전시와 확인된 소장품 정보를 살펴보세요.'),
 component:Detail,
});
function Detail(){const {objectId}=Route.useParams();const item=getOnggiObject(objectId);if(!item)return null;return <GalleryProvider id="onggi"><EducationFrame><EducationObjectDetail key={item.id} object={item}/></EducationFrame></GalleryProvider>;}
