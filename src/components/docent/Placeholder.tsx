import type { ReactNode } from 'react';
import { ImageOff } from 'lucide-react';
import { useLang } from '@/lib/i18n';
export function Placeholder({label,className='',children}:{label:string;className?:string;children?:ReactNode}){const {tt}=useLang();return <div className={`placeholder-box ${className}`}><span className="placeholder-tag">{tt('교체 예정','To be replaced')}</span>{children??<ImageOff className="size-14" aria-hidden/>}<span className="px-5 text-center text-lg">{label}</span></div>;}
