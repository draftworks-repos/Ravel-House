"use client";

import { useEffect, useState } from "react";
import { frameCount, framePath } from "./project";

const cacheVersion = "1";
const cacheName = `ravel-assets-v${cacheVersion}`;

async function openAssetCache() {
  try {
    return await window.caches?.open(cacheName);
  } catch {
    return null;
  }
}

async function downloadAsset(url, cache, signal) {
  const response = await fetch(url, {
    cache: "force-cache",
    signal: AbortSignal.any?.([signal, AbortSignal.timeout(16000)]) ?? signal,
  });
  if (!response.ok) return false;

  if (!cache) {
    await response.arrayBuffer();
    return true;
  }

  try {
    await cache.put(url, response);
    return true;
  } catch {
    if (signal.aborted) return false;
    if (!response.bodyUsed) await response.arrayBuffer();
    return true;
  }
}

async function warmAssets(signal, report) {
  const images = Array.from(document.images, (image) => image.currentSrc || image.src).filter(Boolean);
  const frames = Array.from({ length: frameCount }, (_, index) => framePath(index + 1));
  const urls = [...new Set([...images, ...frames].map((src) => new URL(src, location.href).href))]
    .filter((src) => new URL(src).origin === location.origin);
  const cache = await openAssetCache();
  const stored = new Set(await cache?.keys().then((keys) => keys.map(({ url }) => url)).catch(() => []) ?? []);
  const pending = urls.filter((url) => !stored.has(url));
  let loaded = urls.length - pending.length;
  let next = 0;

  report(loaded, urls.length);
  async function run() {
    while (!signal.aborted && next < pending.length) {
      const url = pending[next++];
      if (await downloadAsset(url, cache, signal).catch(() => false)) {
        loaded++;
        report(loaded, urls.length);
      }
    }
  }

  await Promise.all(Array.from({ length: Math.min(8, pending.length) }, run));
}

async function warmFonts(signal) {
  await document.fonts.ready;
  const cache = await openAssetCache();
  if (!cache || signal.aborted) return;
  const fonts = performance.getEntriesByType("resource")
    .map(({ name }) => new URL(name))
    .filter(({ origin, pathname }) => origin === location.origin && pathname.startsWith("/_next/static/media/") && pathname.endsWith(".woff2"));
  await Promise.allSettled(fonts.map(async ({ href }) => {
    if (!(await cache.match(href))) await downloadAsset(href, cache, signal);
  }));
}

export default function useAssetLoader(background, poster) {
  const [progress, setProgress] = useState(0);
  const [ready, setReady] = useState(false);
  const [canContinue, setCanContinue] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    let mounted = true;
    setLoading(true);

    const registration = navigator.serviceWorker?.register(`/ravel-assets-sw.js?v=${cacheVersion}`);
    registration?.catch(() => {});

    const minimum = new Promise((resolve) => setTimeout(resolve, 450));
    const essentials = Promise.allSettled([background.current.decode(), poster.current.decode(), document.fonts.ready]);
    const allowContinue = setTimeout(() => { if (mounted) setCanContinue(true); }, 2500);
    const releaseLoader = setTimeout(() => { if (mounted) setReady(true); }, 10000);
    const warmup = warmAssets(controller.signal, (loaded, total) => {
      if (mounted && total) setProgress(Math.floor(loaded / total * 100));
    });
    const fonts = warmFonts(controller.signal);

    essentials.then(() => { if (mounted) setCanContinue(true); });
    Promise.allSettled([minimum, essentials, warmup, fonts]).then(() => {
      if (!mounted) return;
      clearTimeout(releaseLoader);
      setReady(true);
    });

    return () => {
      mounted = false;
      controller.abort();
      clearTimeout(allowContinue);
      clearTimeout(releaseLoader);
    };
  }, [background, poster]);

  return { loading, progress, ready, canContinue, dismiss: () => setReady(true) };
}
