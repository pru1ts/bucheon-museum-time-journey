import { useEffect, useRef, useState } from 'react';
import { Clock, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { IDLE_SECONDS, IDLE_COUNTDOWN_SECONDS } from '@/data/museum';
import { useExperience } from '@/lib/experience';
import { useLang } from '@/lib/i18n';
export function KioskIdleGuard({onReset}:{onReset:()=>void}) {
 const {kiosk}=useExperience();const {tt}=useLang();const [remaining,setRemaining]=useState<number|null>(null); const last=useRef(0);const reset=useRef(onReset);reset.current=onReset;
 const resume=()=>{last.current=Date.now();setRemaining(null);};
 useEffect(()=>{
  if(!kiosk)return;last.current=Date.now();
  const activity=()=>{last.current=Date.now();setRemaining(null);};
  const events=['pointerdown','pointermove','keydown','wheel']; events.forEach(e=>window.addEventListener(e,activity));
  const prevent=(e:Event)=>e.preventDefault();const touch=(e:TouchEvent)=>{if(e.touches.length>1)e.preventDefault();};
  document.addEventListener('contextmenu',prevent);document.addEventListener('selectstart',prevent);document.addEventListener('touchstart',touch,{passive:false});
  const timer=setInterval(()=>{const seconds=(Date.now()-last.current)/1000;if(seconds>=IDLE_SECONDS+IDLE_COUNTDOWN_SECONDS){last.current=Date.now();setRemaining(null);reset.current();}else if(seconds>=IDLE_SECONDS)setRemaining(Math.ceil(IDLE_SECONDS+IDLE_COUNTDOWN_SECONDS-seconds));},250);
  return ()=>{clearInterval(timer);events.forEach(e=>window.removeEventListener(e,activity));document.removeEventListener('contextmenu',prevent);document.removeEventListener('selectstart',prevent);document.removeEventListener('touchstart',touch);};
 },[kiosk]);
 if(remaining===null)return null;
 return <div className="idle-overlay"><section role="alertdialog" aria-modal="true" aria-labelledby="idle-title" className="idle-dialog"><Clock className="mx-auto size-14 text-primary"/><h2 id="idle-title" className="mt-4 text-3xl">{tt('계속 보시겠어요?','Would you like to continue?')}</h2><p className="my-5">{tt(`${remaining}초 뒤 처음 화면으로 돌아갑니다.`,`Returning home in ${remaining} seconds.`)}</p><Button autoFocus onClick={resume}><ArrowRight/>{tt('계속 보기','Continue')}</Button></section></div>;
}
