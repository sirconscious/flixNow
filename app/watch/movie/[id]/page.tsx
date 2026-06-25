"use client";

import { use, useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { VidkingPlayer } from "@/components/VidkingPlayer";
import { ContentRow } from "@/components/ContentRow";
import { MovieCard } from "@/components/MovieCard";
import { getMovieDetails } from "@/lib/tmdb";
import type { Movie } from "@/types";

interface WatchMovieProps {
  params: Promise<{ id: string }>;
}

export default function WatchMoviePage({ params }: WatchMovieProps) {
  const { id } = use(params);
  const [movie, setMovie] = useState<Movie | null>(null);
  const [savedProgress] = useState<number>(() => {
    if (typeof window !== "undefined") {
      try {
        const key = `vidking_progress_movie_${id}`;
        const saved = localStorage.getItem(key);
        return saved ? Number(saved) : 0;
      } catch {
        /* localStorage unavailable */
      }
    }
    return 0;
  });

  useEffect(() => {
    async function fetchMovie() {
      try {
        const data = await getMovieDetails(Number(id));
        setMovie(data);
      } catch {
        /* movie fetch failed silently on client */
      }
    }
    fetchMovie();
  }, [id]);

  return (
    <div className="space-y-6 pb-10">
      {/* Player */}
      <section className="w-full bg-black">
        <div className="mx-auto max-w-5xl px-4 pt-4 sm:px-6">
          <VidkingPlayer
            tmdbId={Number(id)}
            type="movie"
            savedProgress={savedProgress}
          />
        </div>
      </section>

      {/* Details */}
      {movie && (
        <section className="space-y-4 px-4 sm:px-6">
          <div className="max-w-3xl">
            <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
              {movie.title}
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <Badge variant="default">
                {movie.vote_average?.toFixed(1)}
              </Badge>
              {movie.release_date && (
                <span className="text-sm text-muted-foreground">
                  {movie.release_date}
                </span>
              )}
              {movie.runtime && (
                <span className="text-sm text-muted-foreground">
                  {Math.floor(movie.runtime / 60)}h {movie.runtime % 60}m
                </span>
              )}
              {movie.genres?.map((g) => (
                <Badge key={g.id} variant="outline">
                  {g.name}
                </Badge>
              ))}
            </div>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              {movie.overview}
            </p>
          </div>
        </section>
      )}

      {/* Similar */}
      {movie?.similar?.results && movie.similar.results.length > 0 && (
        <ContentRow title="Similar Movies">
          {movie.similar.results.slice(0, 12).map((m) => (
            <MovieCard key={m.id} movie={m as Movie} />
          ))}
        </ContentRow>
      )}
    </div>
  );
}
