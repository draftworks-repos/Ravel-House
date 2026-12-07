"use client";

import { useRef, useState } from "react";
import { ArrowsOut, Blueprint, X } from "@phosphor-icons/react";
import RevealHeading from "./RevealHeading";
import { imageRoot } from "./project";
import DeferredImage from "./DeferredImage";

const floors = [
  { name: "Ground floor", file: "ground-floor.webp", description: "The entrance leads into the main hall, with living and dining spaces arranged around the double-height opening." },
  { name: "First floor", file: "first-floor.webp", description: "Rooms sit around a central opening. The landing links them and looks back down into the hall." },
  { name: "Roof", file: "roof.webp", description: "The stair opens onto a planted roof terrace, with seating arranged around the central opening." },
];

function trackInspection(event) {
  if (event.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const target = event.currentTarget;
  const box = target.getBoundingClientRect();
  target.style.setProperty("--inspect-x", `${(event.clientX - box.left) / box.width * 100}%`);
  target.style.setProperty("--inspect-y", `${(event.clientY - box.top) / box.height * 100}%`);
}

export default function Plans() {
  const [active, setActive] = useState(0);
  const dialog = useRef(null);
  const plan = floors[active];
  const src = imageRoot + plan.file;

  return (
    <section className="plans paper" id="plans" aria-labelledby="plans-title">
      <div className="shell">
        <div className="section-marker" data-reveal><span className="marker-dot" /> 04 / Floor plans</div>
        <div className="split-heading">
          <RevealHeading id="plans-title" lines={[{ text: "The house" }, { text: "in plan.", italic: true }]} />
          <p data-reveal>Follow the stair from the entrance to the roof and see how the rooms gather around the hall.</p>
        </div>
        <div className="plan-grid">
          <div className="plan-sidebar">
            <div className="plan-options" role="group" aria-label="Select a floor">
              {floors.map(({ name }, index) => (
                <button type="button" key={name} aria-pressed={index === active} onClick={() => setActive(index)}>
                  <span className="small-label">0{index + 1}</span><span>{name}</span><i aria-hidden="true" />
                </button>
              ))}
            </div>
            <div className="plan-description" aria-live="polite"><Blueprint size={27} weight="light" /><p>{plan.description}</p></div>
          </div>
          <figure className="plan-figure" data-media-reveal>
            <button type="button" className="plan-viewport" aria-label={`Enlarge ${plan.name.toLowerCase()} plan`}
              onPointerMove={trackInspection} onClick={() => dialog.current.showModal()}>
              {floors.map(({ name, file }, index) => (
                <span className="plan-sheet" data-active={active === index} key={name}>
                  <DeferredImage src={imageRoot + file} alt="" active={active === index} />
                </span>
              ))}
              <span className="round-button plan-zoom" aria-hidden="true"><ArrowsOut size={21} /></span>
            </button>
            <figcaption><span>{plan.name}</span><span>Rendered floor plan</span></figcaption>
          </figure>
        </div>
      </div>
      <dialog ref={dialog} className="plan-dialog" aria-labelledby="plan-dialog-title" onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close(); }}>
        <div className="plan-dialog-inner">
          <div><h3 id="plan-dialog-title" className="display">{plan.name}</h3><button type="button" className="round-button" onClick={() => dialog.current.close()} aria-label="Close enlarged plan" autoFocus><X size={24} /></button></div>
          <DeferredImage src={src} alt={`Enlarged rendered plan of the ${plan.name.toLowerCase()}`} />
        </div>
      </dialog>
    </section>
  );
}

