import type { ReactNode } from 'react';
import { Link, useRouter } from '@tanstack/react-router';
import { ArrowUp, ChevronLeft, Type, Bookmark, LayoutList } from 'lucide-react';
import { TopBar } from '@/components/docent/TopBar';
import { Button } from '@/components/ui/button';
import { useLang } from '@/lib/i18n';
import { useEducationPreferences } from '@/lib/education';
import { useKioskSearch } from '@/lib/experience';

export function EducationTools() {
 const {tt}=useLang();const {large,resize,storageError}=useEducationPreferences();const search=useKioskSearch();
 return <><nav className="education-toolbar" aria-label={tt('관람 도구','Visitor tools')}><Button asChild variant="outline"><Link to="/education/explore" search={search}><LayoutList/>{tt('전체 전시','All exhibits')}</Link></Button><Button asChild variant="outline"><Link to="/education/explore" search={{...search,view:'favorites'}}><Bookmark/>{tt('즐겨찾기','Favorites')}</Link></Button><Button variant="outline" aria-pressed={large} onClick={resize}><Type/>{tt('큰 글씨','Large text')}</Button></nav>{storageError&&<p role="status">{tt('브라우저 저장이 제한되어 재접속 시 설정이 유지되지 않을 수 있어요.','Browser storage is restricted. Preferences may not persist on your next visit.')}</p>}</>;
}
export function EducationFrame({children}:{children:ReactNode}) {
 const {tt}=useLang();const search=useKioskSearch();const router=useRouter();const {large}=useEducationPreferences();
 return <div className="page-shell"><TopBar/><main className="experience-main education-view" data-text={large?'large':'normal'} data-spot="edu"><EducationTools/>{children}<footer className="education-bottom"><Button variant="outline" onClick={()=>{if(window.history.length>1)router.history.back();else void router.navigate({to:'/docent/$spotId',params:{spotId:'edu'},search:{...search,step:2,target:'edu'}});}}><ChevronLeft/>{tt('이전 화면','Back')}</Button><Button variant="outline" onClick={()=>window.scrollTo({top:0,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})}><ArrowUp/>{tt('맨 위로','Back to top')}</Button></footer></main></div>;
}
export function educationHead(title:string,description:string) {
 const full=`${title} — 부천 타임라이드`;
 return {meta:[{title:full},{name:'description',content:description},{property:'og:title',content:full},{property:'og:description',content:description},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary'}]};
}