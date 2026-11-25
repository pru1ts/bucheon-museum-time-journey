import { createFileRoute, notFound } from '@tanstack/react-router';
import { getEducationExhibit } from '@/data/museum';
import { EducationFrame, educationHead } from '@/components/education/EducationFrame';
import { EducationExhibitDetail } from '@/components/education/EducationViews';
export const Route=createFileRoute('/education/exhibits/$exhibitId')({
 loader:({params})=>{if(!getEducationExhibit(params.exhibitId))throw notFound();},
 head:({params})=>educationHead(getEducationExhibit(params.exhibitId)?.titleKo??'교육 전시를 찾을 수 없어요','부천시립박물관 교육전시실 코너별 안내와 관련 소장품.'),
 component:Exhibit,
});
function Exhibit(){const {exhibitId}=Route.useParams();const exhibit=getEducationExhibit(exhibitId);if(!exhibit)return null;return <EducationFrame><EducationExhibitDetail exhibit={exhibit}/></EducationFrame>;}