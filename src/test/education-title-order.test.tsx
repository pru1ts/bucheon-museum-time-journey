import { cleanup, render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, expect, it, vi } from 'vitest';

import { educationExhibits } from '@/data/museum';

vi.mock('@tanstack/react-router', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@tanstack/react-router')>();
  return {
    ...actual,
    Link: ({ children }: { children?: ReactNode }) => <a href="/education/preview">{children}</a>,
  };
});
vi.mock('@/lib/experience', () => ({
  useExperience: () => ({ started: true, muted: false }),
  useKioskSearch: () => ({}),
}));
vi.mock('@/lib/i18n', () => ({
  useLang: () => ({ lang: 'ko', setLang: () => {}, t: (v: { ko: string }) => v.ko, tt: (ko: string) => ko }),
}));
vi.mock('@/lib/education', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/education')>();
  return {
    ...actual,
    useEducationPreferences: () => ({ favorites: [], toggle: () => {}, large: false, resize: () => {}, storageError: false }),
  };
});
vi.mock('@/components/education/PhotoGallery', () => ({ PhotoGallery: () => <div /> }));
vi.mock('@/components/education/EducationNarration', () => ({ EducationNarration: () => <div /> }));
vi.mock('@/components/education/EducationMap', () => ({ EducationMap: () => <div /> }));

import { EducationExhibitDetail } from '@/components/education/EducationViews';

afterEach(cleanup);

describe('Education exhibit page layout', () => {
  it('gives every numbered exhibit title the compact title class', () => {
    for (const exhibit of educationExhibits) {
      render(<EducationExhibitDetail exhibit={exhibit} />);
      const title = screen.getByRole('heading', { level: 1 });
      expect(title.className).toContain('education-exhibit-title');
      expect(title.textContent).toMatch(/^0?\d+\./);
      cleanup();
    }
  });

  it('places the map and exhibit list button below the all exhibit list button', () => {
    const first = educationExhibits[0];
    if (!first) throw new Error('no exhibits supplied');
    render(<EducationExhibitDetail exhibit={first} />);
    const all = screen.getByText('전체 전시 목록');
    const map = screen.getByText('배치도와 전시 목록');
    const position = (node: HTMLElement) =>
      (node.closest('a') ?? node).compareDocumentPosition(map.closest('a') ?? map);
    // map link must come after the all-list link in document order
    expect(position(all) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    // and must no longer sit inside the title column above the photos
    expect(map.closest('.split-layout')).toBeNull();
  });
});
