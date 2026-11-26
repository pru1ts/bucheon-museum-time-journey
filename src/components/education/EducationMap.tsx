import { Link } from '@tanstack/react-router';
import { useEffect, useRef } from 'react';
import { Map } from 'lucide-react';
import { useGallery } from '@/lib/gallery';
import { useLang } from '@/lib/i18n';
import { useKioskSearch } from '@/lib/experience';
import { Button } from '@/components/ui/button';
import { PhotoGallery } from './PhotoGallery';

export function EducationMap({current}:{current?:string}) {
 const {gallery:educationGallery,exhibits:educationExhibits,exhibitPath}=useGallery();const {tt,t}=useLang();const search=useKioskSearch();const scroll=useRef<HTMLDivElement>(null);
 useEffect(()=>{const selected=scroll.current?.querySelector<HTMLElement>('[aria-current=page]');if(selected&&scroll.current)scroll.current.scrollLeft=Math.max(0,selected.offsetLeft-scroll.current.clientWidth/2);},[current]);
 if(!educationGallery.planDetail)return <><h2 className="text-2xl font-bold mb-5 flex items-center gap-3"><Map/>{t(educationGallery.planLabel)}</h2><p>{t(educationGallery.planNotice)}</p></>;
 return <><h2 className="text-2xl font-bold mb-5 flex items-center gap-3"><Map/>{t(educationGallery.planLabel)}</h2><div ref={scroll} className="education-map-scroll" tabIndex={0} aria-label={t(educationGallery.planLabel)}><div className="education-map-canvas"><img src={educationGallery.planDetail} alt={t(educationGallery.planLabel)}/>{educationExhibits.map(e=>e.position&&<Button asChild key={e.id} variant={e.id===current?'default':'outline'} className="education-map-pin" style={{left:`${e.position.x}%`,top:`${e.position.y}%`}}><Link to={exhibitPath} params={{exhibitId:e.id}} search={search} aria-label={`${e.displayOrder}. ${t({ko:e.titleKo,en:e.titleEn})}`} aria-current={e.id===current?'page':undefined}>{e.displayOrder}</Link></Button>)}</div></div><details className="education-map-original mt-5"><summary>{tt('원본 배치도와 번호 설명','Original plan and numbered legend')}</summary><PhotoGallery images={[educationGallery.planImage]} label={t(educationGallery.planLabel)}/></details><p className="mt-4">{t(educationGallery.planNotice)}</p></>;
}