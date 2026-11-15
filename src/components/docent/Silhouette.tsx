import type { SpotId } from '@/data/museum';
export type SilhouetteShape='jar'|'stone'|'cup'|'book'|'pottery';
export const spotShape:Record<SpotId,SilhouetteShape>={hall:'pottery',edu:'book',onggi:'jar',stone:'stone',porcelain:'cup',story:'jar'};
const paths:Record<SilhouetteShape,string>={
 jar:'M38 14h44v8c0 4-4 6-4 10 18 8 28 24 28 42 0 22-14 36-24 40H38c-10-4-24-18-24-40 0-18 10-34 28-42 0-4-4-6-4-10z',
 stone:'M22 96c-8-10-6-26 4-36 6-6 4-18 14-26 10-8 22-4 30 2 10 6 24 4 32 16 8 12 4 26 0 34-4 10-10 14-20 14H34c-6 0-10-2-12-4z',
 cup:'M20 40h70v22c0 20-16 34-35 34S20 82 20 62zM90 48c12 0 16 8 14 14s-8 10-16 10v-8c4 0 8-2 8-5s-2-5-6-5zM14 100h82v6H14z',
 book:'M14 24c14-4 30-2 46 8 16-10 32-12 46-8v76c-14-4-30-2-46 8-16-10-32-12-46-8zM58 34v66h4V34z',
 pottery:'M44 16h32v6c-2 2-4 4-4 8 16 6 24 20 24 36 0 14-6 26-14 34l-6 10H44l-6-10c-8-8-14-20-14-34 0-16 8-30 24-36 0-4-2-6-4-8z',
};
export function Silhouette({shape}:{shape:SilhouetteShape}){return <svg viewBox="0 0 120 120" className="silhouette" aria-hidden><path d={paths[shape]} fill="currentColor"/></svg>;}
