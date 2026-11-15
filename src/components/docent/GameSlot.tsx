import type { ReactNode } from 'react';
import { Gamepad2, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLang } from '@/lib/i18n';
import { CollectionSilhouette } from './CollectionSilhouette';
export function GameSlot({onComplete,children}:{onComplete:()=>void;children?:ReactNode}) {
 const {tt}=useLang();
  return <div className="game-slot">{children??<><span className="placeholder-tag">{tt('교체 예정','To be replaced')}</span><CollectionSilhouette/><h1 className="flex items-center justify-center gap-3 text-center text-3xl"><Gamepad2/>{tt('어트랙션 게임 삽입 예정','Attraction game to be added')}</h1><Button onClick={onComplete} variant="outline"><Check/>{tt('체험 종료(임시)','End experience (temporary)')}</Button></>}</div>;
}
