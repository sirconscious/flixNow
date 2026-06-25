"use client";

import { useRouter } from "next/navigation";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Genre } from "@/types";

interface TVFilterProps {
  genres: Genre[];
  currentSort: string;
  currentGenre?: string;
}

const TABS = [
  { value: "popular", label: "Popular" },
  { value: "top_rated", label: "Top Rated" },
  { value: "airing_today", label: "Airing Today" },
  { value: "on_the_air", label: "On The Air" },
] as const;

export function TVFilter({ genres, currentSort, currentGenre }: TVFilterProps) {
  const router = useRouter();

  function navigate(sort: string, genre?: string, page = 1) {
    const params = new URLSearchParams({ sort, page: String(page) });
    if (genre) params.set("genre", genre);
    router.push(`/tv?${params.toString()}`);
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Tabs
        value={currentSort}
        onValueChange={(value) => navigate(value, currentGenre)}
      >
        <TabsList>
          {TABS.map((tab) => (
            <TabsTrigger key={tab.value} value={tab.value}>
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <Select
        value={currentGenre || "all"}
        onValueChange={(value) =>
          navigate(currentSort, value === "all" ? undefined : value)
        }
      >
        <SelectTrigger className="w-[140px]">
          <SelectValue placeholder="All Genres" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Genres</SelectItem>
          {genres.map((genre) => (
            <SelectItem key={genre.id} value={String(genre.id)}>
              {genre.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
