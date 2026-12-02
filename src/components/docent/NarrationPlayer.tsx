import { useEffect, useRef, useState } from 'react';
import { Play, Subtitles, Volume2, VolumeX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { captionDuration, type Lang } from '@/data/museum';
import { useLang } from '@/lib/i18n';
import { useExperience } from '@/lib/experience';
const EMPTY_CUES: number[] = [];
export const cueIndex = (cues: number[], time: number) => cues.reduce((found, cue, i) => cue <= time ? i : found, 0);
export function NarrationPlayer({subtitles,audioSrc,cues=EMPTY_CUES,nativeControls=false}:{subtitles:Record<Lang,string[]>;audioSrc?:string | undefined;cues?:number[];nativeControls?:boolean}) {
 const {lang,tt}=useLang(); const {started,start,muted,toggleMute}=useExperience();
 const renderedAudio=useRef<HTMLAudioElement|null>(null);
 const [captionLang,setCaptionLang]=useState<Lang>(lang);
 const [blocked,setBlocked]=useState(false);
 const lines=subtitles[captionLang];
 const [index,setIndex]=useState(0); const [failed,setFailed]=useState(false); const audio=useRef<HTMLAudioElement|null>(null);
 const lineKey=`${subtitles.ko.join('\n')}|${subtitles.en.join('\n')}`;
 useEffect(()=>{setIndex(0);setFailed(false);},[lineKey,audioSrc]);
 useEffect(()=>{
  if(!started||!audioSrc||failed)return;
  const player = nativeControls?renderedAudio.current:new Audio(audioSrc);if(!player)return;audio.current=player; player.muted=muted;
  let disposed=false;
  const sync=()=>{if(cues.length)setIndex(cueIndex(cues,player.currentTime));};
  let frame=0;
  const tick=()=>{sync();frame=requestAnimationFrame(tick);};
  frame=requestAnimationFrame(tick);
  const fail=()=>{if(!disposed)setFailed(true);}; player.addEventListener('timeupdate',sync);player.addEventListener('seeked',sync);player.addEventListener('error',fail);
  void player.play().catch(error=>{if(disposed)return;if(error instanceof DOMException&&error.name==='NotAllowedError')setBlocked(true);else fail();});
  return ()=>{disposed=true;cancelAnimationFrame(frame);player.pause();player.removeEventListener('timeupdate',sync);player.removeEventListener('seeked',sync);player.removeEventListener('error',fail);player.removeAttribute('src');player.load();audio.current=null;};
 },[audioSrc,started,failed,lineKey,cues,nativeControls]);
 useEffect(()=>{if(audio.current)audio.current.muted=muted;},[muted]);
 useEffect(()=>{
  if(!started||(audioSrc&&!failed)||index>=lines.length-1)return;
  const timer=setTimeout(()=>setIndex(i=>Math.min(i+1,lines.length-1)),captionDuration(lines[index]??'')*1000);
  return ()=>clearTimeout(timer);
 },[started,audioSrc,failed,index,lineKey,captionLang]);
 return <div className="narration"><div className="flex items-center justify-between gap-3"><span className="text-lg font-bold">{tt("자막","Captions")} <span className="font-normal">{index+1} / {lines.length}</span></span><Button variant="outline" size="icon" onClick={toggleMute} title={muted?tt('소리 켜기','Unmute'):tt('소리 끄기','Mute')} aria-label={muted?tt('소리 켜기','Unmute'):tt('소리 끄기','Mute')} aria-pressed={muted}>{muted?<VolumeX/>:<Volume2/>}</Button></div>{blocked&&!failed&&<Button className="mt-3 w-full" onClick={()=>{void audio.current?.play().then(()=>setBlocked(false)).catch(()=>setFailed(true));}}><Play/>{tt('음성 듣기','Play narration')}</Button>}<div className="caption-language" role="group" aria-label={tt('자막 언어','Caption language')}>{(['ko','en'] as const).map(l=><Button key={l} variant={captionLang===l?'default':'outline'} aria-pressed={captionLang===l} onClick={()=>setCaptionLang(l)}><Subtitles/>{l==='ko'?tt('한국어 자막','Korean captions'):tt('영어 자막','English captions')}</Button>)}</div><p className="caption" lang={captionLang} aria-live="polite" aria-atomic="true">{lines[index]}</p>{(!audioSrc||failed)&&<p className="text-lg text-muted-foreground">{tt('음성 · 교체 예정','Audio · To be replaced')}</p>}</div>;
}
