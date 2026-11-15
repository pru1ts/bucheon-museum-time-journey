import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { NarrationPlayer } from '@/components/docent/NarrationPlayer';

vi.mock('@/lib/experience', () => ({ useExperience: () => ({ started: true, muted: false, toggleMute: vi.fn() }) }));
vi.mock('@/lib/i18n', () => ({ useLang: () => ({ tt: (ko: string) => ko }) }));
afterEach(() => { cleanup(); vi.useRealTimers(); });

describe('Narration lifecycle', () => {
  it('automatically advances a twelve-character caption after two seconds at six characters per second', () => {
    vi.useFakeTimers();
    render(<NarrationPlayer lines={['가나다라마바사아자차카타', '두 번째 문장']} />);
    act(() => { vi.advanceTimersByTime(1999); });
    expect(screen.getByText('가나다라마바사아자차카타')).toBeInTheDocument();
    act(() => { vi.advanceTimersByTime(1); });
    expect(screen.getByText('두 번째 문장')).toBeInTheDocument();
    expect(screen.queryByText('가나다라마바사아자차카타')).not.toBeInTheDocument();
  });
  it('stops the pending caption timer immediately when leaving the screen', () => {
    vi.useFakeTimers();
    const view = render(<NarrationPlayer lines={['가나다라마바사아자차카타', '두 번째 문장']} />);
    expect(vi.getTimerCount()).toBe(1);
    view.unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});