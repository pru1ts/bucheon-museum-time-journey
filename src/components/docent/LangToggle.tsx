import { Languages } from 'lucide-react';
import { useLang } from '@/lib/i18n';
import { Button } from '@/components/ui/button';
export function LangToggle(){const {lang,setLang,tt}=useLang();return <div role="group" aria-label={tt('언어','Language')} className="language-toggle"><Languages aria-hidden className="size-6"/>{(['ko','en'] as const).map(l=><Button key={l} variant={lang===l?'default':'ghost'} aria-pressed={lang===l} onClick={()=>setLang(l)}>{tt(l==='ko'?'한국어':'English',l==='ko'?'한국어':'English')}</Button>)}</div>;}
