import { Suspense } from "react";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { ContentRow } from "@/components/ContentRow";
import { TVCard } from "@/components/TVCard";
import { CastCard } from "@/components/CastCard";
import { EpisodeCard } from "@/components/EpisodeCard";
import { CardSkeleton } from "@/components/LoadingSkeleton";
import { TVSeasonSelect } from "./TVSeasonSelect";
import { getTVDetails, getSeasonDetails, getImageUrl } from "@/lib/tmdb";
import type { TVShow, Season } from "@/types";

interface TVDetailProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

function getValidSeason(
  seasons: Season[],
  preferred?: number
): Season | undefined {
  if (preferred) {
    const s = seasons.find(
      (s) => s.season_number === preferred && s.episode_count > 0
    );
    if (s) return s;
  }
  return seasons.find((s) => s.season_number > 0 && s.episode_count > 0);
}

export async function generateMetadata({ params }: TVDetailProps) {
  const { id } = await params;
  try {
    const show = await getTVDetails(Number(id));
    return {
      title: `${show.name} — FlixNow`,
      description: show.overview?.slice(0, 160),
    };
  } catch {
    return { title: "TV Show — FlixNow" };
  }
}

export default async function TVDetailPage({
  params,
  searchParams,
}: TVDetailProps) {
  const { id } = await params;
  const sp = await searchParams;
  const preferredSeason = sp.season ? Number(sp.season) : undefined;

  let show: TVShow;

  try {
    show = await getTVDetails(Number(id));
  } catch {
    notFound();
  }

  const backdropUrl = getImageUrl(show.backdrop_path, "original");
  const posterUrl = getImageUrl(show.poster_path);
  const year = show.first_air_date?.split("-")[0];

  const validSeasons = show.seasons?.filter((s) => s.season_number > 0) || [];
  const selectedSeason = getValidSeason(
    validSeasons,
    preferredSeason
  );

  let episodeData: Season | null = null;
  if (selectedSeason) {
    try {
      episodeData = await getSeasonDetails(
        show.id,
        selectedSeason.season_number
      );
    } catch {
      /* season fetch failed */
    }
  }

  return (
    <div className="space-y-8 pb-10">
      {/* Backdrop header */}
      <section className="relative flex min-h-[50vh] items-end overflow-hidden">
        {backdropUrl && (
          <Image
            src={backdropUrl}
            alt={show.name}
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
                alt={show.name}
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
                {show.name}
              </h1>
              {year && (
                <span className="text-lg text-muted-foreground">({year})</span>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {show.genres?.map((g) => (
                <Badge key={g.id} variant="outline">
                  {g.name}
                </Badge>
              ))}
              <Badge variant="default">
                {show.vote_average?.toFixed(1)}
              </Badge>
              <span className="text-sm text-muted-foreground">
                {show.number_of_seasons}{" "}
                {show.number_of_seasons === 1 ? "Season" : "Seasons"}
              </span>
            </div>
            <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
              {show.overview}
            </p>
            <div>
              <Link
                href={`/watch/tv/${show.id}/${selectedSeason?.season_number || 1}/1`}
              >
                <Button variant="default" size="lg">
                  Watch Now
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Cast */}
      {show.credits?.cast && show.credits.cast.length > 0 && (
        <section className="space-y-3 px-4 sm:px-6">
          <h2 className="text-lg font-semibold tracking-tight">Cast</h2>
          <ScrollArea>
            <div className="flex gap-4 pb-2">
              {show.credits.cast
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

      {/* Seasons & Episodes */}
      {validSeasons.length > 0 && (
        <section className="space-y-4 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <h2 className="text-lg font-semibold tracking-tight">Episodes</h2>
            <TVSeasonSelect
              showId={show.id}
              seasons={validSeasons}
              selectedSeason={selectedSeason?.season_number || 1}
            />
          </div>
          {episodeData?.episodes && episodeData.episodes.length > 0 ? (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {episodeData.episodes.map((ep) => (
                <EpisodeCard
                  key={ep.id}
                  episode={ep}
                  tvId={show.id}
                  seasonNumber={episodeData.season_number}
                />
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              No episode data available for this season.
            </p>
          )}
        </section>
      )}

      {/* Similar TV Shows */}
      <Suspense
        fallback={
          <ContentRow title="Similar Shows">
            {Array.from({ length: 8 }).map((_, i) => (
              <CardSkeleton key={i} />
            ))}
          </ContentRow>
        }
      >
        {show.similar?.results && show.similar.results.length > 0 && (
          <ContentRow title="Similar Shows">
            {show.similar.results.slice(0, 12).map((s) => (
              <TVCard key={s.id} show={s as TVShow} />
            ))}
          </ContentRow>
        )}
      </Suspense>
    </div>
  );
}
