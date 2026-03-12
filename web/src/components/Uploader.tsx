"use client";

/**
 * Uploader.tsx — V1 Legacy Component (Deprecated in V2)
 *
 * The upload flow has been replaced by the multi-step NewSessionWizard at /app/new.
 * This component is kept for reference but no longer rendered in any route.
 *
 * If you see this rendered somewhere, redirect the page to /app/new instead.
 */

import Link from "next/link";
import { Upload } from "lucide-react";

interface UploaderProps {
  isAuthenticated: boolean;
}

export default function Uploader({ isAuthenticated }: UploaderProps) {
  return (
    <div className="w-full bg-surface/40 border border-border-subtle rounded-2xl p-10 flex flex-col items-center text-center">
      <Upload className="w-10 h-10 text-primary/40 mb-4" />
      <h3 className="font-sans font-bold text-foreground text-lg mb-2">
        Upload Moved
      </h3>
      <p className="font-sans text-sm text-muted mb-6">
        The upload flow has moved to the new session wizard.
      </p>
      {isAuthenticated ? (
        <Link
          href="/app/new"
          className="px-6 py-2.5 rounded-full bg-primary text-background font-sans font-bold text-sm hover:opacity-90 transition-opacity"
        >
          Start New Session
        </Link>
      ) : (
        <Link
          href="/login"
          className="px-6 py-2.5 rounded-full bg-primary text-background font-sans font-bold text-sm hover:opacity-90 transition-opacity"
        >
          Log In
        </Link>
      )}
    </div>
  );
}
