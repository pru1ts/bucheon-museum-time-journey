import { Link } from '@tanstack/react-router';
import { useEffect, useState, type ComponentType } from 'react';
import { Bookmark, ChevronLeft, ChevronRight, Play, Map, Search, LayoutList, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { museum, type EducationExhibit, type EducationObject } from '@/data/museum';
import { useLang } from '@/lib/i18n';
import { useKioskSearch, useExperience } from '@/lib/experience';
import { searchEducation, useEducationPreferences } from '@/lib/education';
import { PhotoGallery } from './PhotoGallery';
import { EducationTools } from './EducationFrame';
import { EducationMap } from './EducationMap';
import { EducationNarration } from './EducationNarration';
import { useGallery } from '@/lib/gallery';
import { NarrationPlayer } from '@/components/docent/NarrationPlayer';
import PotteryGameLauncher from '@/components/onggi/PotteryGameLauncher';

type ObjectModelViewerProps = {
  src: string;
  poster?: string;
  alt: string;
};

/** Lazily mount the GLB viewer only after hydration so SSR never touches model-viewer. */
function ClientObjectModelViewer(props: ObjectModelViewerProps) {
  const [Viewer, setViewer] = useState<ComponentType<ObjectModelViewerProps> | null>(null);
  useEffect(() => {
    if (typeof window === 'undefined') return;
    let cancelled = false;
    void import('./ObjectModelViewer').then((mod) => {
      if (!cancelled) setViewer(() => mod.ObjectModelViewer);
    });
    return () => {
      cancelled = true;
    };
  }, []);
  if (!Viewer) {
    return props.poster ? (
      <div className="education-model">
        <div className="education-model-frame" data-loaded="false">
          <img className="education-model-poster" src={props.poster} alt={props.alt} />
        </div>
      </div>
    ) : null;
  }
  return <Viewer {...props} />;
}

function ExhibitLink({exhibit,current=false}:{exhibit:EducationExhibit;current?:boolean}) {
 const {exhibitPath}=useGallery();const {tt,t}=useLang();const search=useKioskSearch();
 return <Button asChild variant="outline" className={`spot-card education-exhibit-link ${current?'spot-active':''}`}><Link to={exhibitPath} params={{exhibitId:exhibit.id}} search={search} aria-current={current?'page':undefined}><span className="spot-badge">{String(exhibit.displayOrder).padStart(2,'0')}</span><span className="min-w-0 flex-1"><span className="block font-bold">{t({ko:exhibit.titleKo,en:exhibit.titleEn||tt('번역 준비 중','Translation pending')})}</span>{current&&<span className="text-muted-foreground">{tt('현재 선택한 전시','Selected exhibit')}</span>}</span><ChevronRight className="shrink-0"/></Link></Button>;
}
export function ObjectCard({object}:{object:EducationObject}) {
 const {objectPath}=useGallery();const {tt,t}=useLang();const search=useKioskSearch();const {favorites,toggle}=useEducationPreferences();const name=t({ko:object.nameKo,en:object.nameEn||tt('번역 준비 중','Translation pending')});
 return <li className="education-object-card"><Link to={objectPath} params={{objectId:String(object.id)}} search={search} className="education-object-link">{object.images[0]&&<img src={object.images[0]} alt={name} loading="lazy"/>}<div className="min-w-0"><h3>{name}</h3><p>{t(object.period)}</p><p>{object.dimensions}</p><span className="inline-flex items-center gap-2 font-bold underline mt-3">{tt('유물 상세 보기','Object details')}<ChevronRight aria-hidden="true"/></span></div></Link><Button variant="outline" aria-pressed={favorites.includes(object.id)} onClick={()=>toggle(object.id)}><Bookmark fill={favorites.includes(object.id)?'currentColor':'none'}/>{favorites.includes(object.id)?tt('저장 해제','Remove favorite'):tt('즐겨찾기 저장','Save favorite')}</Button></li>;
}
export function EducationHub({onNext}:{onNext:()=>void}) {
 const {id,gallery:educationGallery,objects:educationObjects,exhibits:educationExhibits,spot,exhibitPath,explorePath}=useGallery();const {tt,t}=useLang();const search=useKioskSearch();const {large}=useEducationPreferences();const {started,start}=useExperience();
 return <section className="education-view" data-text={large?'large':'normal'}><EducationTools/><div className="split-layout"><div><PhotoGallery images={educationGallery.images} label={t(educationGallery.title)}/>{id==='edu'?<EducationNarration/>:spot&&<><NarrationPlayer subtitles={spot.lines} audioSrc={educationGallery.narration} cues={spot.audio.cues.ko}/>{!started&&<Button className="mt-3 w-full" onClick={start}><Play/>{tt('음성 듣기','Play narration')}</Button>}</>}</div><div className="explanation-panel"><p className="eyebrow">02 · {tt('전시 안내','Gallery guide')}</p><div className="flex flex-wrap items-center gap-3"><h1 className="page-title">{t(educationGallery.title)}</h1>{id==='onggi'?<PotteryGameLauncher/>:null}</div><p className="mt-4">{t(educationGallery.location)}</p><p className="mt-4">{t(educationGallery.description)}</p><h2 className="text-2xl mt-6 font-bold">{tt('전시 주제','Exhibition theme')}</h2><p className="mt-3">{t(educationGallery.theme)}</p><h2 className="text-2xl mt-6 font-bold">{tt('관람 안내','Visitor information')}</h2><p className="mt-3">{t(museum.hours)}</p><p>{t(museum.fee)}</p><Button asChild size="lg" className="mt-6 w-full"><Link to={exhibitPath} params={{exhibitId:educationExhibits[0]?.id??''}} search={search}><Play/>{tt('전시 둘러보기 시작','Start exploring')}</Link></Button><Button asChild variant="outline" className="mt-3 w-full"><Link to={explorePath} search={search}><LayoutList/>{tt('전체 전시 구성 보기','View all exhibit sections')}</Link></Button><Button asChild variant="outline" className="mt-3 w-full"><Link to={explorePath} search={{...search,view:'map'}}><Map/>{tt('전시실 배치도','Gallery map')}</Link></Button><Button variant="secondary" className="mt-3 w-full" onClick={onNext}>{tt('다른 전시실','Other galleries')}</Button></div></div>
 {id==='edu'&&<section className="education-section" aria-labelledby="education-retro-title">
  <h2 id="education-retro-title">{tt('체험 콘텐츠','Experience')}</h2>
  <article className="education-retro-card">
   <div className="education-retro-media" aria-hidden="true">
    <img src="/assets/retro-personality/characters/playground_energizer.png" alt="" loading="lazy"/>
    <img src="/assets/retro-personality/characters/stationery_explorer.png" alt="" loading="lazy"/>
    <img src="/assets/retro-personality/characters/alley_leader.png" alt="" loading="lazy"/>
   </div>
   <div className="education-retro-copy">
    <p className="eyebrow">{tt('독립 체험 · 8090 추억','Standalone experience · 8090 memories')}</p>
    <h3>{tt('나의 8090 추억 성향 테스트','My 8090 Memory Personality Test')}</h3>
    <p>{tt('15개의 질문으로 알아보는 나의 어린 시절 추억과 성향!','Discover your childhood memories and personality through 15 questions!')}</p>
    <p className="education-retro-note">{tt('사진 촬영 없이 바로 시작할 수 있는 별도 체험입니다.','A separate experience you can start without taking photos.')}</p>
    <Button asChild size="lg" className="mt-4">
     <Link to="/retro-personality" search={search}>
      <Sparkles/>
      {tt('성향 테스트 시작하기','Start the personality test')}
     </Link>
    </Button>
   </div>
  </article>
 </section>}
 <section className="education-section"><h2>{id==='edu'?tt('대표소장품(3D)','Featured collection (3D)'):tt('대표 소장품','Featured collection')}</h2><ul className="education-object-grid">{educationObjects.map(o=><ObjectCard key={o.id} object={o}/>)}</ul></section></section>;
}
export function EducationExplore({view,current}:{view:string;current?:string}) {
 const {id,gallery:educationGallery,exhibits:educationExhibits,explorePath}=useGallery();const {tt,t,lang}=useLang();const search=useKioskSearch();const [query,setQuery]=useState('');const {favorites}=useEducationPreferences();const results=searchEducation(query,lang,id);const objects=view==='favorites'?results.objects.filter(o=>favorites.includes(o.id)):results.objects;
 return <><p className="eyebrow">{t(educationGallery.location)}</p><h1 className="page-title mt-3">{view==='favorites'?tt('즐겨찾기','Favorites'):view==='map'?tt('전시실 배치도','Gallery map'):tt('전체 전시 구성','All exhibit sections')}</h1><nav className="education-tabs mt-6" aria-label={tt('보기 선택','Choose view')}>{[{id:'list',ko:'전시 목록',en:'Exhibits',icon:LayoutList},{id:'map',ko:'배치도',en:'Map',icon:Map},{id:'favorites',ko:'즐겨찾기',en:'Favorites',icon:Bookmark}].map(v=><Button asChild variant={view===v.id?'default':'outline'} key={v.id}><Link to={explorePath} search={{...search,view:v.id,...(current?{current}:{})}}><v.icon/>{tt(v.ko,v.en)}</Link></Button>)}</nav><label className="education-search mt-6"><Search aria-hidden="true"/><span className="sr-only">{tt('전시 제목 또는 유물명 검색','Search exhibit titles or object names')}</span><input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder={tt('전시 제목 또는 유물명 검색','Search exhibits or objects')}/></label>
 {view==='map'&&<section className="education-section"><EducationMap {...(current?{current}:{})}/></section>}
 {view!=='favorites'&&<section className="education-section"><h2>{tt('전시 코너','Exhibit corners')} · {results.exhibits.length} / {educationExhibits.length}</h2><div className="education-exhibit-grid">{results.exhibits.map(e=><ExhibitLink key={e.id} exhibit={e} current={e.id===current}/>)}</div></section>}
 {(view==='favorites'||query.trim().length>0)?<section className="education-section"><h2>{view==='favorites'?tt('저장한 유물','Saved objects'):tt('검색 결과','Search results')} · {objects.length}</h2><ul className="education-object-grid">{objects.map(o=><ObjectCard key={o.id} object={o}/>)}</ul>{!objects.length&&<p className="mt-4">{view==='favorites'?tt('저장한 유물이 없어요.','No saved objects.'):tt('검색 결과가 없어요.','No results found.')}</p>}</section>:null}</>;
}
export function EducationExhibitDetail({exhibit}:{exhibit:EducationExhibit}) {
 const {gallery:educationGallery,exhibits:educationExhibits,exhibitPath,explorePath}=useGallery();const {tt,t,lang}=useLang();const search=useKioskSearch();const previous=educationExhibits[exhibit.displayOrder-2];const next=educationExhibits[exhibit.displayOrder];
 const description=lang==='ko'?exhibit.descriptionKo:exhibit.descriptionEn;
 const detailImages=exhibit.referenceImages?exhibit.images.slice(0,1):exhibit.images;
 return <><p className="eyebrow">{t(educationGallery.title)} · {exhibit.displayOrder} / {educationExhibits.length}</p><div className="split-layout mt-6"><PhotoGallery images={detailImages} label={t({ko:exhibit.titleKo,en:exhibit.titleEn})}/><div><h1 className="page-title education-exhibit-title">{String(exhibit.displayOrder).padStart(2,'0')}. {t({ko:exhibit.titleKo,en:exhibit.titleEn||tt('번역 준비 중','Translation pending')})}</h1>{exhibit.referenceImages&&<p className="education-reference-note mt-3">{tt('이 코너의 개별 사진이 없어 옹기전시실 전체 공식 사진을 참고 이미지로 보여드려요.','No photo of this corner alone is available, so official photos of the whole Onggi Gallery are shown for reference.')}</p>}<div className="education-exhibit-description mt-6">{(description|| (lang==='en'&&exhibit.descriptionKo?tt('번역 준비 중','Translation pending'):tt('전시 상세 설명 준비 중','Exhibit description pending'))).split(/\n\s*\n/).map((paragraph,index)=><p key={`${exhibit.id}-${lang}-${index}`}>{paragraph}</p>)}</div></div></div>
 {exhibit.images.length>1&&!exhibit.referenceImages&&<section className="education-section"><h2>{tt('관련 전시 사진','Related exhibit photos')}</h2><PhotoGallery images={exhibit.images} label={t({ko:exhibit.titleKo,en:exhibit.titleEn})}/></section>}
 <nav className="education-pagination" aria-label={tt('전시 이동','Exhibit navigation')}>{previous?<Button asChild variant="outline"><Link to={exhibitPath} params={{exhibitId:previous.id}} search={search}><ChevronLeft/>{tt('이전 전시','Previous exhibit')}</Link></Button>:<Button variant="outline" disabled><ChevronLeft/>{tt('이전 전시','Previous exhibit')}</Button>}{next?<Button asChild><Link to={exhibitPath} params={{exhibitId:next.id}} search={search}>{tt('다음 전시','Next exhibit')}<ChevronRight/></Link></Button>:<Button disabled>{tt('다음 전시','Next exhibit')}<ChevronRight/></Button>}</nav><Button asChild variant="outline" className="w-full mt-3"><Link to={explorePath} search={{...search,current:exhibit.id}}><LayoutList/>{tt('전체 전시 목록','All exhibit sections')}</Link></Button><Button asChild variant="outline" className="w-full mt-3"><Link to={explorePath} search={{...search,view:'map',current:exhibit.id}}><Map/>{tt('배치도와 전시 목록','Map and exhibit list')}</Link></Button></>;
}
export function EducationObjectDetail({object}:{object:EducationObject}) {
 const {gallery:educationGallery,explorePath}=useGallery();const {tt,t}=useLang();const search=useKioskSearch();const {favorites,toggle}=useEducationPreferences();const name=t({ko:object.nameKo,en:object.nameEn||tt('번역 준비 중','Translation pending')});
 const facts=[{label:tt('제작 시기','Period'),value:t(object.period)},{label:tt('발행 연도','Publication year'),value:object.productionYear},{label:tt('크기','Dimensions'),value:object.dimensions},{label:tt('재질','Material'),value:t(object.material)},{label:tt('기증 정보','Donation'),value:t(object.donation)},{label:tt('소장','Collection held by'),value:t(object.holding)}];
 const media=object.modelSrc
  ? <ClientObjectModelViewer src={object.modelSrc} {...(object.images[0]?{poster:object.images[0]}:{})} alt={name}/>
  : <PhotoGallery images={object.images} label={name}/>;
 return <><p className="eyebrow">{t(educationGallery.title)} · {tt('소장품','Collection')}</p><div className="split-layout mt-6">{media}<div><h1 className="page-title">{name}</h1><Button variant="outline" className="mt-5" aria-pressed={favorites.includes(object.id)} onClick={()=>toggle(object.id)}><Bookmark fill={favorites.includes(object.id)?'currentColor':'none'}/>{favorites.includes(object.id)?tt('즐겨찾기 해제','Remove favorite'):tt('즐겨찾기 저장','Save favorite')}</Button><dl className="education-facts mt-6">{facts.filter(f=>f.value).map(f=><div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>)}</dl><h2 className="text-2xl font-bold mt-6">{tt('유물 설명','Object description')}</h2><p className="mt-3">{t({ko:object.descriptionKo,en:object.descriptionEn||tt('번역 준비 중','Translation pending')})}</p>{t(object.historicalBackground)&&<><h2 className="text-2xl font-bold mt-6">{tt('역사적 배경','Historical background')}</h2><p className="mt-3">{t(object.historicalBackground)}</p></>}</div></div><Button asChild variant="outline" className="mt-6 w-full"><Link to={explorePath} search={search}><LayoutList/>{tt('전체 전시와 소장품','All exhibits and objects')}</Link></Button></>;
}