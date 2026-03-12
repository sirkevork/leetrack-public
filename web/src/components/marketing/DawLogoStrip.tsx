const DAWS = [
  "FL Studio",
  "Ableton Live",
  "Logic Pro",
  "Pro Tools",
  "Studio One",
  "Bitwig",
  "Cubase",
  "Reaper",
];

export default function DawLogoStrip() {
  return (
    <div className="daw-strip-section w-full border-t border-border-subtle py-14 px-6">
      <div className="max-w-7xl mx-auto">
        <p className="text-xs font-mono uppercase tracking-[0.3em] text-muted mb-8">
          Works with the tools you already use
        </p>
        <div className="flex flex-wrap items-center gap-x-10 gap-y-4">
          {DAWS.map((daw) => (
            <span
              key={daw}
              className="daw-logo-item font-sans font-bold text-lg text-foreground opacity-30 hover:opacity-70 transition-opacity duration-300 cursor-default select-none"
            >
              {daw}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
