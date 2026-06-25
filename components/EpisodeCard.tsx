import Link from "next/link";
import Image from "next/image";
import { Card, CardContent } from "@/components/ui/card";
import { getImageUrl } from "@/lib/tmdb";
import type { Episode } from "@/types";

interface EpisodeCardProps {
  episode: Episode;
  tvId: number;
  seasonNumber: number;
}

export function EpisodeCard({ episode, tvId, seasonNumber }: EpisodeCardProps) {
  const stillUrl = getImageUrl(episode.still_path);

  return (
    <Link href={`/watch/tv/${tvId}/${seasonNumber}/${episode.episode_number}`}>
      <Card className="flex flex-row gap-3 overflow-hidden transition-all duration-200 hover:shadow-lg sm:flex-col">
        <div className="relative aspect-video w-32 shrink-0 overflow-hidden sm:w-full">
          {stillUrl ? (
            <Image
              src={stillUrl}
              alt={episode.name}
              fill
              sizes="(max-width: 640px) 128px, 100vw"
              className="object-cover"
              preload={false}
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-muted text-muted-foreground text-xs">
              No Image
            </div>
          )}
        </div>
        <CardContent className="flex min-w-0 flex-col justify-center gap-1 py-2 pr-3 sm:p-3">
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">
              S{seasonNumber.toString().padStart(2, "0")}E
              {episode.episode_number.toString().padStart(2, "0")}
            </span>
            <span className="text-xs text-muted-foreground">
              {episode.air_date}
            </span>
          </div>
          <h3 className="truncate text-sm font-medium">{episode.name}</h3>
          <p className="line-clamp-2 text-xs text-muted-foreground">
            {episode.overview || "No overview available."}
          </p>
        </CardContent>
      </Card>
    </Link>
  );
}
