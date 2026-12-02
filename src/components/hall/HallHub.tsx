import { GalleryHub } from '@/components/gallery/GalleryHub';

export function HallHub({ onNext }: { onNext: () => void }) {
  return <GalleryHub spotId="hall" onNext={onNext} />;
}
