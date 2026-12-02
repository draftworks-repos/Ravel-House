import {
  Aperture,
  ArrowDown,
  ArrowRight,
  ArrowUp,
} from "@phosphor-icons/react/ssr";
import Hero from "@/components/Hero";
import Projects from "@/components/Projects";
import Spaces from "@/components/Spaces";
import Plans from "@/components/Plans";
import Process from "@/components/Process";
import Faq from "@/components/Faq";
import RevealHeading from "@/components/RevealHeading";
import { imageRoot } from "@/components/project";

function ElevationClouds({ edge }) {
  return (
    <div className={`elevation-clouds elevation-clouds--${edge}`} aria-hidden="true">
      {edge === "bottom" && (
        <img className="elevation-clouds-center" src={`${imageRoot}residence-cloud-top.webp`} alt="" loading="lazy" />
      )}
      <img src={`${imageRoot}residence-cloud-${edge}.webp`} alt="" loading="lazy" />
    </div>
  );
}

export default function Home() {
  return (
    <>
      <main id="top">
        <Hero />
        <section
          id="residence"
          className="residence paper"
          aria-labelledby="residence-title"
        >
          <div className="shell residence-content">
            <div className="section-marker" data-reveal>
              <span className="marker-dot" /> 01 / The residence
            </div>
            <div className="residence-intro">
              <RevealHeading
                id="residence-title"
                lines={[
                  { text: "Built around" },
                  { text: "the light.", italic: true },
                ]}
              />
              <div className="residence-copy" data-reveal>
                <p>
                  Brick anchors the house to the ground. A lighter upper volume
                  reaches over the entrance. Inside, a double-height hall draws
                  daylight deep into the plan.
                </p>
                <a className="text-link residence-link" href="#details">
                  Explore the architecture
                  <span className="arrow-reel" aria-hidden="true"><ArrowDown size={16} /><ArrowDown size={16} /></span>
                </a>
              </div>
            </div>
          </div>
          <figure className="elevation">
            <div className="elevation-scene" data-media-reveal>
              <div className="elevation-extension" aria-hidden="true" />
              <div className="elevation-photo">
                <img
                  className="elevation-sky"
                  src={imageRoot + "outside-shot-lastframe.avif"}
                  alt="Street elevation of Ravel House, with brick walls below and a timber-toned upper floor"
                  loading="lazy"
                />
                <img
                  className="elevation-cutout"
                  src={imageRoot + "outside-shot-lastframe-png.webp"}
                  alt=""
                  loading="lazy"
                />
              </div>
              <div className="elevation-title" aria-hidden="true">Ravel House</div>
            </div>
            <ElevationClouds edge="top" />
            <ElevationClouds edge="bottom" />
          </figure>
          <div className="shell image-caption">
            <span>Street elevation</span>
            <span>Ravel House / Exterior</span>
          </div>
        </section>
        <Projects />
        <Spaces />
        <Plans />
        <Process />
        <Faq />
      </main>
      <footer className="footer" id="end">
        <div className="shell">
          <div className="footer-top">
            <a href="#top" className="brand">
              <Aperture size={29} weight="thin" />
              <span>Ravel House</span>
            </a>
            <a className="round-button" href="#top" aria-label="Back to top">
              <ArrowUp size={21} />
            </a>
          </div>
          <div className="footer-main">
            <RevealHeading
              lines={[
                { text: "The house," },
                { text: "in every light.", italic: true },
              ]}
            />
            <a className="text-link" href="#spaces">
              Return to the spaces <ArrowRight size={18} />
            </a>
          </div>
          <div className="footer-bottom">
            <span>Ravel House / Project showcase</span>
            <div>
              <a href="#construction">Build film</a>
              <a href="#plans">Floor plans</a>
              <a href="#faq">FAQ</a>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
