import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { L10n, Lang } from '@/data/museum';
const Ctx=createContext<{lang:Lang;setLang:(l:Lang)=>void}>({lang:'ko',setLang:()=>{}});
export function LangProvider({children}:{children:ReactNode}){
 const [lang,setLangState]=useState<Lang>('ko');
 useEffect(()=>{const query=new URLSearchParams(window.location.search).get('lang');const stored=localStorage.getItem('lang');const value=query??stored;if(value==='en'||value==='ko')setLangState(value);},[]);
 useEffect(()=>{document.documentElement.lang=lang;},[lang]);
 const setLang=(l:Lang)=>{setLangState(l);localStorage.setItem('lang',l);};
 return <Ctx.Provider value={{lang,setLang}}>{children}</Ctx.Provider>;
}
export function useLang(){const {lang,setLang}=useContext(Ctx);return {lang,setLang,t:(v:L10n)=>v[lang],tt:(ko:string,en:string)=>lang==='ko'?ko:en};}
