import { Suspense } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { TVCard } from "@/components/TVCard";
import { GridSkeleton } from "@/components/LoadingSkeleton";
import { TVFilter } from "./TVFilter";
import { getTVByCategory, getGenres } from "@/lib/tmdb";
import type { TVShow } from "@/types";

interface TVPageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function TVPage({ searchParams }: TVPageProps) {
  const sp = await searchParams;
  const sort = (sp.sort as string) || "popular";
  const genre = sp.genre as string | undefined;
  const page = Math.max(1, Number(sp.page) || 1);

  const [data, genresData] = await Promise.all([
    getTVByCategory(sort as TVCategory, page),
    getGenres("tv"),
  ]);

  let shows = data.results as TVShow[];
  if (genre) {
    const genreId = Number(genre);
    shows = shows.filter((s) => s.genre_ids?.includes(genreId));
  }

  return (
    <div className="space-y-6 px-4 py-6 sm:px-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold tracking-tight">TV Shows</h1>
        <TVFilter
          genres={genresData.genres}
          currentSort={sort}
          currentGenre={genre}
        />
      </div>

      <Suspense fallback={<GridSkeleton />} key={`${sort}-${genre}-${page}`}>
        {shows.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {shows.map((show) => (
              <TVCard key={show.id} show={show} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4 py-20 text-center">
            <p className="text-muted-foreground">No TV shows found.</p>
            <Button variant="outline" asChild>
              <Link href="/tv">Clear Filters</Link>
            </Button>
          </div>
        )}
      </Suspense>

      <div className="flex items-center justify-center gap-4">
        <Button
          variant="outline"
          disabled={page <= 1}
          asChild={page > 1}
        >
          {page > 1 ? (
            <Link href={`/tv?sort=${sort}&page=${page - 1}${genre ? `&genre=${genre}` : ""}`}>
              Previous
            </Link>
          ) : (
            <span>Previous</span>
          )}
        </Button>
        <span className="text-sm text-muted-foreground">
          Page {page} of {data.total_pages}
        </span>
        <Button
          variant="outline"
          disabled={page >= data.total_pages}
          asChild={page < data.total_pages}
        >
          {page < data.total_pages ? (
            <Link href={`/tv?sort=${sort}&page=${page + 1}${genre ? `&genre=${genre}` : ""}`}>
              Next
            </Link>
          ) : (
            <span>Next</span>
          )}
        </Button>
      </div>
    </div>
  );
}

type TVCategory =
  | "popular"
  | "top_rated"
  | "airing_today"
  | "on_the_air";
