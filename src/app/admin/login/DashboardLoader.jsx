'use client';

import { useEffect, useState } from 'react';
import styles from './loading.module.css';

export default function DashboardLoader({ overlay = false }) {
  const [slow, setSlow] = useState(false);
  const localDevelopment = process.env.NODE_ENV === 'development';
  const showOrbit = !localDevelopment || !slow;

  useEffect(() => {
    const id = window.setTimeout(() => setSlow(true), localDevelopment ? 1000 : 3000);
    return () => window.clearTimeout(id);
  }, [localDevelopment]);
  return (
    <div className={overlay ? `${styles.screen} ${styles.overlay}` : styles.screen}>
      <div className={styles.stage}>
      <div className={styles.loader} role="status" aria-label="Loading dashboard">
        {showOrbit && <svg className={styles.waterOrbit} viewBox="0 0 216 216" aria-hidden="true">
          <path className={styles.waveLight} d="M196 94C182 46 144 18 101 18c-20 0-39 6-55 17-6 4-7 10-2 13 4 3 10 0 17-1 5-1 8 2 6 4-3 4-17 7-27 16-9 8-16 20-19 31-2 7 1 12 6 12 6 0 8-5 11-10 14-24 43-42 74-45 34-3 64 12 84 39Z"/>
          <path className={styles.waveLight} d="M43 53c-10-1-23 3-29 10-4 5-3 9 2 10 5 1 10-4 14-8 4-4 9-7 13-9 2-1 2-3 0-3Z"/>
          <g transform="rotate(180 108 108)" className={styles.waveDeep}><path d="M196 94C182 46 144 18 101 18c-20 0-39 6-55 17-6 4-7 10-2 13 4 3 10 0 17-1 5-1 8 2 6 4-3 4-17 7-27 16-9 8-16 20-19 31-2 7 1 12 6 12 6 0 8-5 11-10 14-24 43-42 74-45 34-3 64 12 84 39Z"/><path d="M43 53c-10-1-23 3-29 10-4 5-3 9 2 10 5 1 10-4 14-8 4-4 9-7 13-9 2-1 2-3 0-3Z"/></g>
        </svg>}
        <div className={styles.wordmark} aria-hidden="true">
          <strong>WMS</strong>
          <span>Water Management System</span>
        </div>
      </div>
      {slow && <p className={styles.slow} role="status">The server is taking longer than usual. Please wait.</p>}
      </div>
    </div>
  );
}
