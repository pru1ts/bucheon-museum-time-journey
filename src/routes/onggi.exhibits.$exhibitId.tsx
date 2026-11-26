import { createFileRoute, notFound } from '@tanstack/react-router';
import { getOnggiExhibit } from '@/data/museum';
import { EducationFrame, educationHead } from '@/components/education/EducationFrame';
import { EducationExhibitDetail } from '@/components/education/EducationViews';
import { GalleryProvider } from '@/lib/gallery';
export const Route=createFileRoute('/onggi/exhibits/$exhibitId')({
 loader:({params})=>{if(!getOnggiExhibit(params.exhibitId))throw notFound();},
 head:({params})=>educationHead(getOnggiExhibit(params.exhibitId)?.titleKo??'옹기 전시를 찾을 수 없어요','부천시립박물관 옹기전시실의 전시와 확인된 소장품 정보를 살펴보세요.'),
 component:Detail,
});
function Detail(){const {exhibitId}=Route.useParams();const item=getOnggiExhibit(exhibitId);if(!item)return null;return <GalleryProvider id="onggi"><EducationFrame><EducationExhibitDetail key={item.id} exhibit={item}/></EducationFrame></GalleryProvider>;}
