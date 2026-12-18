'use client';

import { createContext, useContext, useSyncExternalStore } from 'react';

const cutoffs={xs:0,sm:600,md:900,lg:1200,xl:1536};
const light={primary:{main:'#08756f',light:'#32a69a',dark:'#075750',contrastText:'#fff'},secondary:{main:'#3278ba',light:'#3fb6a7',dark:'#0a7668',contrastText:'#fff'},success:{main:'#1f9d63'},warning:{main:'#b86e00'},error:{main:'#bf3d49'},info:{main:'#217ac0'}};
export function alpha(color,n){
  if(typeof color!=='string') return 'transparent';
  if(/^#[\da-f]{3}$/i.test(color)) color='#'+color.slice(1).split('').map(c=>c+c).join('');
  if(/^#[\da-f]{6}$/i.test(color)) return 'rgba('+[1,3,5].map(i=>parseInt(color.slice(i,i+2),16)).join(',')+','+n+')';
  return 'color-mix(in srgb, '+color+' '+n*100+'%, transparent)';
}
export function createAppTheme(mode='light'){
  const dark=mode==='dark';
  const text=dark?{primary:'#edf3f8',secondary:'#a9bac8'}:{primary:'#132a3c',secondary:'#506777'};
  return { palette:{...light,mode,text,background:dark?{default:'#0c1723',paper:'#132333'}:{default:'#edf3f7',paper:'#fff'},
      divider:dark?'#2a394b':'#e4ebf2',common:{white:'#fff',black:'#000'},action:{hover:dark?'#203044':'#eff5f9',selected:dark?'#263b51':'#e8f3fe',disabled:'#8998a8'}},
    breakpoints:{down:(key)=>'(max-width: '+(cutoffs[key]-.02)+'px)',up:(key)=>'(min-width: '+cutoffs[key]+'px)'},
    shape:{borderRadius:12}, spacing:(n)=>n*8+'px',
    shadows:Array.from({length:25},(_,i)=>i===0?'none':dark?'0 5px 20px #0004':'0 5px 20px #132a3c12'),
    zIndex:{drawer:40,appBar:30,modal:60}
  };
}
export const ThemeContext=createContext(createAppTheme());
export const useTheme=()=>useContext(ThemeContext);
export const breakpoints=cutoffs;
export function useMediaQuery(query){
  return useSyncExternalStore((listener)=>{const mq=window.matchMedia(query);mq.addEventListener('change',listener);return()=>mq.removeEventListener('change',listener)},()=>window.matchMedia(query).matches,()=>false);
}

