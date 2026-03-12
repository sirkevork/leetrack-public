"use client";

import { useState, useRef } from "react";
import { Upload, X, Music2, Layers } from "lucide-react";

interface FileDropzoneProps {
  onFileSelected: (file: File) => void;
  onModeChange?: (mode: "full-mix" | "stems") => void;
  acceptedFile: File | null;
  onEject: () => void;
  mode: "full-mix" | "stems";
}

export default function FileDropzone({
  onFileSelected,
  onModeChange,
  acceptedFile,
  onEject,
  mode,
}: FileDropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const ACCEPTED_TYPES = ["audio/wav", "audio/mpeg", "audio/flac", "audio/x-flac"];
  const ACCEPTED_EXT = [".wav", ".mp3", ".flac"];

  const validateFile = (file: File): boolean => {
    const isValidType =
      ACCEPTED_TYPES.some((t) => file.type.includes(t.replace("audio/", ""))) ||
      ACCEPTED_EXT.some((ext) => file.name.toLowerCase().endsWith(ext));
    return isValidType;
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file && validateFile(file)) {
      onFileSelected(file);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && validateFile(file)) {
      onFileSelected(file);
    }
    // Reset input so the same file can be re-selected
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  // If a file is selected, show the file info card
  if (acceptedFile) {
    return (
      <div className="w-full bg-background/50 border border-primary/30 rounded-xl p-4 flex items-center justify-between shadow-[0_0_10px_rgba(166,236,224,0.05)]">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
            <Music2 className="w-4 h-4 text-primary" />
          </div>
          <div className="overflow-hidden">
            <p className="text-sm font-semibold text-foreground font-sans truncate">
              {acceptedFile.name}
            </p>
            <p className="text-xs text-muted font-mono">
              {formatFileSize(acceptedFile.size)} &middot; {acceptedFile.type || "audio"}
            </p>
          </div>
        </div>
        <button
          onClick={onEject}
          className="flex items-center gap-1 text-xs text-red-400 hover:text-red-300 font-mono uppercase tracking-widest shrink-0 ml-4 transition-colors"
        >
          <X className="w-3.5 h-3.5" />
          Eject
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Upload Mode Toggle */}
      {onModeChange && (
        <div className="flex rounded-lg border border-border-subtle overflow-hidden w-fit">
          <button
            onClick={() => onModeChange("full-mix")}
            className={`flex items-center gap-1.5 px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-all ${
              mode === "full-mix"
                ? "bg-primary/10 text-primary border-r border-primary/20"
                : "text-muted hover:text-foreground border-r border-border-subtle"
            }`}
          >
            <Music2 className="w-3.5 h-3.5" />
            Full Mix
          </button>
          <button
            onClick={() => onModeChange("stems")}
            className={`flex items-center gap-1.5 px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-all ${
              mode === "stems"
                ? "bg-primary/10 text-primary"
                : "text-muted hover:text-foreground"
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            Stems
          </button>
        </div>
      )}

      {/* Drop Zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`w-full border-2 border-dashed rounded-2xl py-16 flex flex-col items-center cursor-pointer transition-all duration-300 ${
          isDragging
            ? "border-primary/60 bg-primary/5 shadow-[0_0_30px_rgba(166,236,224,0.1)]"
            : "border-border-subtle hover:border-primary/30 hover:bg-primary/3"
        }`}
      >
        <div
          className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-5 transition-transform ${
            isDragging ? "scale-110 bg-primary/20" : "bg-surface"
          }`}
        >
          <Upload
            className={`w-7 h-7 transition-colors ${
              isDragging ? "text-primary" : "text-muted"
            }`}
          />
        </div>
        <p className="text-base font-bold font-sans text-foreground mb-2">
          {isDragging ? "Drop to upload" : "Drag your track here"}
        </p>
        <p className="text-sm text-muted font-sans mb-4">
          or click to browse files
        </p>
        <span className="text-xs font-mono text-muted/60 uppercase tracking-widest bg-surface border border-border-subtle px-3 py-1 rounded-full">
          WAV &bull; MP3 &bull; FLAC
        </span>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        className="hidden"
        accept=".wav,.mp3,.flac,audio/wav,audio/mpeg,audio/flac"
        onChange={handleFileInput}
      />
    </div>
  );
}
