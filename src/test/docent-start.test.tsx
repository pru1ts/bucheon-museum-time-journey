import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { spots } from '@/data/museum';
import { DocentStart } from '@/components/docent/DocentStart';

vi.mock('@/lib/i18n', () => ({
  useLang: () => ({ lang: 'ko', setLang: () => {}, t: (v: { ko: string }) => v.ko, tt: (ko: string) => ko }),
}));

afterEach(cleanup);

describe('Docent start screen', () => {
  it('lists every gallery instead of only the current location', () => {
    render(<DocentStart here={spots[0]!} onStart={vi.fn()} onPick={vi.fn()} />);
    for (const s of spots) expect(screen.getAllByText(s.name.ko).length).toBeGreaterThan(0);
  });

  it('marks only one gallery as the current location', () => {
    render(<DocentStart here={spots[0]!} onStart={vi.fn()} onPick={vi.fn()} />);
    expect(screen.getAllByText('현재 위치')).toHaveLength(1);
  });

  it('marks the first gallery as current when the visit starts there', () => {
    render(<DocentStart here={spots[0]!} onStart={vi.fn()} onPick={vi.fn()} />);
    expect(screen.getByText('현재 위치').closest('button')).toHaveTextContent(spots[0]!.name.ko);
  });

  it('starts the gallery the visitor taps', () => {
    const onPick = vi.fn();
    render(<DocentStart here={spots[0]!} onStart={vi.fn()} onPick={onPick} />);
    fireEvent.click(screen.getByText('옹기전시실'));
    expect(onPick).toHaveBeenCalledWith('onggi');
  });
});
