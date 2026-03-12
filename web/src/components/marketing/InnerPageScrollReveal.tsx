"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/**
 * Generic scroll-reveal for inner public pages.
 * Import directly into each page (not the layout) so it mounts/unmounts
 * per route and re-runs its GSAP context on each navigation.
 *
 * Convention:
 *   - `reveal-group`  on a section / container  → becomes the ScrollTrigger trigger
 *   - `reveal-item`   on direct children         → staggered into view
 *
 * Spec (landing-page-design-brief.md § Animation Spec):
 *   y:30→0, opacity:0→1, stagger:0.08, start "top 85%", power2.out
 */
export default function InnerPageScrollReveal() {
  useGSAP(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.globalTimeline.timeScale(100);
      return;
    }

    document.querySelectorAll<HTMLElement>(".reveal-group").forEach((group) => {
      const items = group.querySelectorAll<HTMLElement>(".reveal-item");
      if (!items.length) return;

      gsap.from(items, {
        y: 30,
        opacity: 0,
        duration: 0.5,
        ease: "power2.out",
        stagger: 0.08,
        scrollTrigger: {
          trigger: group,
          start: "top 85%",
          toggleActions: "play none none none",
        },
      });
    });
  });

  return null;
}
