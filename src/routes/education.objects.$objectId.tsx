import { createFileRoute, notFound } from '@tanstack/react-router';
import { getEducationObject } from '@/data/museum';
import { EducationFrame, educationHead } from '@/components/education/EducationFrame';
import { EducationObjectDetail } from '@/components/education/EducationViews';
export const Route=createFileRoute('/education/objects/$objectId')({
 loader:({params})=>{if(!getEducationObject(params.objectId))throw notFound();},
 head:({params})=>educationHead(getEducationObject(params.objectId)?.nameKo??'교육 소장품을 찾을 수 없어요','부천시립박물관 교육 소장품의 사진과 확인된 제작·기증 정보를 살펴보세요.'),
 component:ObjectDetail,
});
function ObjectDetail(){const {objectId}=Route.useParams();const object=getEducationObject(objectId);if(!object)return null;return <EducationFrame><EducationObjectDetail key={object.id} object={object}/></EducationFrame>;}