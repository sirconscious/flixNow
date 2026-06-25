"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { VidkingPlayer } from "@/components/VidkingPlayer";
import { EpisodeCard } from "@/components/EpisodeCard";
import { getTVDetails, getSeasonDetails } from "@/lib/tmdb";
import type { TVShow, Season } from "@/types";

interface WatchTVProps {
  params: Promise<{ id: string; season: string; episode: string }>;
}

export default function WatchTVPage({ params }: WatchTVProps) {
  const { id, season, episode } = use(params);
  const [show, setShow] = useState<TVShow | null>(null);
  const [seasonData, setSeasonData] = useState<Season | null>(null);

  const tmdbId = Number(id);
  const seasonNum = Number(season);
  const episodeNum = Number(episode);

  useEffect(() => {
    async function fetchData() {
      try {
        const [showData, epData] = await Promise.all([
          getTVDetails(tmdbId),
          getSeasonDetails(tmdbId, seasonNum),
        ]);
        setShow(showData);
        setSeasonData(epData);
      } catch {
        /* fetch failed silently on client */
      }
    }
    fetchData();
  }, [tmdbId, seasonNum]);

  const currentEpisode = seasonData?.episodes?.find(
    (e) => e.episode_number === episodeNum
  );

  const prevEpisode =
    episodeNum > 1
      ? seasonData?.episodes?.find((e) => e.episode_number === episodeNum - 1)
      : null;

  const nextEpisode = seasonData?.episodes?.find(
    (e) => e.episode_number === episodeNum + 1
  );

  return (
    <div className="space-y-6 pb-10">
      {/* Player */}
      <section className="w-full bg-black">
        <div className="mx-auto max-w-5xl px-4 pt-4 sm:px-6">
          <VidkingPlayer
            tmdbId={tmdbId}
            type="tv"
            season={seasonNum}
            episode={episodeNum}
          />
        </div>
      </section>

      {/* Episode Details & Navigation */}
      <section className="space-y-4 px-4 sm:px-6">
        <div className="max-w-3xl">
          <div className="flex flex-wrap items-center gap-2">
            {show && (
              <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
                {show.name}
              </h1>
            )}
            <span className="text-sm text-muted-foreground">
              S{seasonNum.toString().padStart(2, "0")}E
              {episodeNum.toString().padStart(2, "0")}
            </span>
          </div>

          {currentEpisode && (
            <div className="mt-3 space-y-2">
              <h2 className="text-lg font-semibold">{currentEpisode.name}</h2>
              <div className="flex items-center gap-2">
                {currentEpisode.air_date && (
                  <span className="text-sm text-muted-foreground">
                    {currentEpisode.air_date}
                  </span>
                )}
                {currentEpisode.vote_average > 0 && (
                  <Badge variant="outline">
                    {currentEpisode.vote_average.toFixed(1)}
                  </Badge>
                )}
              </div>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {currentEpisode.overview || "No overview available."}
              </p>
            </div>
          )}

          {/* Navigation */}
          <div className="mt-4 flex items-center gap-3">
            {prevEpisode ? (
              <Button variant="outline" asChild>
                <Link
                  href={`/watch/tv/${id}/${season}/${episodeNum - 1}`}
                >
                  Previous Episode
                </Link>
              </Button>
            ) : (
              <Button variant="outline" disabled>
                Previous Episode
              </Button>
            )}
            {nextEpisode ? (
              <Button variant="default" asChild>
                <Link
                  href={`/watch/tv/${id}/${season}/${episodeNum + 1}`}
                >
                  Next Episode
                </Link>
              </Button>
            ) : (
              <Button variant="default" disabled>
                Next Episode
              </Button>
            )}
          </div>
        </div>
      </section>

      {/* Current Season Episode List */}
      {seasonData?.episodes && seasonData.episodes.length > 0 && (
        <section className="space-y-3 px-4 sm:px-6">
          <h3 className="text-sm font-semibold text-muted-foreground">
            Season {seasonNum} Episodes
          </h3>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {seasonData.episodes.map((ep) => (
              <EpisodeCard
                key={ep.id}
                episode={ep}
                tvId={tmdbId}
                seasonNumber={seasonNum}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
