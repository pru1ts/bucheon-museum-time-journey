export function WaveDivider() {
  return <svg className="wave-divider" viewBox="0 0 1200 12" preserveAspectRatio="none" aria-hidden="true"><path d="M0 6 Q15 0 30 6 T60 6 T90 6 T120 6 T150 6 T180 6 T210 6 T240 6 T270 6 T300 6 T330 6 T360 6 T390 6 T420 6 T450 6 T480 6 T510 6 T540 6 T570 6 T600 6 T630 6 T660 6 T690 6 T720 6 T750 6 T780 6 T810 6 T840 6 T870 6 T900 6 T930 6 T960 6 T990 6 T1020 6 T1050 6 T1080 6 T1110 6 T1140 6 T1170 6 T1200 6"/></svg>;
}
export function PorcelainVine() {
  return <svg className="porcelain-vine" viewBox="0 0 100 140" aria-hidden="true"><path d="M92 8 C34 0 85 67 30 86 S16 132 6 134 M65 33 C30 8 22 35 65 33 M68 52 C94 20 99 51 68 52 M42 78 C6 53 9 83 42 78 M21 98 C51 76 55 106 21 98"/></svg>;
}
export function BlossomPetals() {
  return <div className="blossom-petals" aria-hidden="true">{[0,1,2,3].map(i => <span key={i} />)}</div>;
}