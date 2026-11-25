// Collection photos copied from the museum's online collection (bcmuseum.or.kr), keyed by collection id.
const files = import.meta.glob<{ url: string }>('../assets/collection/*.asset.json', { eager: true, import: 'default' });
export const collectionImages: Record<number, string> = Object.fromEntries(
  Object.entries(files).flatMap(([path, a]) => {const id=path.match(/(\d+)\.asset\.json$/)?.[1];return id?[[Number(id),a.url]]:[];}),
);
