import Link from "next/link";
import { AlertCircle } from "lucide-react";

export const metadata = {
  title: "Authentication Error | Leetrack",
};

export default function AuthCodeErrorPage() {
  return (
    <main className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="bg-surface/40 border border-border-subtle rounded-2xl p-10 max-w-md w-full text-center">
        <AlertCircle className="w-10 h-10 text-muted/40 mb-4 mx-auto" />

        <p className="font-mono text-[10px] uppercase tracking-widest text-muted mb-3">
          Authentication Error
        </p>

        <h1 className="font-sans font-extrabold text-2xl text-foreground mb-3">
          Something went wrong
        </h1>

        <p className="font-sans text-sm text-muted/80 leading-relaxed mb-8">
          Your sign-in link may have expired or already been used. Please try
          signing in again.
        </p>

        <div className="flex gap-3 justify-center">
          <Link
            href="/login"
            className="bg-secondary text-white rounded-full px-6 py-2.5 font-sans font-bold text-sm hover:opacity-90 transition-opacity shadow-[0_0_15px_rgba(4,150,255,0.2)]"
          >
            Try Again
          </Link>

          <Link
            href="/"
            className="border border-border-subtle rounded-full px-6 py-2.5 font-sans font-bold text-sm text-muted hover:text-foreground hover:border-primary/30 transition-all"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </main>
  );
}
