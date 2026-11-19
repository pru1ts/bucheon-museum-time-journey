import { useState } from 'react';
import { ChevronLeft, ChevronRight, LayoutList, BookOpen, ExternalLink } from 'lucide-react';
import { museumStory } from '@/data/museum';
import { useLang } from '@/lib/i18n';
import { Button } from '@/components/ui/button';
import { DocentBubble } from './DocentBubble';

export function MuseumStory({onNext}:{onNext:()=>void}) {
 const {t,tt}=useLang();
 const [index,setIndex]=useState(0);
 const chapter=museumStory.chapters[index];
 if(!chapter)return null;
 return <section className="museum-story" aria-label={tt('박물관이 만들어진 이야기','How the Museum Began')}>
  <header className="story-heading"><p className="eyebrow">02 · {tt('박물관 이야기','Museum Story')}</p><h1 className="page-title">{tt('박물관이 만들어진 이야기','How the Museum Began')}</h1><p className="story-intro">{t(museumStory.summary)}</p></header>
  <div className="story-chapter" key={chapter.id}>
   <figure className="story-figure"><img src={chapter.image} alt={t(chapter.alt)}/><figcaption>{tt('이야기 이해를 돕는 상상 그림 · 실제 인물·현장 재현이 아닙니다.','Illustration for the story · Not a reconstruction of actual people or places.')}</figcaption></figure>
   <div className="story-copy"><p className="eyebrow">{t(chapter.era)}</p><h2>{t(chapter.title)}</h2><p className="story-text">{t(chapter.text)}</p><DocentBubble text={t(chapter.docent)}/>
    <div className="story-controls"><Button variant="outline" size="icon" disabled={index===0} aria-label={tt('이전 이야기','Previous story')} onClick={()=>setIndex(i=>i-1)}><ChevronLeft/></Button><span aria-live="polite">{index+1} / {museumStory.chapters.length}</span><Button variant="outline" size="icon" disabled={index===museumStory.chapters.length-1} aria-label={tt('다음 이야기','Next story')} onClick={()=>setIndex(i=>i+1)}><ChevronRight/></Button></div>
   </div>
  </div>
  <section className="story-history"><h2><BookOpen aria-hidden="true"/>{tt('한눈에 보는 박물관의 발자취','The museum at a glance')}</h2><ol className="story-timeline">{museumStory.timeline.map(event=><li key={event.date}><time dateTime={event.date}>{event.date.replaceAll('-','.')}</time><p>{t(event.label)}</p></li>)}</ol></section>
  <details className="story-more"><summary>{tt('박물관이 모이게 된 배경과 기증 이야기','Why the museums came together & the donors')}</summary><p className="story-text">{t(museumStory.background)}</p><ul className="story-donors">{museumStory.donors.map(d=><li key={d.name.en}><strong>{t(d.name)}</strong><span>{t(d.collection)}</span></li>)}</ul><p className="text-lg text-muted-foreground">{tt('기증자·수량은 첨부 자료에 소개된 내용을 요약했습니다.','Donor names and quantities are summarized from the supplied document.')}</p></details>
  <footer className="story-footer"><div className="story-sources">{museumStory.sources.map(s=><a key={s.url} href={s.url} target="_blank" rel="noreferrer">{t(s.name)}<ExternalLink className="size-4"/></a>)}</div><Button variant="secondary" onClick={onNext}><LayoutList/>{tt('다른 전시실','Other galleries')}</Button></footer>
 </section>;
}