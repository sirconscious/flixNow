import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { GridSkeleton } from "@/components/LoadingSkeleton";
import { searchMulti, getImageUrl } from "@/lib/tmdb";
import type { SearchResult } from "@/types";

interface SearchPageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

function SearchResultCard({ result }: { result: SearchResult }) {
  const title = "title" in result ? result.title : result.name;
  const year = (result.release_date || result.first_air_date)?.split("-")[0];
  const href = result.media_type === "movie" ? `/movie/${result.id}` : `/tv/${result.id}`;
  const posterUrl = getImageUrl(result.poster_path);

  return (
    <Link href={href}>
      <Card className="flex flex-row gap-3 overflow-hidden transition-all duration-200 hover:shadow-lg">
        <div className="relative aspect-[2/3] w-20 shrink-0 overflow-hidden sm:w-24">
          {posterUrl ? (
            <Image
              src={posterUrl}
              alt={title || ""}
              fill
              sizes="96px"
              className="object-cover"
              preload={false}
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-muted text-[10px] text-muted-foreground">
              No Poster
            </div>
          )}
        </div>
        <div className="flex flex-col justify-center gap-1 py-2 pr-3">
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-[10px]">
              {result.media_type === "movie" ? "Movie" : "TV"}
            </Badge>
            {year && (
              <span className="text-xs text-muted-foreground">{year}</span>
            )}
          </div>
          <h3 className="text-sm font-medium leading-tight">
            {title || "Unknown"}
          </h3>
          <p className="line-clamp-2 text-xs text-muted-foreground">
            {result.overview || "No overview available."}
          </p>
        </div>
      </Card>
    </Link>
  );
}

export default async function SearchPage({
  searchParams,
}: SearchPageProps) {
  const sp = await searchParams;
  const query = sp.q as string | undefined;

  if (!query || !query.trim()) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-20 px-4 text-center">
        <h1 className="text-2xl font-bold tracking-tight">Search</h1>
        <p className="text-muted-foreground">
          Use the search bar above to find movies and TV shows.
        </p>
      </div>
    );
  }

  const data = await searchMulti(query);

  return (
    <div className="space-y-6 px-4 py-6 sm:px-6">
      <h1 className="text-2xl font-bold tracking-tight">
        Results for &ldquo;{query}&rdquo;
      </h1>

      <Suspense fallback={<GridSkeleton count={6} />}>
        {data.results.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {data.results
              .filter((r) => r.media_type !== "person")
              .map((result) => (
                <SearchResultCard key={`${result.media_type}-${result.id}`} result={result} />
              ))}
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4 py-20 text-center">
            <p className="text-muted-foreground">
              No results found for &ldquo;{query}&rdquo;
            </p>
          </div>
        )}
      </Suspense>
    </div>
  );
}
