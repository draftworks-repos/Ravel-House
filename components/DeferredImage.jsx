"use client";

import { useEffect, useState } from "react";
import { pageImagesAreReady } from "./media";

export default function DeferredImage({ src, srcSet, active = true, loading = "lazy", ...props }) {
  const [enabled, setEnabled] = useState(false);
  const [requested, setRequested] = useState(false);

  useEffect(() => {
    if (pageImagesAreReady()) {
      setEnabled(true);
      return;
    }
    const enable = () => setEnabled(true);
    window.addEventListener("ravel:images-ready", enable, { once: true });
    return () => window.removeEventListener("ravel:images-ready", enable);
  }, []);

  useEffect(() => {
    if (enabled && active) setRequested(true);
  }, [enabled, active]);

  const showSource = enabled && (requested || active);
  return (
    <img {...props} data-deferred-src={src}
      src={showSource ? src : undefined} srcSet={showSource ? srcSet : undefined}
      loading={loading} decoding="async" fetchPriority="low" />
  );
}
