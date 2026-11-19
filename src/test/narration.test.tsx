import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { NarrationPlayer, cueIndex } from '@/components/docent/NarrationPlayer';

vi.mock('@/lib/experience', () => ({ useExperience: () => ({ started: true, muted: false, toggleMute: vi.fn() }) }));
vi.mock('@/lib/i18n', () => ({ useLang: () => ({ lang: 'ko', tt: (ko: string) => ko }) }));
afterEach(() => { cleanup(); vi.useRealTimers(); vi.unstubAllGlobals(); });

describe('Narration lifecycle', () => {
  it('automatically advances a twelve-character caption after two seconds at six characters per second', () => {
    vi.useFakeTimers();
    render(<NarrationPlayer subtitles={{ko:['가나다라마바사아자차카타', '두 번째 문장'],en:['First line', 'Second line']}} />);
    act(() => { vi.advanceTimersByTime(1999); });
    expect(screen.getByText('가나다라마바사아자차카타')).toBeInTheDocument();
    act(() => { vi.advanceTimersByTime(1); });
    expect(screen.getByText('두 번째 문장')).toBeInTheDocument();
    expect(screen.queryByText('가나다라마바사아자차카타')).not.toBeInTheDocument();
  });
  it('stops the pending caption timer immediately when leaving the screen', () => {
    vi.useFakeTimers();
    const view = render(<NarrationPlayer subtitles={{ko:['가나다라마바사아자차카타', '두 번째 문장'],en:['First line', 'Second line']}} />);
    expect(vi.getTimerCount()).toBe(1);
    view.unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});
describe('Recorded hall narration', () => {
 it('switches subtitle languages at the same playback position without restarting audio', () => {
  const player = Object.assign(new EventTarget(), { currentTime: 0, muted: false, play: vi.fn().mockResolvedValue(undefined), pause: vi.fn(), removeAttribute: vi.fn(), load: vi.fn() });
  const factory=vi.fn(function(){return player;}); vi.stubGlobal('Audio',factory);
  const view=render(<NarrationPlayer subtitles={{ko:['도입','두 번째 대사'],en:['Introduction','Second spoken line']}} audioSrc="/recorded.mp3" cues={[0,4.3]}/>);
  act(()=>{player.currentTime=4.3;player.dispatchEvent(new Event('timeupdate'));});
  expect(screen.getByText('두 번째 대사')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button',{name:'영어 자막'}));
  expect(screen.getByText('Second spoken line')).toBeInTheDocument();
  expect(player.currentTime).toBe(4.3); expect(factory).toHaveBeenCalledTimes(1); expect(player.play).toHaveBeenCalledTimes(1);
  view.unmount(); expect(player.pause).toHaveBeenCalledTimes(1);
 });
 it('selects the recorded cue exactly at its boundary, including seeking backwards',()=>{
  expect(cueIndex([0,4.3,9.76],4.299)).toBe(0);
  expect(cueIndex([0,4.3,9.76],4.3)).toBe(1);
  expect(cueIndex([0,4.3,9.76],9.76)).toBe(2);
  expect(cueIndex([0,4.3,9.76],0)).toBe(0);
 });
});
