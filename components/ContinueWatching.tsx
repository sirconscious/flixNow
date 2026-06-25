"use client";

import { useState } from "react";
import { ContentRow } from "@/components/ContentRow";
import { MovieCard } from "@/components/MovieCard";
import { TVCard } from "@/components/TVCard";
import type { Movie, TVShow } from "@/types";

interface ProgressEntry {
  tmdbId: number;
  mediaType: "movie" | "tv";
  title: string;
  posterPath: string | null;
  currentTime: number;
  duration: number;
}

export function ContinueWatching() {
  const [entries] = useState<ProgressEntry[]>(() => {
    if (typeof window === "undefined") return [];

    const keys: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith("vidking_progress_")) {
        keys.push(key);
      }
    }

    const items: ProgressEntry[] = [];
    for (const key of keys) {
      try {
        const currentTime = Number(localStorage.getItem(key));
        if (!currentTime || currentTime <= 0) continue;

        const metaKey = key + "_meta";
        const metaRaw = localStorage.getItem(metaKey);
        if (metaRaw) {
          const meta = JSON.parse(metaRaw);
          items.push({ ...meta, currentTime });
        }
      } catch {
        /* skip invalid entries */
      }
    }
    return items;
  });

  if (entries.length === 0) return null;

  return (
    <ContentRow title="Continue Watching">
      {entries.map((entry) =>
        entry.mediaType === "movie" ? (
          <MovieCard
            key={entry.tmdbId}
            movie={
              {
                id: entry.tmdbId,
                title: entry.title,
                poster_path: entry.posterPath,
                vote_average: 0,
                release_date: "",
                overview: "",
                backdrop_path: null,
                genre_ids: [],
                popularity: 0,
                original_language: "en",
                vote_count: 0,
              } as Movie
            }
          />
        ) : (
          <TVCard
            key={entry.tmdbId}
            show={
              {
                id: entry.tmdbId,
                name: entry.title,
                poster_path: entry.posterPath,
                vote_average: 0,
                first_air_date: "",
                overview: "",
                backdrop_path: null,
                genre_ids: [],
                popularity: 0,
                original_language: "en",
                vote_count: 0,
                number_of_seasons: 0,
              } as TVShow
            }
          />
        )
      )}
    </ContentRow>
  );
}
