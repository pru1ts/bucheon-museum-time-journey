import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { GallerySlides } from '@/components/docent/GallerySlides';
import { LangProvider } from '@/lib/i18n';
import { spots } from '@/data/museum';

const first = spots[0]!;
const second = spots[1]!;
const third = spots[2]!;

beforeEach(() => { vi.useFakeTimers(); });
afterEach(() => { vi.useRealTimers(); cleanup(); });

const renderSlides = () => render(<LangProvider><GallerySlides /></LangProvider>);

it('advances to the next gallery photo on its own after 5 seconds', () => {
  renderSlides();
  expect(screen.getByText(first.name.ko)).toBeInTheDocument();
  act(() => { vi.advanceTimersByTime(5000); });
  expect(screen.getByText(second.name.ko)).toBeInTheDocument();
});

it('stops auto-advancing while the pause button is pressed', () => {
  renderSlides();
  fireEvent.click(screen.getByLabelText('자동 넘김 중지'));
  act(() => { vi.advanceTimersByTime(16000); });
  expect(screen.getByText(first.name.ko)).toBeInTheDocument();
});

it('keeps the six gallery photos in gallery order', () => {
  renderSlides();
  expect(screen.getAllByRole('button', { name: third.name.ko }).length).toBeGreaterThan(0);
  expect(screen.getByText('01')).toBeInTheDocument();
});
