import Link from "next/link";
import Image from "next/image";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getImageUrl } from "@/lib/tmdb";
import type { Movie } from "@/types";

interface MovieCardProps {
  movie: Movie;
}

export function MovieCard({ movie }: MovieCardProps) {
  const posterUrl = getImageUrl(movie.poster_path);
  const year = movie.release_date?.split("-")[0];

  return (
    <Link href={`/movie/${movie.id}`} className="block">
      <Card className="group/card w-[160px] shrink-0 overflow-hidden transition-all duration-200 hover:scale-105 hover:shadow-lg sm:w-[180px]">
        <div className="relative aspect-[2/3] w-full overflow-hidden">
          {posterUrl ? (
            <Image
              src={posterUrl}
              alt={movie.title}
              fill
              sizes="180px"
              className="object-cover"
              preload={false}
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-muted text-muted-foreground text-xs">
              No Poster
            </div>
          )}
        </div>
        <div className="p-2">
          <h3 className="truncate text-sm font-medium leading-tight">
            {movie.title}
          </h3>
          <div className="mt-1 flex items-center gap-2">
            {year && (
              <span className="text-xs text-muted-foreground">{year}</span>
            )}
            <Badge variant="outline" className="ml-auto text-xs">
              {movie.vote_average?.toFixed(1)}
            </Badge>
          </div>
        </div>
      </Card>
    </Link>
  );
}
