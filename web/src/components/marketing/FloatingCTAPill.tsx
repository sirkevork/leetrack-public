"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface FloatingCTAPillProps {
  href: string;
}

export default function FloatingCTAPill({ href }: FloatingCTAPillProps) {
  const pillRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const pill = pillRef.current;
    if (!pill) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const st = ScrollTrigger.create({
      trigger: ".hero-section",
      start: "bottom top",
      onEnter: () => {
        gsap.to(pill, {
          opacity: 1,
          y: 0,
          duration: 0.4,
          ease: "power2.out",
          pointerEvents: "auto",
        });
      },
      onLeaveBack: () => {
        gsap.to(pill, {
          opacity: 0,
          y: 20,
          duration: 0.3,
          ease: "power2.in",
          pointerEvents: "none",
        });
      },
    });

    return () => {
      st.kill();
    };
  }, []);

  return (
    <div
      ref={pillRef}
      className="fixed bottom-8 right-8 z-50"
      style={{ opacity: 0, transform: "translateY(20px)", pointerEvents: "none" }}
    >
      <Link
        href={href}
        className="inline-flex items-center gap-2 bg-secondary text-white font-bold text-sm px-5 py-3 rounded-full shadow-[0_4px_20px_rgba(4,150,255,0.4)] hover:shadow-[0_4px_30px_rgba(4,150,255,0.6)] hover:scale-105 transition-transform"
      >
        Start Free
        <ArrowRight className="w-4 h-4" />
      </Link>
    </div>
  );
}
