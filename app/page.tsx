import { Suspense } from "react";
import { HeroBanner } from "@/components/HeroBanner";
import { ContentRow } from "@/components/ContentRow";
import { MovieCard } from "@/components/MovieCard";
import { TVCard } from "@/components/TVCard";
import { CardSkeleton, BannerSkeleton } from "@/components/LoadingSkeleton";
import { ContinueWatching } from "@/components/ContinueWatching";
import {
  getTrending,
  getMoviesByCategory,
  getTVByCategory,
} from "@/lib/tmdb";
import type { Movie, TVShow } from "@/types";

export default async function HomePage() {
  const [trendingAll, trendingMovies, trendingTV, topRated, popularTV] =
    await Promise.all([
      getTrending("all", "week"),
      getTrending("movie", "week"),
      getTrending("tv", "week"),
      getMoviesByCategory("top_rated"),
      getTVByCategory("popular"),
    ]);

  const heroItem = trendingAll.results[0] as Movie | TVShow | undefined;

  return (
    <div className="space-y-8 pb-10">
      <Suspense fallback={<BannerSkeleton />}>
        {heroItem && <HeroBanner item={heroItem} />}
      </Suspense>

      <Suspense
        fallback={
          <ContentRow title="Trending Movies">
            {Array.from({ length: 8 }).map((_, i) => (
              <CardSkeleton key={i} />
            ))}
          </ContentRow>
        }
      >
        <ContentRow title="Trending Movies">
          {trendingMovies.results.map((movie) => (
            <MovieCard key={movie.id} movie={movie as Movie} />
          ))}
        </ContentRow>
      </Suspense>

      <Suspense
        fallback={
          <ContentRow title="Trending TV Shows">
            {Array.from({ length: 8 }).map((_, i) => (
              <CardSkeleton key={i} />
            ))}
          </ContentRow>
        }
      >
        <ContentRow title="Trending TV Shows">
          {trendingTV.results.map((show) => (
            <TVCard key={show.id} show={show as TVShow} />
          ))}
        </ContentRow>
      </Suspense>

      <Suspense
        fallback={
          <ContentRow title="Top Rated Movies">
            {Array.from({ length: 8 }).map((_, i) => (
              <CardSkeleton key={i} />
            ))}
          </ContentRow>
        }
      >
        <ContentRow title="Top Rated Movies">
          {topRated.results.map((movie) => (
            <MovieCard key={movie.id} movie={movie} />
          ))}
        </ContentRow>
      </Suspense>

      <Suspense
        fallback={
          <ContentRow title="Popular TV Shows">
            {Array.from({ length: 8 }).map((_, i) => (
              <CardSkeleton key={i} />
            ))}
          </ContentRow>
        }
      >
        <ContentRow title="Popular TV Shows">
          {popularTV.results.map((show) => (
            <TVCard key={show.id} show={show} />
          ))}
        </ContentRow>
      </Suspense>

      <ContinueWatching />
    </div>
  );
}
