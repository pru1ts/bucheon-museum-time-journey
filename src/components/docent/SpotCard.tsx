import { Landmark, GraduationCap, Amphora, Gem, Coffee, HandHeart, ChevronRight, type LucideIcon } from 'lucide-react';
import { buildings, type Spot, type SpotId } from '@/data/museum';
import { useLang } from '@/lib/i18n';
import { Button } from '@/components/ui/button';
export const spotIcons:Record<SpotId,LucideIcon>={hall:Landmark,edu:GraduationCap,onggi:Amphora,stone:Gem,porcelain:Coffee,story:HandHeart};
export function SpotCard({spot,onClick,active}:{spot:Spot;onClick?:()=>void;active?:boolean}){const {t,tt}=useLang();const Icon=spotIcons[spot.id];return <Button variant="outline" data-spot={spot.id} onClick={onClick} disabled={spot.closed} className={`spot-card ${active?'spot-active':''}`}><span className="spot-badge"><Icon className="size-7"/></span><span className="flex-1"><span className="block font-bold">{t(spot.name)}</span><span className="block text-lg font-normal text-muted-foreground">{spot.closed?tt('현재 관람 불가','Currently unavailable'):spot.building?`${t(buildings[spot.building])} · ${spot.floor}${tt('층','F')}`:tt('에필로그','Epilogue')}</span></span><ChevronRight/></Button>;}
