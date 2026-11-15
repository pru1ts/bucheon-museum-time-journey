import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { useRouterState } from '@tanstack/react-router';
const Context = createContext({ kiosk:false, started:false, muted:false, start:()=>{}, toggleMute:()=>{} });
export function ExperienceProvider({children}:{children:ReactNode}) {
 const search = useRouterState({select:s=>s.location.search});
 const kiosk = 'kiosk' in search && search.kiosk === 1;
 const [started,setStarted] = useState(false);
 const [muted,setMuted] = useState(false);
 useEffect(()=>{document.documentElement.classList.toggle('kiosk',kiosk);return ()=>document.documentElement.classList.remove('kiosk');},[kiosk]);
 return <Context.Provider value={{kiosk,started,muted,start:()=>setStarted(true),toggleMute:()=>setMuted(m=>!m)}}>{children}</Context.Provider>;
}
export const useExperience = () => useContext(Context);
export function useKioskSearch(): {kiosk?:number} { const {kiosk}=useExperience(); return kiosk ? {kiosk:1} : {}; }
