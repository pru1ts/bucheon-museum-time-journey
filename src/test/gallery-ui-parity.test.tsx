import { cleanup, render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { educationExhibits, onggiExhibits } from '@/data/museum';
import { GalleryProvider } from '@/lib/gallery';

vi.mock('@tanstack/react-router', async (importOriginal) => {
 const actual = await importOriginal<typeof import('@tanstack/react-router')>();
 return { ...actual, Link: ({ children, className }: { children?: ReactNode; className?: string }) => <a href="/gallery-preview" className={className}>{children}</a> };
});
vi.mock('@/lib/experience', () => ({ useKioskSearch: () => ({}) }));
vi.mock('@/lib/i18n', () => ({
 useLang: () => ({ lang: 'ko', t: (value: { ko: string }) => value.ko, tt: (ko: string) => ko }),
}));
vi.mock('@/lib/education', async (importOriginal) => {
 const actual = await importOriginal<typeof import('@/lib/education')>();
 return { ...actual, useEducationPreferences: () => ({ favorites: [], toggle: () => {}, large: false, resize: () => {}, storageError: false }) };
});
vi.mock('@/components/education/PhotoGallery', () => ({
 PhotoGallery: ({ images }: { images: string[] }) => <div data-testid="gallery-photos" data-count={images.length} />,
}));

import { EducationMap } from '@/components/education/EducationMap';
import { EducationExhibitDetail } from '@/components/education/EducationViews';

afterEach(cleanup);

describe('Education and onggi UI parity', () => {
 it('uses one photo and the same detail navigation without an extra narration panel', () => {
  for (const [id, exhibit] of [['edu', educationExhibits[0]], ['onggi', onggiExhibits[0]]] as const) {
   if (!exhibit) throw new Error('Missing exhibit fixture');
   render(<GalleryProvider id={id}><EducationExhibitDetail exhibit={exhibit} /></GalleryProvider>);
   expect(screen.getByTestId('gallery-photos').getAttribute('data-count')).toBe('1');
   expect(screen.getByText('이전 전시')).toBeTruthy();
   expect(screen.getByText('다음 전시')).toBeTruthy();
   expect(screen.getByText('전체 전시 목록')).toBeTruthy();
   expect(screen.getByText('배치도와 전시 목록')).toBeTruthy();
   expect(screen.queryByText('코너 음성 해설')).toBeNull();
   cleanup();
  }
 });

 it('uses the same map canvas sizing and pin controls for both galleries', () => {
  for (const id of ['edu', 'onggi'] as const) {
   const { container } = render(<GalleryProvider id={id}><EducationMap /></GalleryProvider>);
   expect(container.querySelector('.education-map-scroll')).toBeTruthy();
   expect(container.querySelector('.education-map-canvas')).toBeTruthy();
   expect(container.querySelector('.onggi-map-canvas')).toBeNull();
   expect(container.querySelectorAll('.education-map-pin').length).toBeGreaterThan(0);
   cleanup();
  }
 });
});
