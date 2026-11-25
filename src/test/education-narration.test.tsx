import { cleanup, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { EducationNarration } from '@/components/education/EducationNarration';
import { educationGallery } from '@/data/museum';
vi.mock('@/lib/experience',()=>({useExperience:()=>({started:true,muted:false})}));
afterEach(()=>{cleanup();vi.restoreAllMocks();});
it('plays the uploaded education introduction and pauses on leaving',()=>{
 const play=vi.spyOn(HTMLMediaElement.prototype,'play').mockResolvedValue();const pause=vi.spyOn(HTMLMediaElement.prototype,'pause').mockImplementation(()=>{});
 const view=render(<EducationNarration/>);const player=view.getByLabelText('음성 재생');expect(player.getAttribute('src')).toBe(educationGallery.narration);expect(educationGallery.narration).toContain('/education-introduction.mp3');expect(play).toHaveBeenCalledOnce();view.unmount();expect(pause).toHaveBeenCalledOnce();
});