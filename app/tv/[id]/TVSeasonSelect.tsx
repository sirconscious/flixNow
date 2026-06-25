"use client";

import { useRouter } from "next/navigation";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Season } from "@/types";

interface TVSeasonSelectProps {
  showId: number;
  seasons: Season[];
  selectedSeason: number;
}

export function TVSeasonSelect({
  showId,
  seasons,
  selectedSeason,
}: TVSeasonSelectProps) {
  const router = useRouter();

  return (
    <Select
      value={String(selectedSeason)}
      onValueChange={(value) => {
        router.push(`/tv/${showId}?season=${value}`);
      }}
    >
      <SelectTrigger className="w-[180px]">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {seasons.map((season) => (
          <SelectItem key={season.id} value={String(season.season_number)}>
            {season.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
