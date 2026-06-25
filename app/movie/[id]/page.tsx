import { Suspense } from "react";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { ContentRow } from "@/components/ContentRow";
import { MovieCard } from "@/components/MovieCard";
import { CastCard } from "@/components/CastCard";
import { CardSkeleton } from "@/components/LoadingSkeleton";
import { getMovieDetails, getImageUrl } from "@/lib/tmdb";
import type { Movie } from "@/types";

interface MovieDetailProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: MovieDetailProps) {
  const { id } = await params;
  try {
    const movie = await getMovieDetails(Number(id));
    return {
      title: `${movie.title} — FlixNow`,
      description: movie.overview?.slice(0, 160),
    };
  } catch {
    return { title: "Movie — FlixNow" };
  }
}

export default async function MovieDetailPage({
  params,
}: MovieDetailProps) {
  const { id } = await params;
  let movie: Movie;

  try {
    movie = await getMovieDetails(Number(id));
  } catch {
    notFound();
  }

  const backdropUrl = getImageUrl(movie.backdrop_path, "original");
  const posterUrl = getImageUrl(movie.poster_path);
  const year = movie.release_date?.split("-")[0];

  return (
    <div className="space-y-8 pb-10">
      {/* Backdrop header */}
      <section className="relative flex min-h-[50vh] items-end overflow-hidden">
        {backdropUrl && (
          <Image
            src={backdropUrl}
            alt={movie.title}
            fill
            sizes="100vw"
            className="object-cover"
            priority
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
        <div className="relative z-10 flex w-full flex-col gap-4 p-6 pb-12 sm:flex-row sm:items-end sm:gap-6 sm:p-10 sm:pb-16">
          {posterUrl && (
            <div className="hidden w-48 shrink-0 sm:block">
              <Image
                src={posterUrl}
                alt={movie.title}
                width={192}
                height={288}
                className="rounded-xl shadow-lg"
                preload={false}
              />
            </div>
          )}
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl md:text-4xl">
                {movie.title}
              </h1>
              {year && (
                <span className="text-lg text-muted-foreground">({year})</span>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {movie.genres?.map((g) => (
                <Badge key={g.id} variant="outline">
                  {g.name}
                </Badge>
              ))}
              <Badge variant="default">
                {movie.vote_average?.toFixed(1)}
              </Badge>
              {movie.runtime && (
                <span className="text-sm text-muted-foreground">
                  {Math.floor(movie.runtime / 60)}h {movie.runtime % 60}m
                </span>
              )}
            </div>
            <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
              {movie.overview}
            </p>
            <div>
              <Link href={`/watch/movie/${movie.id}`}>
                <Button variant="default" size="lg">
                  Watch Now
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Cast */}
      {movie.credits?.cast && movie.credits.cast.length > 0 && (
        <section className="space-y-3 px-4 sm:px-6">
          <h2 className="text-lg font-semibold tracking-tight">Cast</h2>
          <ScrollArea>
            <div className="flex gap-4 pb-2">
              {movie.credits.cast
                .sort((a, b) => a.order - b.order)
                .slice(0, 20)
                .map((person) => (
                  <CastCard key={person.id} cast={person} />
                ))}
            </div>
            <ScrollBar orientation="horizontal" />
          </ScrollArea>
        </section>
      )}

      {/* Similar movies */}
      <Suspense
        fallback={
          <ContentRow title="Similar Movies">
            {Array.from({ length: 8 }).map((_, i) => (
              <CardSkeleton key={i} />
            ))}
          </ContentRow>
        }
      >
        {movie.similar?.results && movie.similar.results.length > 0 && (
          <ContentRow title="Similar Movies">
            {movie.similar.results.slice(0, 12).map((m) => (
              <MovieCard key={m.id} movie={m as Movie} />
            ))}
          </ContentRow>
        )}
      </Suspense>
    </div>
  );
}
