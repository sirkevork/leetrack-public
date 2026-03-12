"use client";

import { ChevronDown } from "lucide-react";
import { useState } from "react";

interface GenreSelectorProps {
  selectedGenre: string;
  selectedSubgenre: string;
  onGenreChange: (genre: string) => void;
  onSubgenreChange: (subgenre: string) => void;
}

// Primary genres with their subgenres
const GENRE_TREE: Record<string, string[]> = {
  Electronic: [
    "House",
    "Deep House",
    "Tech House",
    "Progressive House",
    "Techno",
    "Minimal Techno",
    "Industrial Techno",
    "Trance",
    "Progressive Trance",
    "Psytrance",
    "Drum & Bass",
    "Liquid DnB",
    "Neurofunk",
    "Dubstep",
    "Melodic Dubstep",
    "Future Bass",
    "Garage",
    "UK Garage",
    "Ambient Electronic",
    "Electronica",
    "IDM",
  ],
  "Hip Hop": [
    "Trap",
    "Melodic Trap",
    "Drill",
    "Boom Bap",
    "Lo-Fi Hip Hop",
    "Cloud Rap",
    "Phonk",
    "Jersey Club",
    "Hyperpop",
    "Emo Rap",
  ],
  Pop: [
    "Indie Pop",
    "Synth Pop",
    "Dark Pop",
    "Bedroom Pop",
    "K-Pop",
    "Dance Pop",
    "Electropop",
  ],
  "R&B": ["Contemporary R&B", "Neo Soul", "Afrobeats", "Afro R&B", "PBR&B"],
  Ambient: [
    "Dark Ambient",
    "New Age",
    "Drone",
    "Space Ambient",
    "Cinematic",
    "Study Music",
  ],
  Rock: ["Indie Rock", "Alternative", "Post-Rock", "Shoegaze", "Math Rock"],
  Jazz: ["Jazz Fusion", "Nu Jazz", "Smooth Jazz", "Jazz Hop"],
  Other: [
    "Latin",
    "Reggaeton",
    "Dancehall",
    "Soca",
    "Country",
    "Folk",
    "Experimental",
  ],
};

const PRIMARY_GENRES = Object.keys(GENRE_TREE);

export default function GenreSelector({
  selectedGenre,
  selectedSubgenre,
  onGenreChange,
  onSubgenreChange,
}: GenreSelectorProps) {
  const [genreOpen, setGenreOpen] = useState(false);
  const [subgenreOpen, setSubgenreOpen] = useState(false);

  const subgenres = selectedGenre ? GENRE_TREE[selectedGenre] || [] : [];

  return (
    <div className="flex flex-col gap-3">
      <div>
        <h3 className="text-sm font-bold text-foreground font-sans uppercase tracking-widest mb-1">
          Genre
        </h3>
        <p className="text-xs text-muted font-sans">
          The AI will apply genre-specific arrangement templates and instrument
          conventions.
        </p>
      </div>

      <div className="flex gap-3">
        {/* Primary Genre Dropdown */}
        <div className="relative flex-1">
          <button
            onClick={() => {
              setGenreOpen(!genreOpen);
              setSubgenreOpen(false);
            }}
            className="w-full flex items-center justify-between px-4 py-2.5 bg-background/50 border border-border-subtle rounded-xl text-sm font-semibold text-foreground hover:border-primary/30 transition-all"
          >
            <span className={selectedGenre ? "text-foreground" : "text-muted"}>
              {selectedGenre || "Select genre..."}
            </span>
            <ChevronDown
              className={`w-4 h-4 text-muted transition-transform ${genreOpen ? "rotate-180" : ""}`}
            />
          </button>

          {genreOpen && (
            <div className="absolute z-20 top-full mt-1 left-0 right-0 bg-surface border border-border-subtle rounded-xl shadow-2xl max-h-56 overflow-y-auto">
              {PRIMARY_GENRES.map((genre) => (
                <button
                  key={genre}
                  onClick={() => {
                    onGenreChange(genre);
                    onSubgenreChange(""); // Reset subgenre when genre changes
                    setGenreOpen(false);
                  }}
                  className={`w-full text-left px-4 py-2.5 text-sm hover:bg-surface-hover transition-colors ${
                    selectedGenre === genre
                      ? "text-primary bg-primary/5"
                      : "text-foreground"
                  }`}
                >
                  {genre}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Subgenre Dropdown — only if a primary genre is selected */}
        {selectedGenre && subgenres.length > 0 && (
          <div className="relative flex-1">
            <button
              onClick={() => {
                setSubgenreOpen(!subgenreOpen);
                setGenreOpen(false);
              }}
              className="w-full flex items-center justify-between px-4 py-2.5 bg-background/50 border border-border-subtle rounded-xl text-sm font-semibold text-foreground hover:border-primary/30 transition-all"
            >
              <span className={selectedSubgenre ? "text-foreground" : "text-muted"}>
                {selectedSubgenre || "Subgenre (optional)"}
              </span>
              <ChevronDown
                className={`w-4 h-4 text-muted transition-transform ${subgenreOpen ? "rotate-180" : ""}`}
              />
            </button>

            {subgenreOpen && (
              <div className="absolute z-20 top-full mt-1 left-0 right-0 bg-surface border border-border-subtle rounded-xl shadow-2xl max-h-56 overflow-y-auto">
                <button
                  onClick={() => {
                    onSubgenreChange("");
                    setSubgenreOpen(false);
                  }}
                  className="w-full text-left px-4 py-2.5 text-sm text-muted hover:bg-surface-hover transition-colors italic"
                >
                  None — general {selectedGenre}
                </button>
                {subgenres.map((sub) => (
                  <button
                    key={sub}
                    onClick={() => {
                      onSubgenreChange(sub);
                      setSubgenreOpen(false);
                    }}
                    className={`w-full text-left px-4 py-2.5 text-sm hover:bg-surface-hover transition-colors ${
                      selectedSubgenre === sub
                        ? "text-primary bg-primary/5"
                        : "text-foreground"
                    }`}
                  >
                    {sub}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
