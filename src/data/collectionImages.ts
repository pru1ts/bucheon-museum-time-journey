// Collection photos copied from the museum's online collection (bcmuseum.or.kr), keyed by collection id.
const files = import.meta.glob<{ url: string }>('../assets/collection/*.asset.json', { eager: true, import: 'default' });
export const collectionImages: Record<number, string> = Object.fromEntries(
  Object.entries(files).map(([path, a]) => [Number(path.match(/(\d+)\.asset\.json$/)![1]), a.url]),
);
