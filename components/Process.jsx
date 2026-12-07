"use client";

import { useState } from "react";
import { Play, Plus, Minus } from "@phosphor-icons/react";
import { chapters, framePath } from "./project";
import RevealHeading from "./RevealHeading";
import DeferredImage from "./DeferredImage";

export default function Process() {
  const [active, setActive] = useState(0);

  function openChapter(event, frame) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    window.dispatchEvent(new CustomEvent("ravel:seek", { detail: frame }));
  }

  return (
    <section className="process" id="process" aria-labelledby="process-title">
      <div className="shell">
        <div className="section-marker" data-reveal><span className="marker-dot" /> 05 / Construction</div>
        <div className="split-heading">
          <RevealHeading id="process-title" lines={[{ text: "How it" }, { text: "came together.", italic: true }]} />
          <p data-reveal>Jump to any chapter in the construction visualization.</p>
        </div>
        <div className="process-grid">
          <figure className="process-image" data-media-reveal>
            <div className="process-viewport">
              {chapters.map(({ title, still }, index) => (
                <div className="process-still" key={still} data-active={active === index} aria-hidden={active !== index}>
                  <DeferredImage src={framePath(still)} srcSet={`${framePath(still, true)} 768w, ${framePath(still)} 1280w`}
                    sizes="(max-width: 799px) 100vw, 50vw" active={active === index} alt={`Construction visualization — ${title.toLowerCase()}`} />
                </div>
              ))}
            </div>
            <figcaption><span>0{active + 1} / 0{chapters.length}</span><span>{chapters[active].title}</span></figcaption>
          </figure>
          <div className="chapter-list">
            {chapters.map(({ title, description, frame }, index) => (
              <div className="chapter" key={title} data-active={active === index}>
                <h3><button id={`chapter-${index}`} type="button" aria-expanded={active === index} aria-controls={`chapter-body-${index}`} onClick={() => setActive(index)}>
                  <span className="small-label">0{index + 1}</span><span className="display">{title}</span>{active === index ? <Minus size={19} /> : <Plus size={19} />}
                </button></h3>
                <div className="chapter-body" id={`chapter-body-${index}`} aria-labelledby={`chapter-${index}`} inert={active !== index}>
                  <div><p>{description}</p><a className="chapter-link" href="#construction" onClick={(event) => openChapter(event, frame)}><Play size={13} weight="fill" aria-hidden="true" /> Watch this chapter</a></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
