import { useCallback, useEffect, useState } from 'react';

let deferredPrompt = null;
const listeners = new Set();

function notify() {
  listeners.forEach((fn) => fn());
}

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredPrompt = event;
    notify();
  });
  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    notify();
  });
}

function isStandalone() {
  if (typeof window === 'undefined') return false;
  return Boolean(
    window.matchMedia?.('(display-mode: standalone)')?.matches
    || window.navigator.standalone === true
  );
}

function detectIos() {
  if (typeof navigator === 'undefined') return false;
  return /iPad|iPhone|iPod/.test(navigator.userAgent)
    || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

function setMeta(name, content) {
  let tag = document.querySelector(`meta[name="${name}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute('name', name);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

export function useEnglishPwa() {
  const [installed, setInstalled] = useState(isStandalone);
  const [canPrompt, setCanPrompt] = useState(() => Boolean(deferredPrompt));
  const isIos = detectIos();

  useEffect(() => {
    const manifest = document.querySelector('link[rel="manifest"]');
    if (manifest) manifest.setAttribute('href', '/matuenglish.webmanifest');
    setMeta('theme-color', '#102033');
    setMeta('mobile-web-app-capable', 'yes');
    setMeta('apple-mobile-web-app-capable', 'yes');
    setMeta('apple-mobile-web-app-title', 'MatuEnglish');
    setMeta('apple-mobile-web-app-status-bar-style', 'black-translucent');

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/matuenglish-sw.js', { scope: '/matuenglish' }).catch(() => {});
    }

    const sync = () => {
      setCanPrompt(Boolean(deferredPrompt));
      setInstalled(isStandalone());
    };
    listeners.add(sync);

    const media = window.matchMedia?.('(display-mode: standalone)');
    media?.addEventListener?.('change', sync);
    window.addEventListener('appinstalled', sync);
    return () => {
      listeners.delete(sync);
      media?.removeEventListener?.('change', sync);
      window.removeEventListener('appinstalled', sync);
    };
  }, []);

  const install = useCallback(async () => {
    if (isStandalone()) {
      setInstalled(true);
      return 'installed';
    }
    if (deferredPrompt) {
      const prompt = deferredPrompt;
      deferredPrompt = null;
      setCanPrompt(false);
      try {
        await prompt.prompt();
        const choice = await prompt.userChoice;
        if (choice?.outcome === 'accepted') {
          setInstalled(true);
          return 'accepted';
        }
        return 'dismissed';
      } catch {
        return 'guide';
      }
    }
    return 'guide';
  }, []);

  return { installed, canPrompt, isIos, install };
}
