"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(useGSAP, ScrollTrigger);

// Shared ScrollTrigger defaults for section reveals
const REVEAL_DEFAULTS = {
  opacity: 0,
  y: 30,
  duration: 0.5,
  ease: "power2.out",
};

export default function LandingAnimations() {
  useGSAP(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion) {
      gsap.globalTimeline.timeScale(100);
      return;
    }

    // ── HERO — page-load staggered reveal ────────────────────────────────────
    // gsap.from() starts at these values and animates to the element's natural state
    gsap.from(".hero-badge", { opacity: 0, y: 20, duration: 0.5, ease: "power2.out" });
    gsap.from(".hero-headline", { opacity: 0, y: 20, duration: 0.6, ease: "power2.out", delay: 0.1 });
    gsap.from(".hero-subcopy", { opacity: 0, y: 15, duration: 0.5, ease: "power2.out", delay: 0.3 });
    gsap.from(".hero-ctas", { opacity: 0, y: 15, duration: 0.5, ease: "power2.out", delay: 0.4 });
    gsap.from(".hero-preview-card", { opacity: 0, y: 20, scale: 0.98, duration: 0.6, ease: "power2.out", delay: 0.6 });

    // Ambient glow pulse — continuous breathing animation
    gsap.to(".hero-glow", {
      scale: 1.1,
      opacity: 0.15,
      duration: 3,
      ease: "sine.inOut",
      repeat: -1,
      yoyo: true,
    });

    // ── DAW LOGO STRIP ────────────────────────────────────────────────────────
    gsap.from(".daw-logo-item", {
      ...REVEAL_DEFAULTS,
      stagger: 0.05,
      scrollTrigger: {
        trigger: ".daw-strip-section",
        start: "top 85%",
        toggleActions: "play none none none",
      },
    });

    // ── HOW IT WORKS ──────────────────────────────────────────────────────────
    gsap.from(".how-it-works-step", {
      ...REVEAL_DEFAULTS,
      stagger: 0.08,
      scrollTrigger: {
        trigger: ".how-it-works-section",
        start: "top 85%",
        toggleActions: "play none none none",
      },
    });

    // ── FEATURE SHOWCASE heading ──────────────────────────────────────────────
    gsap.from(".feature-showcase-heading", {
      ...REVEAL_DEFAULTS,
      scrollTrigger: {
        trigger: ".feature-showcase-section",
        start: "top 85%",
        toggleActions: "play none none none",
      },
    });

    // Large feature card entrance
    gsap.from(".feature-card", {
      opacity: 0,
      y: 40,
      duration: 0.6,
      ease: "power2.out",
      scrollTrigger: {
        trigger: ".feature-card",
        start: "top 85%",
        toggleActions: "play none none none",
      },
    });

    // Parallax: inner content moves at 85% scroll speed (card acts as mask)
    gsap.to(".feature-card-inner", {
      yPercent: -12,
      ease: "none",
      scrollTrigger: {
        trigger: ".feature-card",
        start: "top bottom",
        end: "bottom top",
        scrub: true,
      },
    });

    // Two smaller feature cards
    gsap.from(".feature-small-card", {
      ...REVEAL_DEFAULTS,
      stagger: 0.08,
      scrollTrigger: {
        trigger: ".feature-small-cards",
        start: "top 85%",
        toggleActions: "play none none none",
      },
    });

    // ── FEATURE GRID ──────────────────────────────────────────────────────────
    gsap.from(".feature-grid-card", {
      ...REVEAL_DEFAULTS,
      stagger: 0.08,
      scrollTrigger: {
        trigger: ".feature-grid-section",
        start: "top 85%",
        toggleActions: "play none none none",
      },
    });

    // ── SOCIAL PROOF ──────────────────────────────────────────────────────────
    gsap.from(".social-proof-quote", {
      opacity: 0,
      y: 30,
      duration: 0.6,
      ease: "power2.out",
      scrollTrigger: {
        trigger: ".social-proof-quote",
        start: "top 85%",
        toggleActions: "play none none none",
      },
    });

    gsap.from(".testimonial-card", {
      ...REVEAL_DEFAULTS,
      stagger: 0.08,
      scrollTrigger: {
        trigger: ".testimonials-grid",
        start: "top 85%",
        toggleActions: "play none none none",
      },
    });

    // ── PRICING ───────────────────────────────────────────────────────────────
    gsap.from(".pricing-card", {
      ...REVEAL_DEFAULTS,
      stagger: 0.08,
      scrollTrigger: {
        trigger: ".pricing-section",
        start: "top 85%",
        toggleActions: "play none none none",
      },
    });

    // ── FINAL CTA ─────────────────────────────────────────────────────────────
    gsap.from([".final-cta-heading", ".final-cta-btn", ".final-cta-note"], {
      ...REVEAL_DEFAULTS,
      stagger: 0.1,
      scrollTrigger: {
        trigger: ".final-cta-section",
        start: "top 85%",
        toggleActions: "play none none none",
      },
    });
  });

  return null;
}
