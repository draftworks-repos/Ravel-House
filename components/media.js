const cacheName = "ravel-assets-v1";
const inFlight = new Map();
let cachePromise;
let pageMediaReady = false;

export function isMobileMedia() {
  return window.matchMedia("(max-width: 799px)").matches;
}

function openCache() {
  cachePromise ??= Promise.resolve()
    .then(() => window.caches?.open(cacheName))
    .catch(() => null);
  return cachePromise;
}

async function readAsset(url, signal, priority) {
  const cache = await openCache();
  const cached = await cache?.match(url).catch(() => null);
  if (cached) return cached.blob();

  const request = new AbortController();
  const abort = () => request.abort();
  if (signal?.aborted) abort();
  signal?.addEventListener("abort", abort, { once: true });
  const timeout = setTimeout(abort, 16000);

  try {
    const response = await fetch(url, {
      cache: "force-cache",
      priority,
      signal: request.signal,
    });
    if (!response.ok) throw new Error(`Image request failed (${response.status})`);
    const write = cache?.put(url, response.clone()).catch(() => {});
    const blob = await response.blob();
    await write;
    return blob;
  } finally {
    clearTimeout(timeout);
    signal?.removeEventListener("abort", abort);
  }
}

// The loader and canvas share requests, so a frame is fetched once.
export function loadProjectAsset(src, { signal, priority = "low" } = {}) {
  const url = new URL(src, window.location.href).href;
  const existing = inFlight.get(url);
  if (existing) {
    return existing.catch((error) => {
      if (error.name === "AbortError" && !signal?.aborted) {
        return loadProjectAsset(src, { signal, priority });
      }
      throw error;
    });
  }

  const request = readAsset(url, signal, priority).finally(() => inFlight.delete(url));
  inFlight.set(url, request);
  return request;
}

export function pageImagesAreReady() {
  return pageMediaReady;
}

export function revealPageImages() {
  pageMediaReady = true;
  window.dispatchEvent(new Event("ravel:images-ready"));
}

export function resetPageImages() {
  pageMediaReady = false;
}

function yieldToBrowser(signal) {
  return new Promise((resolve) => {
    if (signal.aborted) return resolve();
    if ("requestIdleCallback" in window) {
      window.requestIdleCallback(resolve, { timeout: 500 });
    } else {
      setTimeout(resolve, 60);
    }
  });
}

export async function warmPageImages(signal) {
  const mobile = isMobileMedia();
  const sections = [...document.querySelectorAll("section")];
  const nearby = new Set();
  const observer = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting) nearby.add(target);
      else nearby.delete(target);
    }
  }, { rootMargin: "100% 0px" });
  sections.forEach((section) => observer.observe(section));

  const pending = [...new Map(
    [...document.querySelectorAll("img[data-deferred-src]")].map((image) => {
      const src = mobile
        ? image.dataset.deferredSrc.replace("/build-sequence/", "/build-sequence-mobile/")
        : image.dataset.deferredSrc;
      return [src, { src, section: image.closest("section") }];
    }),
  ).values()];

  try {
    // Fetch one compressed image at a time. Its component decodes it only near view.
    while (pending.length && !signal.aborted) {
      await yieldToBrowser(signal);
      if (signal.aborted) break;
      const nearIndex = pending.findIndex(({ section }) => nearby.has(section));
      const [asset] = pending.splice(nearIndex < 0 ? 0 : nearIndex, 1);
      await loadProjectAsset(asset.src, { signal, priority: "low" }).catch(() => {});
    }
  } finally {
    observer.disconnect();
  }
}
