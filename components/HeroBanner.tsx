import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { getImageUrl } from "@/lib/tmdb";
import type { Movie, TVShow } from "@/types";

interface HeroBannerProps {
  item: Movie | TVShow;
}

export function HeroBanner({ item }: HeroBannerProps) {
  const backdropUrl = getImageUrl(item.backdrop_path, "original");
  const title = "title" in item ? item.title : item.name;
  const href = "title" in item ? `/movie/${item.id}` : `/tv/${item.id}`;

  return (
    <section className="relative flex min-h-[60vh] items-end overflow-hidden">
      {backdropUrl && (
        <Image
          src={backdropUrl}
          alt={title}
          fill
          sizes="100vw"
          className="object-cover"
          priority
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
      <div className="relative z-10 flex w-full max-w-4xl flex-col gap-4 p-6 pb-12 sm:p-10 sm:pb-16">
        <h1 className="text-3xl font-bold tracking-tighter text-foreground sm:text-4xl md:text-5xl">
          {title}
        </h1>
        <p className="line-clamp-3 max-w-2xl text-sm text-muted-foreground sm:text-base">
          {item.overview}
        </p>
        <div className="flex flex-wrap gap-3">
          <Link href={`/watch${href}`}>
            <Button variant="default" size="lg">
              Watch Now
            </Button>
          </Link>
          <Link href={href}>
            <Button variant="outline" size="lg">
              More Info
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
