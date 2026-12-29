"use client";
import {useEffect,useState} from "react";

export type HomeMediaSlide={id:string;src:string;title:string;description?:string|null;alt:string;mediaType:"image"|"video"};
export default function HomeVisualCarousel({slides,mode,children}:{slides:HomeMediaSlide[];mode:"hero"|"leader";children?:React.ReactNode}){
 const [index,setIndex]=useState(0);
 useEffect(()=>{if(slides.length<2)return;const timer=window.setInterval(()=>setIndex(v=>(v+1)%slides.length),15000);return()=>window.clearInterval(timer)},[slides.length]);
 const current=slides[index];
 const leader=mode==="leader";
 return <div className={leader?"mc-leader-carousel":"mc-hero-carousel"}>
  {current&&(current.mediaType==="video"?<video key={current.id} className="mc-carousel-media" src={current.src} autoPlay muted playsInline loop controls={leader} aria-label={current.title}/>:<img key={current.id} className="mc-carousel-media" src={current.src} alt={current.alt}/> )}
  {!leader&&<div className="mc-carousel-shade"/>}
  {children}
  {leader&&current&&<div className="mc-leader-slide-caption"><strong>{current.title}</strong>{current.description&&<span>{current.description}</span>}</div>}
  {slides.length>1&&<div className="mc-carousel-dots" aria-label="Choisir un visuel">{slides.map((slide,i)=><button key={slide.id} type="button" aria-label={"Afficher "+slide.title} aria-current={i===index} onClick={()=>setIndex(i)} className={i===index?"is-active":""}/>)}</div>}
 </div>;
}
