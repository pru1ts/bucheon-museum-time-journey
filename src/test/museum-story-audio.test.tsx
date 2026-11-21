import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MuseumStory } from '@/components/docent/MuseumStory';
import { museumStory } from '@/data/museum';

vi.mock('@/lib/i18n',()=>({useLang:()=>({t:(value:{ko:string})=>value.ko,tt:(ko:string)=>ko})}));
vi.mock('@/lib/experience',()=>({useExperience:()=>({muted:false})}));
afterEach(()=>{cleanup();vi.restoreAllMocks();});

function setup(){
 const players:HTMLMediaElement[]=[];
 const factory=vi.fn();
 vi.spyOn(HTMLMediaElement.prototype,'play').mockImplementation(function(this:HTMLMediaElement){players.push(this);factory(this.getAttribute('src'));return Promise.resolve();});
 const pause=vi.spyOn(HTMLMediaElement.prototype,'pause').mockImplementation(()=>{});
 vi.spyOn(HTMLMediaElement.prototype,'load').mockImplementation(()=>{});
 const view=render(<MuseumStory onNext={vi.fn()}/>);
 return {players,factory,view,pause};
}
describe('Story picture narration',()=>{
 it('waits for activation, then starts recording 1 from the first picture even if browsing ahead',()=>{
  const {factory}=setup();
  fireEvent.click(screen.getByRole('button',{name:'다음 이야기'}));
  expect(factory).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button',{name:'음성 해설'}));
  expect(factory).toHaveBeenCalledExactlyOnceWith(museumStory.videos[0]);
 });
 it('plays 2 and 3 on picture changes and stops each previous recording',()=>{
  const {pause,factory}=setup();
  fireEvent.click(screen.getByRole('button',{name:'음성 해설'}));
  fireEvent.click(screen.getByRole('button',{name:'다음 이야기'}));
  expect(factory).toHaveBeenNthCalledWith(2,museumStory.videos[1]);
  expect(pause).toHaveBeenCalledTimes(1);
  fireEvent.click(screen.getByRole('button',{name:'다음 이야기'}));
  expect(factory).toHaveBeenNthCalledWith(3,museumStory.videos[2]);
  expect(pause).toHaveBeenCalledTimes(2);
 });
 it('restarts the matching recording when going back',()=>{
  const {factory}=setup();
  fireEvent.click(screen.getByRole('button',{name:'음성 해설'}));
  fireEvent.click(screen.getByRole('button',{name:'다음 이야기'}));
  fireEvent.click(screen.getByRole('button',{name:'이전 이야기'}));
  expect(factory).toHaveBeenNthCalledWith(3,museumStory.videos[0]);
 });
 it('stops when turned off, does not play on further browsing, and cleans up on leaving',()=>{
  const {pause,factory,view}=setup();
  fireEvent.click(screen.getByRole('button',{name:'음성 해설'}));
  fireEvent.click(screen.getByRole('button',{name:'음성 해설 끄기'}));
  expect(pause).toHaveBeenCalledTimes(1);
  fireEvent.click(screen.getByRole('button',{name:'다음 이야기'}));
  expect(factory).toHaveBeenCalledTimes(1);
  fireEvent.click(screen.getByRole('button',{name:'음성 해설'}));
  view.unmount();
  expect(pause).toHaveBeenCalledTimes(2);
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