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

  it('shows no current-location badge', () => {
    render(<DocentStart here={spots[0]!} onStart={vi.fn()} onPick={vi.fn()} />);
    expect(screen.queryByText('현재 위치')).toBeNull();
  });

  it('numbers galleries in order', () => {
    render(<DocentStart here={spots[0]!} onStart={vi.fn()} onPick={vi.fn()} />);
    expect(screen.getAllByText('01').map(e => e.closest('button')).find(b => b?.dataset['spot'])!).toHaveTextContent(spots[0]!.name.ko);
    expect(screen.getAllByText('06').map(e => e.closest('button')).find(b => b?.dataset['spot'])!).toHaveTextContent(spots[5]!.name.ko);
  });

  it('starts the gallery the visitor taps', () => {
    const onPick = vi.fn();
    render(<DocentStart here={spots[0]!} onStart={vi.fn()} onPick={onPick} />);
    fireEvent.click(screen.getByText('옹기전시실'));
    expect(onPick).toHaveBeenCalledWith('onggi');
  });
});
