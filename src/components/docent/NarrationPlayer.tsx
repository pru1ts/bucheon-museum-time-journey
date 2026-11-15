import { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { captionDuration } from '@/data/museum';
import { useLang } from '@/lib/i18n';
import { useExperience } from '@/lib/experience';
const EMPTY_CUES: number[] = [];
export function NarrationPlayer({lines,audioSrc,cues=EMPTY_CUES}:{lines:string[];audioSrc?:string | undefined;cues?:number[]}) {
 const {tt}=useLang(); const {started,muted,toggleMute}=useExperience();
 const [index,setIndex]=useState(0); const [failed,setFailed]=useState(false); const audio=useRef<HTMLAudioElement|null>(null);
 const lineKey=lines.join('\n');
 useEffect(()=>{setIndex(0);setFailed(false);},[lineKey,audioSrc]);
 useEffect(()=>{
  if(!started||!audioSrc||failed)return;
  const player = new Audio(audioSrc); audio.current=player; player.muted=muted;
  const sync=()=>{if(cues.length)setIndex(Math.max(0,cues.reduce((found,c,i)=>c<=player.currentTime?i:found,0)));};
  const fail=()=>setFailed(true); player.addEventListener('timeupdate',sync);player.addEventListener('error',fail);
  void player.play().catch(fail);
  return ()=>{player.pause();player.removeEventListener('timeupdate',sync);player.removeEventListener('error',fail);player.removeAttribute('src');player.load();audio.current=null;};
 },[audioSrc,started,failed,lineKey,cues]);
 useEffect(()=>{if(audio.current)audio.current.muted=muted;},[muted]);
 useEffect(()=>{
  if(!started||(audioSrc&&!failed)||index>=lines.length-1)return;
  const timer=setTimeout(()=>setIndex(i=>Math.min(i+1,lines.length-1)),captionDuration(lines[index]??'')*1000);
  return ()=>clearTimeout(timer);
 },[started,audioSrc,failed,index,lineKey]);
 return <div className="narration"><div className="flex items-center justify-between gap-3"><span className="text-lg font-bold">{tt("자막","Captions")} <span className="font-normal">{index+1} / {lines.length}</span></span><Button variant="outline" size="icon" onClick={toggleMute} title={muted?tt('소리 켜기','Unmute'):tt('소리 끄기','Mute')} aria-label={muted?tt('소리 켜기','Unmute'):tt('소리 끄기','Mute')} aria-pressed={muted}>{muted?<VolumeX/>:<Volume2/>}</Button></div><p className="caption" aria-live="polite" aria-atomic="true">{lines[index]}</p>{(!audioSrc||failed)&&<p className="text-lg text-muted-foreground">{tt('음성 · 교체 예정','Audio · To be replaced')}</p>}</div>;
}
