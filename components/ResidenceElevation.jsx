"use client";

import { useState } from "react";
import DeferredImage from "./DeferredImage";
import { imageRoot } from "./project";

const requiredImages = [
  "outside-shot-lastframe.avif",
  "outside-shot-lastframe-png.webp",
  "residence-cloud-top.webp",
  "residence-cloud-bottom.webp",
];

export default function ResidenceElevation() {
  const [settled, setSettled] = useState([]);

  function markReady(image) {
    const src = image.dataset.deferredSrc;
    setSettled((previous) => previous.includes(src) ? previous : [...previous, src]);
  }

  async function onLoad(event) {
    const image = event.currentTarget;
    await image.decode().catch(() => {});
    markReady(image);
  }

  function visual(file, props = {}) {
    return (
      <DeferredImage {...props} src={imageRoot + file} loading="eager"
        onLoad={onLoad} onError={(event) => markReady(event.currentTarget)} />
    );
  }

  const ready = requiredImages.every((file) => settled.includes(imageRoot + file));

  return (
    <figure className="elevation" data-assets-ready={ready} aria-busy={!ready}>
      <div className="elevation-scene" data-media-reveal>
        <div className="elevation-extension" aria-hidden="true" />
        <div className="elevation-photo">
          {visual("outside-shot-lastframe.avif", {
            className: "elevation-sky",
            alt: "Street elevation of Ravel House, with brick walls below and a timber-toned upper floor",
          })}
          {visual("outside-shot-lastframe-png.webp", { className: "elevation-cutout", alt: "" })}
        </div>
        <div className="elevation-title" aria-hidden="true">Ravel House</div>
      </div>
      <div className="elevation-clouds elevation-clouds--top" aria-hidden="true">
        {visual("residence-cloud-top.webp", { alt: "" })}
      </div>
      <div className="elevation-clouds elevation-clouds--bottom" aria-hidden="true">
        {visual("residence-cloud-top.webp", { className: "elevation-clouds-center", alt: "" })}
        {visual("residence-cloud-bottom.webp", { alt: "" })}
      </div>
    </figure>
  );
}
