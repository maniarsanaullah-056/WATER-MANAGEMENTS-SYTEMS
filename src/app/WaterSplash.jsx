'use client';

import { useState } from 'react';
import styles from './landing.module.css';

export default function WaterSplash() {
  const [paused, setPaused] = useState(false);

  return (
    <div className={styles.rippleArtwork} data-water-paused={paused ? 'true' : 'false'}>
      <svg viewBox="141 128 276 246" aria-hidden="true" fill="none">
        <defs>
          <image id="ripple-reference" href="/water-ripple-reference.png" x="141" y="128" width="273" height="246" />
          <clipPath id="water-only-crop"><path d="M141 128H414V374H141Z"/></clipPath>
          <clipPath id="remove-template-line"><path d="M342 178H417V184H348V201H342Z"/></clipPath>
          <linearGradient id="ripple-edge-fade" x1="141" y1="0" x2="414" y2="0" gradientUnits="userSpaceOnUse"><stop stopColor="white" stopOpacity="0"/><stop offset=".09" stopColor="white"/><stop offset=".84" stopColor="white"/><stop offset="1" stopColor="white" stopOpacity="0"/></linearGradient>
          <linearGradient id="ripple-vertical-fade" x1="0" y1="128" x2="0" y2="374" gradientUnits="userSpaceOnUse"><stop stopColor="white" stopOpacity="0"/><stop offset=".11" stopColor="white"/><stop offset=".87" stopColor="white"/><stop offset="1" stopColor="white" stopOpacity="0"/></linearGradient>
          <mask id="ripple-soft-edges" style={{maskType:'alpha'}}><path d="M141 128H414V374H141Z" fill="url(#ripple-edge-fade)"/></mask>
          <mask id="ripple-top-bottom" style={{maskType:'alpha'}}><path d="M141 128H414V374H141Z" fill="url(#ripple-vertical-fade)"/></mask>
          <radialGradient id="splash-center-mask" cx="0" cy="0" r="1" gradientTransform="translate(254 216) scale(110 81)" gradientUnits="userSpaceOnUse"><stop stopColor="white"/><stop offset=".72" stopColor="white"/><stop offset="1" stopColor="white" stopOpacity="0"/></radialGradient>
          <mask id="splash-impact-mask" style={{maskType:'alpha'}}><path d="M141 128H414V374H141Z" fill="url(#splash-center-mask)"/></mask>
          <radialGradient id="fall-drop-glass"><stop stopColor="#fff"/><stop offset=".43" stopColor="#c3f8ff"/><stop offset="1" stopColor="#3aaac5"/></radialGradient>
          <linearGradient id="ripples-highlight"><stop stopColor="#b1f4ff" stopOpacity="0"/><stop offset=".3" stopColor="white"/><stop offset=".76" stopColor="#b7f4ff"/><stop offset="1" stopColor="#b1f4ff" stopOpacity="0"/></linearGradient>
        </defs>
        <g mask="url(#ripple-soft-edges)">
          <g mask="url(#ripple-top-bottom)" clipPath="url(#water-only-crop)">
            <use href="#ripple-reference"/>
            <g clipPath="url(#remove-template-line)"><use href="#ripple-reference" transform="translate(12 10)"/></g>
            <g className={styles.impactCrest} mask="url(#splash-impact-mask)"><use href="#ripple-reference"/><g clipPath="url(#remove-template-line)"><use href="#ripple-reference" transform="translate(12 10)"/></g></g>
            <g className={styles.rippleRing} data-ring="near"><ellipse cx="249" cy="264" rx="72" ry="14" stroke="url(#ripples-highlight)" strokeWidth="1.8"/></g>
            <g className={styles.rippleRing} data-ring="outer"><ellipse cx="249" cy="264" rx="84" ry="16" stroke="url(#ripples-highlight)" strokeWidth="1.1"/></g>
            <g className={styles.rippleDrop}>
              <path d="M249 250c-4 5-7 9-7 12a7 7 0 1 0 14 0c0-3-3-7-7-12Z" fill="url(#fall-drop-glass)" stroke="white" strokeWidth=".55"/><path d="M246 260q-1 2 0 4" stroke="white" strokeLinecap="round" strokeWidth=".9"/>
            </g>
            <g className={styles.rippleSpark} fill="#eafbff"><circle cx="242" cy="250" r="2"/><circle cx="260" cy="252" r="1.55"/><circle cx="254" cy="244" r="1.2"/><circle cx="234" cy="257" r="1.25"/></g>
          </g>
        </g>
      </svg>
      <button className={styles.rippleControl} type="button" onClick={() => setPaused(value => !value)}>
        {paused ? 'Play water animation' : 'Pause water animation'}
      </button>
    </div>
  );
}
