import type { Silhouette } from './Placeholder';
const d: Record<Silhouette, string> = {
 jar: 'M38 14h24v8c14 6 22 20 22 36 0 18-12 30-34 30S16 76 16 58c0-16 8-30 22-36z',
 stone: 'M20 80c-6-14 2-26 10-34 6-6 4-18 14-24 10-6 22 2 26 12 4 8 14 12 14 24 0 14-8 22-20 24H32z',
 cup: 'M18 30h56v8c0 22-12 36-28 36S18 60 18 38zM26 80h40v6H26z',
 book: 'M14 22c12-4 24-2 34 6 10-8 22-10 34-6v58c-12-4-24-2-34 6-10-8-22-10-34-6z',
 pottery: 'M30 14h36l-4 10c12 8 18 22 16 38-2 14-12 24-30 24S20 76 18 62c-2-16 4-30 16-38z',
};
export function Silhouettes({ kind }: { kind: Silhouette }) { return <svg viewBox="0 0 96 96"><path d={d[kind]} /></svg>; }
