import { Library } from "lucide-react";

interface GenreBadgeProps {
  genre: string;
  subgenre?: string | null;
}

export default function GenreBadge({ genre, subgenre }: GenreBadgeProps) {
  const display = subgenre ? `${genre} / ${subgenre}` : genre;

  if (!genre) return null;

  return (
    <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-primary/10 border border-primary/20 rounded-full text-xs font-semibold text-primary">
      <Library className="w-3 h-3" />
      {display}
    </div>
  );
}
