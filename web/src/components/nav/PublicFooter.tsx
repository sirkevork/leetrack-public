import Link from "next/link";

export default function PublicFooter() {
  return (
    <footer className="w-full border-t border-border-subtle bg-surface/50 py-12 mt-auto font-sans">
      <div className="container mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand */}
          <div className="md:col-span-1">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 rounded-md bg-surface border border-primary/30 text-primary shadow-[0_0_10px_rgba(0,240,255,0.2)] flex items-center justify-center font-bold tracking-tighter font-sans">
                LT
              </div>
              <span className="font-bold text-lg tracking-wide text-foreground">
                Leetrack
              </span>
            </div>
            <p className="text-xs text-muted leading-relaxed max-w-[200px]">
              Finish your tracks. For real this time.
            </p>
          </div>

          {/* Product */}
          <div>
            <h4 className="text-xs font-bold tracking-widest text-foreground uppercase mb-4">
              Product
            </h4>
            <div className="flex flex-col gap-3">
              <Link href="/how-it-works" className="text-xs text-muted hover:text-foreground transition-colors">
                How It Works
              </Link>
              <Link href="/features" className="text-xs text-muted hover:text-foreground transition-colors">
                Features
              </Link>
              <Link href="/pricing" className="text-xs text-muted hover:text-foreground transition-colors">
                Pricing
              </Link>
              <Link href="/about" className="text-xs text-muted hover:text-foreground transition-colors">
                About
              </Link>
            </div>
          </div>

          {/* Resources */}
          <div>
            <h4 className="text-xs font-bold tracking-widest text-foreground uppercase mb-4">
              Resources
            </h4>
            <div className="flex flex-col gap-3">
              <Link href="/blog" className="text-xs text-muted hover:text-foreground transition-colors">
                Blog
              </Link>
              <Link href="/app/genres" className="text-xs text-muted hover:text-foreground transition-colors">
                Genre Library
              </Link>
              <Link href="/developers" className="text-xs text-muted hover:text-foreground transition-colors">
                API Docs
              </Link>
            </div>
          </div>

          {/* Community */}
          <div>
            <h4 className="text-xs font-bold tracking-widest text-foreground uppercase mb-4">
              Community
            </h4>
            <div className="flex flex-col gap-3">
              <a
                href="#"
                className="text-xs text-muted hover:text-foreground transition-colors"
                target="_blank"
                rel="noopener noreferrer"
              >
                Discord
              </a>
              <a
                href="#"
                className="text-xs text-muted hover:text-foreground transition-colors"
                target="_blank"
                rel="noopener noreferrer"
              >
                X / Twitter
              </a>
              <a
                href="#"
                className="text-xs text-muted hover:text-foreground transition-colors"
                target="_blank"
                rel="noopener noreferrer"
              >
                YouTube
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-border-subtle pt-8 flex flex-col md:flex-row items-center justify-between text-xs text-muted tracking-wider">
          <p className="uppercase">&copy; 2026 Leetrack. All rights reserved.</p>
          <div className="flex gap-6 mt-4 md:mt-0 uppercase font-semibold">
            <Link href="#" className="hover:text-foreground transition-colors">
              Terms
            </Link>
            <Link href="#" className="hover:text-foreground transition-colors">
              Privacy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
