import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, LayoutList, BookOpen, ExternalLink, Volume2 } from 'lucide-react';
import { museumStory } from '@/data/museum';
import { useLang } from '@/lib/i18n';
import { Button } from '@/components/ui/button';
import { useExperience } from '@/lib/experience';

export function MuseumStory({onNext}:{onNext:()=>void}) {
 const {t,tt}=useLang();
 const [index,setIndex]=useState(0);
 const {muted}=useExperience();
 const [narrationEnabled,setNarrationEnabled]=useState(false);
 const [audioError,setAudioError]=useState(false);
 const activated=useRef(false);
 const audio=useRef<HTMLVideoElement|null>(null);
 const audioSrc=museumStory.videos[index];
 useEffect(()=>{
  const player=audio.current;
  if(!narrationEnabled||!audioSrc||!player)return;
  player.src=audioSrc;
  player.currentTime=0;
  let disposed=false;
  setAudioError(false);
  const fail=()=>{if(!disposed)setAudioError(true);};
  player.addEventListener('error',fail);
  void player.play().catch(fail);
  return ()=>{disposed=true;player.pause();player.removeEventListener('error',fail);player.removeAttribute('src');player.load();};
 },[narrationEnabled,audioSrc]);
 useEffect(()=>{if(audio.current)audio.current.muted=muted;},[muted,narrationEnabled,audioSrc]);
 const toggleNarration=()=>{
  if(!activated.current){activated.current=true;setIndex(0);}
  setNarrationEnabled(value=>!value);
 };
 const chapter=museumStory.chapters[index];
 if(!chapter)return null;
 return <section className="museum-story" aria-label={tt('박물관이 만들어진 이야기','How the Museum Began')}>
  <header className="story-heading"><p className="eyebrow">02 · {tt('박물관 이야기','Museum Story')}</p>
   <div className="story-title-row"><h1 className="page-title">{tt('박물관이 만들어진 이야기','How the Museum Began')}</h1><Button variant={narrationEnabled?'default':'outline'} className="story-narration-toggle" aria-pressed={narrationEnabled} onClick={toggleNarration}><Volume2/>{narrationEnabled?tt('음성 해설 끄기','Turn off narration'):tt('음성 해설','Audio narration')}</Button></div>
   <p className="story-intro">{t(museumStory.summary)}</p>
   {narrationEnabled&&audioError&&<p className="story-narration-note" role="alert">{tt('음성을 재생하지 못했어요. 음성 해설을 껐다가 다시 켜 주세요.','Audio could not play. Turn narration off and on to try again.')}</p>}
  </header>
  <div className="story-chapter" key={chapter.id}>
   <figure className="story-figure"><video ref={audio} poster={chapter.image} playsInline preload="none" aria-label={t(chapter.alt)} /></figure>
   <div className="story-copy"><p className="eyebrow">{t(chapter.era)}</p><h2>{t(chapter.title)}</h2><p className="story-text">{t(chapter.text)}</p>
    <div className="story-controls"><Button variant="outline" size="icon" disabled={index===0} aria-label={tt('이전 이야기','Previous story')} onClick={()=>setIndex(i=>i-1)}><ChevronLeft/></Button><span aria-live="polite">{index+1} / {museumStory.chapters.length}</span><Button variant="outline" size="icon" disabled={index===museumStory.chapters.length-1} aria-label={tt('다음 이야기','Next story')} onClick={()=>setIndex(i=>i+1)}><ChevronRight/></Button></div>
   </div>
   </div>
  <section className="story-history"><h2><BookOpen aria-hidden="true"/>{tt('한눈에 보는 박물관의 발자취','The museum at a glance')}</h2><ol className="story-timeline">{museumStory.timeline.map(event=><li key={event.date}><time dateTime={event.date}>{event.date.replaceAll('-','.')}</time><p>{t(event.label)}</p></li>)}</ol></section>
  <details className="story-more"><summary>{tt('박물관이 모이게 된 배경과 기증 이야기','Why the museums came together & the donors')}</summary><p className="story-text">{t(museumStory.background)}</p><ul className="story-donors">{museumStory.donors.map(d=><li key={d.name.en}><strong>{t(d.name)}</strong><span>{t(d.collection)}</span></li>)}</ul><p className="text-lg text-muted-foreground">{tt('기증자·수량은 첨부 자료에 소개된 내용을 요약했습니다.','Donor names and quantities are summarized from the supplied document.')}</p></details>
  <footer className="story-footer"><div className="story-sources">{museumStory.sources.map(s=><a key={s.url} href={s.url} target="_blank" rel="noreferrer">{t(s.name)}<ExternalLink className="size-4"/></a>)}</div><Button variant="secondary" onClick={onNext}><LayoutList/>{tt('다른 전시실','Other galleries')}</Button></footer>
 </section>;
}
