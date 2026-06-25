import Image from "next/image";
import { getImageUrl } from "@/lib/tmdb";
import type { Cast } from "@/types";

interface CastCardProps {
  cast: Cast;
}

export function CastCard({ cast }: CastCardProps) {
  const profileUrl = getImageUrl(cast.profile_path);

  return (
    <div className="w-[120px] shrink-0 text-center">
      <div className="relative mx-auto mb-1 size-[80px] overflow-hidden rounded-full">
        {profileUrl ? (
          <Image
            src={profileUrl}
            alt={cast.name}
            fill
            sizes="80px"
            className="object-cover"
            preload={false}
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-muted text-[10px] text-muted-foreground">
            No Photo
          </div>
        )}
      </div>
      <p className="truncate text-xs font-medium">{cast.name}</p>
      <p className="truncate text-[10px] text-muted-foreground">
        {cast.character}
      </p>
    </div>
  );
}
