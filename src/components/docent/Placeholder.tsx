import type { ReactNode } from 'react';
import type { SpotId } from '@/data/museum';
import { CollectionSilhouette } from './CollectionSilhouette';
import { useLang } from '@/lib/i18n';
export function Placeholder({label,className='',children,kind='onggi'}:{label:string;className?:string;children?:ReactNode;kind?:SpotId}){const {tt}=useLang();return <div className={`placeholder-box ${className}`} data-spot={kind}><span className="placeholder-tag">{tt('교체 예정','To be replaced')}</span>{children??<CollectionSilhouette kind={kind}/>}<span className="px-5 text-center text-lg">{label}</span></div>;}
