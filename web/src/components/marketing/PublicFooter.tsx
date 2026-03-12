import Link from "next/link";

const PRODUCT_LINKS = [
  { label: "How It Works", href: "/how-it-works" },
  { label: "Features", href: "/features" },
  { label: "Pricing", href: "/pricing" },
  { label: "About", href: "/about" },
];

const RESOURCE_LINKS = [
  { label: "Blog", href: "/blog" },
  { label: "Genre Library", href: "/app/genres" },
  { label: "API Docs", href: "/developers" },
];

const SOCIAL_LINKS = [
  { label: "Discord", href: "#" },
  { label: "X / Twitter", href: "#" },
  { label: "Instagram", href: "#" },
];

export default function PublicFooter() {
  return (
    <footer className="w-full border-t border-border-subtle py-20 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-12 mb-16">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-8 h-8 rounded-md bg-surface border border-primary/30 text-primary flex items-center justify-center font-bold tracking-tighter font-sans text-sm">
                LT
              </div>
              <span className="font-bold text-lg text-foreground">Leetrack</span>
            </div>
            <p className="text-xs text-muted leading-relaxed max-w-[180px]">
              The only AI coaching tool designed to help music producers finish
              their tracks.
            </p>
          </div>

          {/* Product */}
          <div>
            <h5 className="text-xs font-mono uppercase tracking-widest text-primary mb-6">
              Product
            </h5>
            <div className="flex flex-col gap-4">
              {PRODUCT_LINKS.map(({ label, href }) => (
                <Link
                  key={label}
                  href={href}
                  className="text-sm text-muted hover:text-foreground transition-colors"
                >
                  {label}
                </Link>
              ))}
            </div>
          </div>

          {/* Resources */}
          <div>
            <h5 className="text-xs font-mono uppercase tracking-widest text-primary mb-6">
              Resources
            </h5>
            <div className="flex flex-col gap-4">
              {RESOURCE_LINKS.map(({ label, href }) => (
                <Link
                  key={label}
                  href={href}
                  className="text-sm text-muted hover:text-foreground transition-colors"
                >
                  {label}
                </Link>
              ))}
            </div>
          </div>

          {/* Connect */}
          <div>
            <h5 className="text-xs font-mono uppercase tracking-widest text-primary mb-6">
              Connect
            </h5>
            <div className="flex flex-col gap-4">
              {SOCIAL_LINKS.map(({ label, href }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-muted hover:text-foreground transition-colors"
                >
                  {label}
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-border-subtle pt-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <span className="text-xs font-mono text-muted/50 uppercase tracking-[0.2em]">
            © 2026 Leetrack AI. All rights reserved.
          </span>
          <div className="flex gap-8 text-xs font-mono text-muted/50 uppercase tracking-widest">
            <Link href="#" className="hover:text-foreground transition-colors">
              Privacy Policy
            </Link>
            <Link href="#" className="hover:text-foreground transition-colors">
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
