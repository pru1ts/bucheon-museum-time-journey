import { useEffect, useState } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import * as Dialog from '@radix-ui/react-dialog';
import { ChevronLeft, ChevronRight, ZoomIn, ZoomOut, RotateCcw, X, ImageIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLang } from '@/lib/i18n';

export function PhotoGallery({images,label}:{images:string[];label:string}) {
 const {tt}=useLang();const [viewport,api]=useEmblaCarousel({loop:false});
 const [index,setIndex]=useState(0);const [open,setOpen]=useState(false);const [zoom,setZoom]=useState(1);
 useEffect(()=>{if(!api)return;const update=()=>setIndex(api.selectedScrollSnap());api.on('select',update);api.on('reInit',update);return ()=>{api.off('select',update);api.off('reInit',update);};},[api]);
 const change=(n:number)=>{setIndex(n);api?.scrollTo(n);setZoom(1);};
 if(!images.length)return <div className="education-photo-empty"><ImageIcon aria-hidden="true"/><span>{tt('이미지 준비 중','Image pending')}</span></div>;
 return <div className="education-gallery">
  <div className="education-photo-viewport" ref={viewport}><div className="education-photo-track">{images.map((src,i)=><div className="education-photo-slide" key={src}><Button variant="ghost" className="education-photo-button" onClick={()=>{setIndex(i);setZoom(1);setOpen(true);}} aria-label={`${label} · ${tt('사진 확대','Enlarge photo')} ${i+1}`}><img src={src} alt={`${label} ${i+1}`} loading={i===0?'eager':'lazy'}/></Button></div>)}</div></div>
  {images.length>1&&<div className="education-photo-tools"><Button variant="outline" size="icon" disabled={index===0} onClick={()=>change(index-1)} aria-label={tt('이전 사진','Previous photo')}><ChevronLeft/></Button><span aria-live="polite">{index+1} / {images.length}</span><Button variant="outline" size="icon" disabled={index===images.length-1} onClick={()=>change(index+1)} aria-label={tt('다음 사진','Next photo')}><ChevronRight/></Button></div>}
  <Dialog.Root open={open} onOpenChange={setOpen}><Dialog.Portal><Dialog.Overlay className="education-lightbox-overlay"/><Dialog.Content className="education-lightbox" aria-describedby={undefined}><div className="education-lightbox-heading"><Dialog.Title>{label}</Dialog.Title><Dialog.Close asChild><Button variant="outline" size="icon" aria-label={tt('닫기','Close')}><X/></Button></Dialog.Close></div><div className="education-zoom-area"><img src={images[index]} alt={`${label} ${index+1}`} data-zoom={zoom}/></div><div className="education-photo-tools">{images.length>1&&<Button variant="outline" size="icon" disabled={index===0} onClick={()=>change(index-1)} aria-label={tt('이전 사진','Previous photo')}><ChevronLeft/></Button>}<Button variant="outline" size="icon" disabled={zoom===1} onClick={()=>setZoom(z=>Math.max(1,z-1))} aria-label={tt('축소','Zoom out')}><ZoomOut/></Button><Button variant="outline" size="icon" disabled={zoom===3} onClick={()=>setZoom(z=>Math.min(3,z+1))} aria-label={tt('확대','Zoom in')}><ZoomIn/></Button><Button variant="outline" size="icon" onClick={()=>setZoom(1)} aria-label={tt('원래 크기','Reset zoom')}><RotateCcw/></Button>{images.length>1&&<Button variant="outline" size="icon" disabled={index===images.length-1} onClick={()=>change(index+1)} aria-label={tt('다음 사진','Next photo')}><ChevronRight/></Button>}</div>{images.length>1&&<p className="text-center">{index+1} / {images.length}</p>}</Dialog.Content></Dialog.Portal></Dialog.Root>
 </div>;
}