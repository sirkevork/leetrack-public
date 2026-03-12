import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface FinalCTAProps {
  ctaHref: string;
}

export default function FinalCTA({ ctaHref }: FinalCTAProps) {
  return (
    <section className="final-cta-section relative w-full py-32 px-6 text-center overflow-hidden">
      {/* Ambient glow — Royal Gold tint */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[500px] rounded-full pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse, rgba(244,211,94,0.07) 0%, transparent 70%)",
        }}
      />

      <div className="relative z-10 max-w-4xl mx-auto">
        {/* Massive headline */}
        <h2
          className="final-cta-heading font-sans font-extrabold tracking-tight text-foreground leading-[0.9] mb-12"
          style={{ fontSize: "clamp(3rem, 7vw, 6rem)" }}
        >
          Stop tweaking.
          <br />
          Start{" "}
          <span className="text-primary">finishing.</span>
        </h2>

        {/* CTA */}
        <Link
          href={ctaHref}
          className="final-cta-btn inline-flex items-center gap-3 bg-secondary text-white font-bold text-lg px-10 py-4 rounded-full transition-transform hover:scale-105 shadow-[0_0_25px_rgba(4,150,255,0.25)] hover:shadow-[0_0_45px_rgba(4,150,255,0.45)]"
        >
          Start Free — No Credit Card
          <ArrowRight className="w-5 h-5" />
        </Link>

        {/* Sub-note */}
        <p className="final-cta-note text-sm text-muted font-mono mt-6">
          Upload your track and get coaching in under 60 seconds.
        </p>
      </div>
    </section>
  );
}
