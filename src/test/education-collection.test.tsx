import { cleanup, fireEvent, render, screen } from '@testing-library/react';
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
vi.mock('@/components/education/EducationNarration', () => ({ EducationNarration: () => <div /> }));
vi.mock('@/components/education/EducationMap', () => ({ EducationMap: () => <div /> }));

import { EducationExplore, EducationExhibitDetail, EducationHub } from '@/components/education/EducationViews';

afterEach(cleanup);

const objectCards = () => screen.queryAllByText('유물 상세 보기').length;

describe('Featured collection placement', () => {
  it('shows the featured collection on the narration introduction page', () => {
    render(<EducationHub onNext={vi.fn()} />);
    expect(screen.getByText('대표소장품(3D)')).toBeTruthy();
    expect(objectCards()).toBe(educationObjects.length);
  });

  it('keeps the featured collection off every exhibit browsing page', () => {
    for (const exhibit of educationExhibits) {
      render(<EducationExhibitDetail exhibit={exhibit} />);
      expect(screen.queryByText('대표소장품(3D)')).toBeNull();
      expect(screen.queryByText('대표 소장품')).toBeNull();
      expect(screen.queryByText('교육전시실 대표 소장품')).toBeNull();
      expect(objectCards()).toBe(0);
      cleanup();
    }
  });

  it('shows only exhibit corners in the plain list, saved objects in favorites', () => {
    render(<EducationExplore view="list" />);
    expect(screen.getByText(/전시 코너/)).toBeTruthy();
    expect(objectCards()).toBe(0);
    cleanup();

    render(<EducationExplore view="favorites" />);
    expect(screen.getByRole('heading', { name: /저장한 유물/ })).toBeTruthy();
    cleanup();
  });

  it('still returns matching objects when a visitor searches', () => {
    render(<EducationExplore view="list" />);
    fireEvent.change(screen.getByPlaceholderText('전시 제목 또는 유물명 검색'), { target: { value: '대한지지' } });
    expect(screen.getByText(/검색 결과/)).toBeTruthy();
    expect(objectCards()).toBe(1);
  });
});
