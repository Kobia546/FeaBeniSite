"use client";
import {useState} from "react";
const links=[["Accueil","/","⌂"],["Notre Église","/notre-eglise","✦"],["Vie Spirituelle","/priere","♡"],["Départements","/departements","♧"],["Cellules","/cellules","◉"],["Baptême","/bapteme","💧"],["Séminaires","/seminaires","🎓"],["Faire un Don","/don","♥"]];
export default function MobileNavigation({isAdmin}:{isAdmin:boolean}){
 const [open,setOpen]=useState(false);
 return <div className="mc-mobile-menu">
  <button className="mc-mobile-menu-trigger" type="button" aria-label="Ouvrir le menu" aria-expanded={open} onClick={()=>setOpen(true)}><span></span><span></span><span></span><b>Menu</b></button>
  {open&&<div className="mc-mobile-menu-overlay" onClick={()=>setOpen(false)}>
   <aside className="mc-mobile-drawer" onClick={e=>e.stopPropagation()} aria-label="Menu de navigation">
    <div className="mc-mobile-drawer-head"><strong>MC2G</strong><button type="button" aria-label="Fermer le menu" onClick={()=>setOpen(false)}>×</button></div>
    <nav>{links.map(([label,href,icon])=><a href={href} key={href} onClick={()=>setOpen(false)}><span>{icon}</span>{label}<b>›</b></a>)}</nav>
    <div className="mc-mobile-drawer-actions"><a href="/actualites">⌕ Rechercher</a>{isAdmin&&<a href="/administration">Administration MC2G</a>}<a href="/espace-membre">♟ Mon espace membre</a></div>
    <small>Une assemblée · Une vision · Une communauté</small>
   </aside>
  </div>}
 </div>;
}
