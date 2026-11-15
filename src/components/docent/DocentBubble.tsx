import { UserRound } from 'lucide-react';
import { useLang } from '@/lib/i18n';
export function DocentBubble({text}:{text:string}){const {tt}=useLang();return <div className="flex items-start gap-4"><div className="flex shrink-0 flex-col items-center gap-2"><div className="docent-avatar" aria-label={tt('가상 도슨트 아바타 교체 예정','Fictional docent avatar to be replaced')}><UserRound className="size-8"/></div><span className="seal-badge">{tt('도슨트','Docent')}</span><span className="text-lg text-muted-foreground">{tt('교체 예정','Placeholder')}</span></div><p className="docent-bubble">{text}</p></div>;}
