import { expect, it } from 'vitest';
import { facilityDirectory } from '@/data/museum';
it('keeps the official Onggi facility numbers on their correct floors',()=>{
 expect(facilityDirectory[0]?.floors.map(f=>[f.floor,f.rooms.map(r=>[r.number,r.name.ko])])).toEqual([[1,[[1,'부천향토역사관'],[2,'매표소'],[3,'다목적실'],[4,'움찬배움터']]],[2,[[5,'기획전시실 1'],[6,'옹기 1전시실'],[7,'옹기 2전시실']]]]);
});
it('keeps the official Integrated Building facility numbers on their correct floors',()=>{
 expect(facilityDirectory[1]?.floors.map(f=>[f.floor,f.rooms.map(r=>[r.number,r.name.ko])])).toEqual([[1,[[1,'어울림강당'],[2,'기획전시실 2'],[3,'도담도담 배움터'],[4,'라온휴게공간'],[5,'유아휴게실']]],[2,[[6,'유럽자기 전시실'],[7,'교육전시실'],[8,'수석전시실'],[9,'가온누리배움터'],[10,'사무실']]]]);
});