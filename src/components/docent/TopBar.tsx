import { Link, useRouterState } from '@tanstack/react-router';
import { House } from 'lucide-react';
import { LangToggle } from './LangToggle';
import { QrImage } from './QrImage';
import { useLang } from '@/lib/i18n';
import { useExperience, useKioskSearch } from '@/lib/experience';
import { museum } from '@/data/museum';
import { Button } from '@/components/ui/button';
export function TopBar() {
 const {tt,t,lang}=useLang();const {kiosk}=useExperience();const search=useKioskSearch();
 const location=useRouterState({select:s=>s.location});
 const params=new URLSearchParams();Object.entries(location.search).forEach(([k,v])=>{if(k!=='kiosk'&&v!==undefined)params.set(k,String(v));});params.set('lang',lang);
 return <header className="topbar"><div className="flex items-center gap-4"><Button asChild variant="outline" size="icon"><Link to="/" search={search} aria-label={tt('홈','Home')}><House/></Link></Button><div className="brand-label"><span className="font-bold text-primary">{t(museum.serviceName)}</span><span className="text-lg text-muted-foreground">{t(museum.name)}</span></div></div><div className="flex items-center gap-5">{kiosk&&<div className="handoff"><QrImage path={`${location.pathname}?${params}`} size={88} alt={tt('내 휴대폰으로 이어보기 QR','Continue on your phone QR')}/><span>{tt('내 휴대폰으로','Continue on')}<br/>{tt('이어보기','your phone')}</span></div>}<LangToggle/></div></header>;
}
