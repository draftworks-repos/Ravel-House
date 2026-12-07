"use client";

import { useEffect, useRef, useState } from "react";
import {
  Aperture,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  FilmSlate,
  Plus,
  WarningCircle,
} from "@phosphor-icons/react";
import { chapters, frameCount, framePath, imageRoot } from "./project";
import { focusScrollTarget, scrollToPosition } from "./scroll";
import useAssetLoader from "./useAssetLoader";
import { isMobileMedia, loadProjectAsset } from "./media";

const expansion = 0.21;
const playEnd = 0.94;
const clamp = (value) => Math.max(0, Math.min(1, value));
const anchors = [
  1,
  frameCount,
  ...chapters.slice(1).map(({ frame }) => frame),
  24,
  80,
  100,
  145,
  170,
  216,
  220,
];

function setupFrames(canvas, backdrop, poster) {
  const context = canvas.getContext("2d", { alpha: false });
  if (!context) return { show() {}, dispose() {} };

  const backdropContext = backdrop.getContext("2d", { alpha: false });
  const mobile = isMobileMedia();
  const limit = mobile ? 24 : 42;
  const controller = new AbortController();
  canvas.width = mobile ? 768 : 1280;
  canvas.height = mobile ? 432 : 720;

  const cached = new Map();
  const loading = new Map();
  const failed = new Set();
  let target = 1;
  let shown = 0;
  let direction = 1;
  let disposed = false;

  function paint() {
    let closest = 0;
    for (const index of cached.keys()) {
      if (!closest || Math.abs(target - index) < Math.abs(target - closest))
        closest = index;
    }
    if (!closest || closest === shown) return;
    const image = cached.get(closest);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    backdropContext?.drawImage(image, 0, 0, backdrop.width, backdrop.height);
    shown = closest;
    poster.dataset.drawn = "true";
  }

  function prune() {
    if (cached.size <= limit) return;
    const removable = [...cached.keys()]
      .filter((index) => !anchors.includes(index))
      .sort((a, b) => Math.abs(b - target) - Math.abs(a - target));
    for (const index of removable.slice(0, cached.size - limit))
      cached.delete(index);
  }

  function pump() {
    if (disposed || loading.size >= 5) return;
    const desired = [target, ...anchors.slice(0, 2)];
    for (let step = 1; step <= 5; step++)
      desired.push(target + direction * step, target - direction * step);
    desired.push(...anchors.slice(2));
    for (let step = 6; step <= 11; step++)
      desired.push(target + direction * step);

    for (const index of desired) {
      if (loading.size >= 5) break;
      if (
        index < 1 ||
        index > frameCount ||
        cached.has(index) ||
        loading.has(index) ||
        failed.has(index)
      )
        continue;
      loading.set(index, null);
      loadProjectAsset(framePath(index, mobile), { signal: controller.signal, priority: "high" })
        .then((blob) => {
          if (disposed) return;
          const image = new Image();
          const url = URL.createObjectURL(blob);
          image.decoding = "async";
          loading.set(index, { image, url });
          image.onload = () => {
            URL.revokeObjectURL(url);
            if (disposed) return;
            loading.delete(index);
            cached.set(index, image);
            paint();
            prune();
            pump();
          };
          image.onerror = () => {
            URL.revokeObjectURL(url);
            loading.delete(index);
            failed.add(index);
            pump();
          };
          image.src = url;
        }).catch(() => {
          if (disposed) return;
          loading.delete(index);
          failed.add(index);
          pump();
        });
    }
  }

  return {
    show(frame) {
      if (frame !== target) direction = Math.sign(frame - target);
      target = frame;
      paint();
      pump();
    },
    dispose() {
      disposed = true;
      controller.abort();
      for (const item of loading.values()) {
        if (!item) continue;
        item.image.onload = null;
        item.image.onerror = null;
        URL.revokeObjectURL(item.url);
      }
    },
  };
}

const navLinks = [
  ["The residence", "#residence"],
  ["Spaces", "#spaces"],
  ["Floor plans", "#plans"],
];

function AnimatedArrow({ icon: Icon, size }) {
  return (
    <span className="arrow-reel" aria-hidden="true">
      <Icon size={size} />
      <Icon size={size} />
    </span>
  );
}

export default function Hero() {
  const root = useRef(null);
  const pin = useRef(null);
  const canvas = useRef(null);
  const backdrop = useRef(null);
  const poster = useRef(null);
  const background = useRef(null);
  const stageTitle = useRef(null);
  const menu = useRef(null);
  const seekFrame = useRef(null);
  const [chapter, setChapter] = useState(0);
  const [watching, setWatching] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const { loading, ready, progress, canContinue, slowNetwork, dismiss } = useAssetLoader(background, poster);

  useEffect(() => {
    const section = root.current;
    const stage = pin.current;
    const sequence = setupFrames(
      canvas.current,
      backdrop.current,
      poster.current,
    );
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;
    let previousFrame = 0;
    let previousChapter = -1;
    let previousWatching = null;
    let manualFrame = 1;

    function displayFrame(frame) {
      if (frame === previousFrame) return;
      previousFrame = frame;
      sequence.show(frame);
      const currentChapter = chapters.findLastIndex(
        ({ frame: start }) => frame >= start,
      );
      if (currentChapter !== previousChapter) {
        setChapter(currentChapter);
        previousChapter = currentChapter;
      }
    }

    function update() {
      raf = 0;
      const travel = Math.max(1, section.offsetHeight - stage.offsetHeight);
      const progress = motion.matches
        ? 0
        : clamp(-section.getBoundingClientRect().top / travel);
      const raw = clamp(progress / expansion);
      const growth = raw * raw * (3 - 2 * raw);
      const playing = motion.matches || progress >= expansion * 0.98;
      if (playing !== previousWatching) {
        setWatching(playing);
        previousWatching = playing;
      }
      stage.style.setProperty("--grow", growth.toFixed(4));
      stage.style.setProperty(
        "--intro-opacity",
        Math.max(0, 1 - growth * 1.8).toFixed(4),
      );
      stage.dataset.introHidden = growth >= 0.56;
      displayFrame(
        motion.matches
          ? manualFrame
          : 1 +
              Math.round(
                (frameCount - 1) *
                  clamp((progress - expansion) / (playEnd - expansion)),
              ),
      );
    }

    function schedule() {
      if (!raf) raf = requestAnimationFrame(update);
    }

    function onMotionChange() {
      setReducedMotion(motion.matches);
      schedule();
    }

    function seek(frame, navigate = false) {
      if (motion.matches) {
        manualFrame = frame;
        schedule();
        if (navigate)
          scrollToPosition(document.getElementById("construction"), () =>
            focusScrollTarget(stageTitle.current),
          );
        return;
      }
      const travel = section.offsetHeight - stage.offsetHeight;
      const progress =
        expansion + ((frame - 1) / (frameCount - 1)) * (playEnd - expansion);
      const top =
        window.scrollY +
        section.getBoundingClientRect().top +
        travel * progress;
      scrollToPosition(top, () => focusScrollTarget(stageTitle.current));
    }

    function onSeek(event) {
      seek(event.detail, true);
    }

    seekFrame.current = seek;
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("ravel:seek", onSeek);
    motion.addEventListener("change", onMotionChange);
    onMotionChange();
    update();
    return () => {
      cancelAnimationFrame(raf);
      sequence.dispose();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("ravel:seek", onSeek);
      motion.removeEventListener("change", onMotionChange);
    };
  }, []);

  return (
    <section
      className="hero"
      ref={root}
      aria-label="Ravel House introduction and construction film"
      data-ready={ready}
      data-loading={loading}
    >
      <div className="loader" inert={ready || !loading}>
        <div className="loader-inner">
          <Aperture size={42} weight="thin" aria-hidden="true" />
          <span>Ravel House</span>
          <div className="loader-progress">
            <progress value={progress} max="100" aria-label="Loading project imagery" />
            <span aria-hidden="true">{progress}%</span>
          </div>
          {canContinue && <button type="button" className="loader-continue" onClick={dismiss}>Continue to site <ArrowRight size={15} /></button>}
          {slowNetwork && (
            <p className="loader-network-notice" role="status">
              <WarningCircle size={19} weight="fill" aria-hidden="true" />
              Your network is slow
            </p>
          )}
        </div>
      </div>
      <span id="construction" className="construction-anchor" />
      <div className="hero-pin" ref={pin}>
        <div className="hero-intro" inert={watching && !reducedMotion}>
          <picture>
            <source media="(max-width: 799px)" srcSet={imageRoot + "tri-mobile.webp"} />
            <img
            ref={background}
            src={imageRoot + "tri.webp"}
            className="hero-bg"
            alt=""
            fetchPriority="high"
            />
          </picture>
          <div className="hero-shade" />
          <header className="hero-header shell">
            <a className="brand" href="#top">
              <Aperture size={31} weight="thin" />
              <span>Ravel House</span>
            </a>
            <nav className="desktop-nav" aria-label="Main navigation">
              {navLinks.map(([label, url]) => (
                <a key={url} href={url}>
                  {label}
                </a>
              ))}
            </nav>
            <a className="hero-header-link" href="#construction">
              <FilmSlate size={18} weight="light" aria-hidden="true" /> Build
              film <AnimatedArrow icon={ArrowUpRight} size={17} />
            </a>
            <details ref={menu} className="mobile-nav">
              <summary>
                Menu <Plus size={17} />
              </summary>
              <nav aria-label="Main navigation">
                {[...navLinks, ["Build film", "#construction"]].map(
                  ([label, url]) => (
                    <a
                      key={url}
                      href={url}
                      onClick={() => {
                        menu.current.open = false;
                      }}
                    >
                      {label}
                    </a>
                  ),
                )}
              </nav>
            </details>
          </header>
          <div className="hero-copy shell">
            <div className="section-marker hero-kicker">
              <span className="marker-dot" /> A residential construction study
            </div>
            <h1 className="display hero-title"><span>A House</span><em>taking shape.</em></h1>
            <div className="hero-under">
              <a className="hero-scroll" href="#construction">
                <span className="hero-scroll-icon">
                  <AnimatedArrow icon={ArrowDown} size={21} />
                </span>
                <span className="hero-scroll-label">Follow the build</span>
              </a>
            </div>
          </div>
          <div className="hero-foot shell" aria-hidden="true">
            <span>Ravel House / Project study</span>
            <span>Street elevation</span>
          </div>
        </div>

        <div className="film-window" data-playing={watching}>
          <div
            className="film-media"
            role="img"
            aria-label="Construction visualization showing Ravel House taking shape from the open plot"
          >
            <canvas
              className="film-backdrop"
              ref={backdrop}
              width="160"
              height="90"
              aria-hidden="true"
            />
            <picture>
              <source media="(max-width: 799px)" srcSet={framePath(1, true)} />
              <img
              ref={poster}
              className="film-poster"
              src={framePath(1)}
              alt=""
              />
            </picture>
            <canvas
              className="film-canvas"
              ref={canvas}
              width="1280"
              height="720"
              aria-hidden="true"
            />
          </div>
          <a
            className="film-open"
            href="#construction"
            tabIndex={watching ? -1 : 0}
            aria-hidden={watching}
          >
            <FilmSlate size={19} weight="light" />
            <span>Construction film</span>
            <AnimatedArrow icon={ArrowUpRight} size={17} />
          </a>
          <div className="film-controls" inert={!watching}>
            <div className="film-stage">
              <span>Construction film / 0{chapter + 1}</span>
              <strong ref={stageTitle} tabIndex={-1}>
                <span className="film-stage-title" key={chapter}>{chapters[chapter].title}</span>
              </strong>
            </div>
            <div className="film-actions">
              {reducedMotion && (
                <div
                  className="film-step"
                  aria-label="Film chapters"
                  role="group"
                >
                  <button
                    type="button"
                    className="round-button"
                    aria-label="Previous chapter"
                    disabled={chapter === 0}
                    onClick={() =>
                      seekFrame.current?.(chapters[chapter - 1].still)
                    }
                  >
                    <ArrowLeft size={18} />
                  </button>
                  <button
                    type="button"
                    className="round-button"
                    aria-label="Next chapter"
                    disabled={chapter === chapters.length - 1}
                    onClick={() =>
                      seekFrame.current?.(chapters[chapter + 1].still)
                    }
                  >
                    <ArrowRight size={18} />
                  </button>
                </div>
              )}
              <a href="#residence" className="film-next">
                Explore the house <ArrowRight size={16} />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
