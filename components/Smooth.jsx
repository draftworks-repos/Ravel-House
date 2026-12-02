"use client";

import { useEffect } from "react";
import { gsap } from "gsap";
import Lenis from "lenis";
import { focusScrollTarget, scrollToPosition, setScrollDriver } from "./scroll";

export default function Smooth() {
  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let lenis;
    let raf;

    function update() {
      cancelAnimationFrame(raf);
      lenis?.destroy();
      lenis = motion.matches ? null : new Lenis({ lerp: 0.095 });
      setScrollDriver(lenis);
      if (!lenis) return;
      function tick(time) {
        lenis.raf(time);
        raf = requestAnimationFrame(tick);
      }
      raf = requestAnimationFrame(tick);
    }

    function followAnchor(event) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target.closest?.('a[href^="#"]');
      if (!link || link.target || link.hasAttribute("download")) return;
      const hash = link.getAttribute("href");
      const target = document.getElementById(hash.slice(1));
      if (!target) return;

      event.preventDefault();
      if (location.hash !== hash) history.pushState(null, "", hash);
      scrollToPosition(target, () => focusScrollTarget(target));
    }

    update();
    motion.addEventListener("change", update);
    document.addEventListener("click", followAnchor);

    const reveal = new IntersectionObserver((entries) => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        target.dataset.visible = "true";
        reveal.unobserve(target);
      }
    }, { rootMargin: "0px 0px -9% 0px" });

    document.querySelectorAll("[data-reveal], [data-media-reveal]").forEach((item) => {
      if (item.getBoundingClientRect().top > innerHeight * 0.75) {
        item.dataset.pending = "true";
        reveal.observe(item);
      }
    });

    const animations = gsap.matchMedia();
    animations.add("(prefers-reduced-motion: no-preference)", () => {
      const tweens = new Map();
      const headingObserver = new IntersectionObserver((entries) => {
        for (const { isIntersecting, target } of entries) {
          if (!isIntersecting) continue;
          tweens.get(target).play();
          headingObserver.unobserve(target);
        }
      }, { rootMargin: "0px 0px -10% 0px" });
      document.querySelectorAll("[data-heading-reveal]").forEach((element) => {
        const chars = element.querySelectorAll(".heading-char");
        tweens.set(element, gsap.fromTo(chars, { yPercent: 118, rotate: 5 }, {
          yPercent: 0, rotate: 0, ease: "power4.out", duration: 0.94,
          stagger: { amount: Math.min(0.48, chars.length * 0.024) },
          paused: true,
          clearProps: "transform",
        }));
        headingObserver.observe(element);
      });
      return () => headingObserver.disconnect();
    });

    return () => {
      motion.removeEventListener("change", update);
      document.removeEventListener("click", followAnchor);
      cancelAnimationFrame(raf);
      lenis?.destroy();
      setScrollDriver(null);
      reveal.disconnect();
      animations.revert();
    };
  }, []);

  return null;
}
