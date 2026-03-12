import TriageCard, { type TriageCardProps } from "./TriageCard";

interface TriageRankingProps {
  rankedTracks: TriageCardProps[];
}

export default function TriageRanking({ rankedTracks }: TriageRankingProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {rankedTracks.map((track, index) => (
        <div
          key={track.trackId}
          className="animate-fade-in-up"
          style={{ animationDelay: `${Math.min(index * 50, 300)}ms` }}
        >
          <TriageCard {...track} />
        </div>
      ))}
    </div>
  );
}
