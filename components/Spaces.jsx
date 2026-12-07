"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, CaretDown, Check, MoonStars, SunDim } from "@phosphor-icons/react";
import RevealHeading from "./RevealHeading";
import { imageRoot } from "./project";
import DeferredImage from "./DeferredImage";

const scenes = [
  { title: "Street elevation", image: "wide", category: "Exterior" },
  { title: "Double-height hall", image: "hall", category: "Interior" },
  { title: "Hall from the terrace", image: "hall-view-outside", category: "Interior" },
  { title: "Overlook", image: "top-view-interior", category: "Interior" },
  { title: "Ground stair", image: "ground-stair", category: "Interior" },
  { title: "Upper landing", image: "roof-stair", category: "Interior" },
];

function SceneArrow({ step, onClick }) {
  const Icon = step < 0 ? ArrowLeft : ArrowRight;
  return (
    <button type="button" className="scene-arrow" data-direction={step < 0 ? "left" : "right"}
      onClick={onClick} aria-label={step < 0 ? "Previous view" : "Next view"}>
      <span className="arrow-reel" aria-hidden="true"><Icon size={20} /><Icon size={20} /></span>
    </button>
  );
}

export default function Spaces() {
  const [index, setIndex] = useState(0);
  const [night, setNight] = useState(false);
  const [open, setOpen] = useState(false);
  const picker = useRef(null);
  const trigger = useRef(null);
  const options = useRef([]);
  const scene = scenes[index];
  const changeScene = (step) => {
    setOpen(false);
    setIndex((value) => (value + step + scenes.length) % scenes.length);
  };

  useEffect(() => {
    if (!open) return;
    options.current[index]?.focus({ preventScroll: true });
    function dismiss(event) {
      if (!picker.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [open, index]);

  function choose(position) {
    setIndex(position);
    setOpen(false);
    trigger.current.focus();
  }

  function handleOptionKey(event, position) {
    const destinations = {
      ArrowDown: (position + 1) % scenes.length,
      ArrowUp: (position - 1 + scenes.length) % scenes.length,
      Home: 0,
      End: scenes.length - 1,
    };
    if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
      trigger.current.focus();
    } else if (event.key === "Tab") {
      trigger.current.focus();
      setOpen(false);
    } else if (Object.hasOwn(destinations, event.key)) {
      event.preventDefault();
      options.current[destinations[event.key]]?.focus();
    }
  }

  return (
    <section className="spaces dark" id="spaces" aria-labelledby="spaces-title">
      <div className="shell">
        <div className="section-marker" data-reveal><span className="marker-dot" /> 03 / Spaces</div>
        <div className="split-heading">
          <RevealHeading id="spaces-title" lines={[{ text: "In a different" }, { text: "light.", italic: true }]} />
          <p data-reveal>See the same rooms in daylight and after dark, from the street to the upper landing.</p>
        </div>
        <div className="gallery">
          <div className="gallery-image" data-media-reveal>
            {scenes.map(({ title, image }, sceneIndex) => [false, true].map((afterDark) => {
              const active = index === sceneIndex && night === afterDark;
              return (
                <DeferredImage key={`${image}-${afterDark}`} src={`${imageRoot}${image}-${afterDark ? "night" : "day"}.avif`}
                  alt={`${title}, ${afterDark ? "after dark" : "in daylight"}`} aria-hidden={!active}
                  data-active={active} active={active} />
              );
            }))}
            <button className="light-switch" type="button" role="switch" aria-label="After dark" aria-checked={night} onClick={() => setNight(!night)}>
              <span className="light-thumb" aria-hidden="true" />
              <span className="light-icon" aria-hidden="true"><SunDim size={25} /></span>
              <span className="light-icon" aria-hidden="true"><MoonStars size={21} /></span>
            </button>
          </div>
          <div className="gallery-controls">
            <div className="gallery-caption" aria-live="polite">
              <span className="small-label">{scene.category} / {String(index + 1).padStart(2, "0")}</span>
              <span className="display">{scene.title}</span>
            </div>
            <div className="gallery-nav" aria-label="Gallery navigation" role="group">
              <SceneArrow step={-1} onClick={() => changeScene(-1)} />
              <div className="scene-select" ref={picker}>
                <button className="scene-trigger" ref={trigger} type="button" aria-haspopup="listbox" aria-expanded={open} aria-controls="scene-options"
                  onClick={() => setOpen(!open)} onKeyDown={(event) => {
                    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
                    event.preventDefault();
                    setOpen(true);
                  }}>
                  <span className="sr-only">Choose a view. Current view: </span><span>{scene.title}</span><CaretDown size={14} aria-hidden="true" />
                </button>
                <div className="scene-options" id="scene-options" role="listbox" aria-label="Available views" inert={!open} data-open={open}>
                  {scenes.map(({ title }, position) => (
                    <button type="button" key={title} role="option" tabIndex={-1} aria-selected={position === index}
                      ref={(node) => { options.current[position] = node; }}
                      onClick={() => choose(position)} onKeyDown={(event) => handleOptionKey(event, position)}>
                      <span className="small-label">0{position + 1}</span><span>{title}</span>{position === index && <Check size={15} aria-hidden="true" />}
                    </button>
                  ))}
                </div>
              </div>
              <SceneArrow step={1} onClick={() => changeScene(1)} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
