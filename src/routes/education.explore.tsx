import { createFileRoute } from '@tanstack/react-router';
import { EducationFrame, educationHead } from '@/components/education/EducationFrame';
import { EducationExplore } from '@/components/education/EducationViews';
export const Route=createFileRoute('/education/explore')({
 validateSearch:(search:Record<string,unknown>):{view?:string;current?:string}=>({...(search['view']==='map'||search['view']==='favorites'?{view:search['view']}:{view:'list'}),...(typeof search['current']==='string'?{current:search['current']}:{})}),
 head:()=>educationHead('교육전시실 전시 목록과 즐겨찾기','부천시립박물관 교육전시실의 11개 전시 코너와 대표 소장품을 검색하고 저장하세요.'),
 component:Explore,
});
function Explore(){const search=Route.useSearch();return <EducationFrame><EducationExplore view={search.view??'list'} {...(search.current?{current:search.current}:{})}/></EducationFrame>;}