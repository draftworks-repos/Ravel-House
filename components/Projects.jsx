"use client";

import { ArrowDownRight } from "@phosphor-icons/react";
import { useEffect, useRef } from "react";
import { imageRoot } from "./project";
import RevealHeading from "./RevealHeading";
import DeferredImage from "./DeferredImage";

const details = [
  { title: "The brick base", image: "front-closeup-day.avif", caption: "Exterior / The threshold", description: "Brick gives the lower level texture and depth. A broad concrete frame makes the entry legible from the street." },
  { title: "The double-height hall", image: "hall-view-outside-day.avif", caption: "Interior / The main hall", description: "Full-height glazing brings daylight into the hall and keeps the two levels in view of one another." },
  { title: "The upper landing", image: "roof-stair-day.avif", caption: "Interior / The stair and gallery", description: "An open stair and a glazed guardrail carry the view across the hall as you move upstairs." },
  { title: "The overhead view", image: "top-view-interior-day.avif", caption: "Interior / Across the void", description: "From above, the double-height opening brings the living room, dining area and upper gallery into one view." },
];

export default function Projects() {
  const stack = useRef(null);

  useEffect(() => {
    const motion = matchMedia("(min-width: 800px) and (prefers-reduced-motion: no-preference)");
    const tracks = Array.from(stack.current.children);
    let frame = 0;

    function update() {
      frame = 0;
      const angles = tracks.map((track) => {
        const stickyTop = parseFloat(getComputedStyle(track).top);
        const remaining = (track.getBoundingClientRect().top - stickyTop) / (innerHeight - stickyTop);
        const tilt = Math.min(1, Math.max(0, remaining / 0.82));
        return 45 * tilt * tilt * (3 - 2 * tilt);
      });

      tracks.forEach((track, index) => {
        track.style.setProperty("--arrival-angle", `${angles[index]}deg`);
      });
    }

    function schedule() {
      if (motion.matches && !frame) frame = requestAnimationFrame(update);
    }

    function updateMotion() {
      if (motion.matches) {
        schedule();
        return;
      }
      cancelAnimationFrame(frame);
      frame = 0;
      tracks.forEach((track) => {
        track.style.removeProperty("--arrival-angle");
      });
    }

    updateMotion();
    motion.addEventListener("change", updateMotion);
    window.addEventListener("resize", schedule);
    window.addEventListener("scroll", schedule, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      motion.removeEventListener("change", updateMotion);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("scroll", schedule);
    };
  }, []);

  return (
    <section className="details paper" id="details" aria-labelledby="details-title">
      <div className="shell">
        <div className="section-marker" data-reveal><span className="marker-dot" /> 02 / Architecture</div>
        <div className="split-heading">
          <RevealHeading id="details-title" lines={[{ text: "From street" }, { text: "to stair.", italic: true }]} />
          <p data-reveal>Four details show how the house moves from a solid street front to an open, light-filled interior.</p>
        </div>
        <div className="card-stack" ref={stack}>
          {details.map(({ title, image, caption, description }, index) => (
            <div className="card-track" key={title} style={{ "--index": index }}>
              <article className="detail-card">
                <div className="detail-image"><DeferredImage src={imageRoot + image} alt={title} /></div>
                <div className="detail-text">
                  <div className="detail-index"><span>0{index + 1} / 0{details.length}</span><ArrowDownRight size={23} weight="light" /></div>
                  <div><span className="small-label">{caption}</span><h3 className="display">{title}</h3><p>{description}</p></div>
                </div>
              </article>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
