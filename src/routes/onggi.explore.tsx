import { createFileRoute } from '@tanstack/react-router';
import { EducationFrame, educationHead } from '@/components/education/EducationFrame';
import { EducationExplore } from '@/components/education/EducationViews';
import { GalleryProvider } from '@/lib/gallery';
export const Route=createFileRoute('/onggi/explore')({
 validateSearch:(search:Record<string,unknown>):{view?:string;current?:string}=>({view:search['view']==='map'||search['view']==='favorites'?search['view']:'list',...(typeof search['current']==='string'?{current:search['current']}:{})}),
 head:()=>educationHead('옹기전시실 전시 목록과 즐겨찾기','부천시립박물관 옹기 1·2전시실의 9개 전시 코너와 소장품을 검색하고 저장하세요.'),
 component:Explore,
});
function Explore(){const search=Route.useSearch();return <GalleryProvider id="onggi"><EducationFrame><EducationExplore view={search.view??'list'} {...(search.current?{current:search.current}:{})}/></EducationFrame></GalleryProvider>;}
