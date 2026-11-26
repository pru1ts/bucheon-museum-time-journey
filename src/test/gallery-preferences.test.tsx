import { act, cleanup, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { GalleryProvider } from '@/lib/gallery';
import { useEducationPreferences } from '@/lib/education';
const wrapper=({children}:{children:ReactNode})=><GalleryProvider id="onggi">{children}</GalleryProvider>;
beforeEach(()=>localStorage.clear());
afterEach(cleanup);
it('synchronizes onggi favorites and reads them back on remount',()=>{
 const one=renderHook(useEducationPreferences,{wrapper});
 const two=renderHook(useEducationPreferences,{wrapper});
 act(()=>one.result.current.toggle(1118));
 expect(one.result.current.favorites).toEqual([1118]);expect(two.result.current.favorites).toEqual([1118]);
 one.unmount();
 const again=renderHook(useEducationPreferences,{wrapper});
 expect(again.result.current.favorites).toEqual([1118]);
 act(()=>again.result.current.toggle(1118));
 expect(two.result.current.favorites).toEqual([]);
});
it('does not modify education favorites or large text settings',()=>{
 localStorage.setItem('bucheon-education-favorites-v1','[1751]');
 localStorage.setItem('bucheon-education-large','0');
 const onggi=renderHook(useEducationPreferences,{wrapper});
 act(()=>{onggi.result.current.toggle(1115);onggi.result.current.resize();});
 expect(localStorage.getItem('bucheon-education-favorites-v1')).toBe('[1751]');
 expect(localStorage.getItem('bucheon-education-large')).toBe('0');
 expect(localStorage.getItem('bucheon-onggi-large')).toBe('1');
});
