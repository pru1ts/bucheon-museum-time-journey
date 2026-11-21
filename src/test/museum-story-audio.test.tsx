import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MuseumStory } from '@/components/docent/MuseumStory';
import { museumStory } from '@/data/museum';

vi.mock('@/lib/i18n',()=>({useLang:()=>({t:(value:{ko:string})=>value.ko,tt:(ko:string)=>ko})}));
vi.mock('@/lib/experience',()=>({useExperience:()=>({muted:false})}));
afterEach(()=>{cleanup();vi.unstubAllGlobals();});

function setup(){
 const players:(EventTarget & {src:string;play:ReturnType<typeof vi.fn>;pause:ReturnType<typeof vi.fn>})[]=[];
 const factory=vi.fn(function(src:string){
  const player=Object.assign(new EventTarget(),{src,muted:false,play:vi.fn().mockResolvedValue(undefined),pause:vi.fn(),removeAttribute:vi.fn(),load:vi.fn()});
  players.push(player);return player;
 });
 vi.stubGlobal('Audio',factory);
 const view=render(<MuseumStory onNext={vi.fn()}/>);
 return {players,factory,view};
}
describe('Story picture narration',()=>{
 it('waits for activation, then starts recording 1 from the first picture even if browsing ahead',()=>{
  const {factory,players}=setup();
  fireEvent.click(screen.getByRole('button',{name:'다음 이야기'}));
  expect(factory).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button',{name:'음성 해설'}));
  expect(factory).toHaveBeenCalledExactlyOnceWith(museumStory.narration.tracks[0]);
  expect(players[0]?.play).toHaveBeenCalledTimes(1);
 });
 it('plays 2 and 3 on picture changes and stops each previous recording',()=>{
  const {players,factory}=setup();
  fireEvent.click(screen.getByRole('button',{name:'음성 해설'}));
  fireEvent.click(screen.getByRole('button',{name:'다음 이야기'}));
  expect(factory).toHaveBeenNthCalledWith(2,museumStory.narration.tracks[1]);
  expect(players[0]?.pause).toHaveBeenCalledTimes(1);
  fireEvent.click(screen.getByRole('button',{name:'다음 이야기'}));
  expect(factory).toHaveBeenNthCalledWith(3,museumStory.narration.tracks[2]);
  expect(players[1]?.pause).toHaveBeenCalledTimes(1);
  expect(players[2]?.play).toHaveBeenCalledTimes(1);
 });
 it('restarts the matching recording when going back',()=>{
  const {factory}=setup();
  fireEvent.click(screen.getByRole('button',{name:'음성 해설'}));
  fireEvent.click(screen.getByRole('button',{name:'다음 이야기'}));
  fireEvent.click(screen.getByRole('button',{name:'이전 이야기'}));
  expect(factory).toHaveBeenNthCalledWith(3,museumStory.narration.tracks[0]);
 });
 it('stops when turned off, does not play on further browsing, and cleans up on leaving',()=>{
  const {players,factory,view}=setup();
  fireEvent.click(screen.getByRole('button',{name:'음성 해설'}));
  fireEvent.click(screen.getByRole('button',{name:'음성 해설 끄기'}));
  expect(players[0]?.pause).toHaveBeenCalledTimes(1);
  fireEvent.click(screen.getByRole('button',{name:'다음 이야기'}));
  expect(factory).toHaveBeenCalledTimes(1);
  fireEvent.click(screen.getByRole('button',{name:'음성 해설'}));
  view.unmount();
  expect(players[1]?.pause).toHaveBeenCalledTimes(1);
 });
 it('reports media errors without starting another recording',()=>{
  const {players}=setup();
  fireEvent.click(screen.getByRole('button',{name:'음성 해설'}));
  const active=players[0];
  if(!active)throw new Error('Expected active recording');
  act(()=>active.dispatchEvent(new Event('error')));
  expect(screen.getByRole('alert')).toBeInTheDocument();
 });
});