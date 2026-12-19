'use client';

import { useSyncExternalStore } from 'react';

const key = 'wms.workspace.theme';
const eventName = 'wms-workspace-theme-change';
let transientMode = null;
const valid = value => value === 'light' || value === 'dark';

function getSnapshot() {
  if (transientMode) return transientMode;
  try {
    const saved = window.localStorage.getItem(key);
    return valid(saved) ? saved : 'light';
  } catch {
    return 'light';
  }
}

function subscribe(notify) {
  const syncTabs = event => {
    if (event.key === key || event.key === null) {
      transientMode = null;
      notify();
    }
  };
  window.addEventListener('storage', syncTabs);
  window.addEventListener(eventName, notify);
  return () => {
    window.removeEventListener('storage', syncTabs);
    window.removeEventListener(eventName, notify);
  };
}

export function setWorkspaceTheme(mode) {
  if (!valid(mode)) return;
  try {
    window.localStorage.setItem(key, mode);
    transientMode = null;
  } catch {
    transientMode = mode;
  }
  window.dispatchEvent(new Event(eventName));
}

export function useWorkspaceTheme() {
  return useSyncExternalStore(subscribe, getSnapshot, () => 'light');
}
