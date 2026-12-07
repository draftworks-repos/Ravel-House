"use client";

import { useEffect, useRef, useState } from "react";
import { frameCount, framePath, imageRoot } from "./project";
import { isMobileMedia, loadProjectAsset, resetPageImages, revealPageImages, warmPageImages } from "./media";

export default function useAssetLoader(background, poster) {
  const [progress, setProgress] = useState(0);
  const [ready, setReady] = useState(false);
  const [canContinue, setCanContinue] = useState(false);
  const [loading, setLoading] = useState(false);
  const downloads = useRef(null);

  useEffect(() => {
    const controller = new AbortController();
    downloads.current = controller;
    let mounted = true;
    setLoading(true);
    resetPageImages();

    navigator.serviceWorker?.register("/ravel-assets-sw.js?v=1").catch(() => {});
    const mobile = isMobileMedia();
    const hero = mobile ? "tri-mobile.webp" : "tri.webp";
    const urls = [
      imageRoot + hero,
      ...Array.from({ length: frameCount }, (_, index) => framePath(index + 1, mobile)),
    ];
    let next = 0;
    let loaded = 0;

    async function download() {
      while (!controller.signal.aborted && next < urls.length) {
        const src = urls[next++];
        try {
          await loadProjectAsset(src, { signal: controller.signal, priority: "high" });
          loaded++;
          if (mounted) setProgress(Math.floor(loaded / urls.length * 100));
        } catch {
          // A failed asset stays retryable through its normal image entry point.
        }
      }
    }

    const essentials = Promise.allSettled([background.current.decode(), poster.current.decode()]);
    essentials.then(() => { if (mounted) setCanContinue(true); });
    const releaseLoader = setTimeout(() => { if (mounted) setReady(true); }, mobile ? 6000 : 8000);
    const warmup = Promise.all(Array.from({ length: mobile ? 4 : 6 }, download));

    Promise.allSettled([essentials, warmup]).then(() => {
      if (!mounted) return;
      clearTimeout(releaseLoader);
      setReady(true);
    });

    return () => {
      mounted = false;
      controller.abort();
      clearTimeout(releaseLoader);
    };
  }, [background, poster]);

  useEffect(() => {
    if (!ready) return;
    const signal = downloads.current.signal;
    // Match the loader's exit, keeping background work out of the entrance.
    const start = setTimeout(() => {
      if (signal.aborted) return;
      revealPageImages();
      warmPageImages(signal);
    }, 860);
    return () => clearTimeout(start);
  }, [ready]);

  return { loading, progress, ready, canContinue, dismiss: () => setReady(true) };
}
