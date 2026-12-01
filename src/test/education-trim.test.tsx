import { cleanup, render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, expect, it, vi } from 'vitest';

import { educationExhibits, educationObjects } from '@/data/museum';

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
vi.mock('@/components/education/ObjectModelViewer', () => ({ ObjectModelViewer: () => <div data-testid="object-model-viewer" /> }));
vi.mock('@/components/education/EducationNarration', () => ({ EducationNarration: () => <div /> }));
vi.mock('@/components/education/EducationMap', () => ({ EducationMap: () => <div /> }));

import { EducationTools } from '@/components/education/EducationFrame';
import { EducationExplore, EducationExhibitDetail, EducationObjectDetail } from '@/components/education/EducationViews';

afterEach(cleanup);

const externalLinks = () => document.querySelectorAll('a[target="_blank"]').length;

describe('Education gallery trimming', () => {
  it('keeps only favorites and large text in the top visitor tools', () => {
    render(<EducationTools />);
    expect(screen.getByText('즐겨찾기')).toBeTruthy();
    expect(screen.getByText('큰 글씨')).toBeTruthy();
    expect(screen.queryByText('전체 전시')).toBeNull();
  });

  it('shows no official exhibit information link on any exhibit page', () => {
    for (const exhibit of educationExhibits) {
      render(<EducationExhibitDetail exhibit={exhibit} />);
      expect(screen.queryByText('박물관 공식 전시 안내')).toBeNull();
      expect(externalLinks()).toBe(0);
      cleanup();
    }
  });

  it('shows no official link on the map view or an object page', () => {
    render(<EducationExplore view="map" />);
    expect(screen.queryByText('공식 전시 안내')).toBeNull();
    expect(externalLinks()).toBe(0);
    cleanup();

    const object = educationObjects[0];
    expect(object).toBeTruthy();
    if (object) {
      render(<EducationObjectDetail object={object} />);
      expect(screen.queryByText('박물관 소장품 원문')).toBeNull();
      expect(externalLinks()).toBe(0);
    }
  });
});
