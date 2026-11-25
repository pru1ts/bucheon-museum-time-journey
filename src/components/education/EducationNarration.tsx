import { useEffect, useRef } from 'react';
import { Volume2 } from 'lucide-react';
import { educationGallery } from '@/data/museum';
import { useLang } from '@/lib/i18n';
import { useExperience } from '@/lib/experience';

export function EducationNarration() {
 const {tt}=useLang();const {started,muted}=useExperience();const audio=useRef<HTMLAudioElement>(null);
 useEffect(()=>{const player=audio.current;if(!player)return;if(started)void player.play().catch(()=>{/* Native controls remain available when autoplay is blocked. */});return ()=>{player.pause();};},[started]);
 useEffect(()=>{if(audio.current)audio.current.muted=muted;},[muted]);
 return <section className="education-narration" aria-label={tt('교육전시실 음성 안내','Education Gallery narration')}><h2 className="flex items-center gap-2 text-xl font-bold"><Volume2/>{tt('교육전시실 음성 안내','Education Gallery narration')}</h2><audio ref={audio} controls preload="metadata" src={educationGallery.narration} aria-label={tt('음성 재생','Narration playback')}/><p className="education-audio-credit">Powered by ElevenLabs</p></section>;
}