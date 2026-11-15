import type { ReactNode } from 'react';
import { useLang } from '@/lib/i18n';
import { Silhouette, type SilhouetteShape } from './Silhouette';
export function Placeholder({label,className='',children,shape='jar'}:{label:string;className?:string;children?:ReactNode;shape?:SilhouetteShape}){const {tt}=useLang();return <div className={`placeholder-box ${className}`}><span className="placeholder-tag">{tt('교체 예정','To be replaced')}</span>{children??<Silhouette shape={shape}/>}<span className="px-5 text-center text-lg">{label}</span></div>;}
