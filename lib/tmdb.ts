import type {
  Movie,
  TVShow,
  Season,
  Genre,
  Credits,
  SearchResult,
  TMDBResponse,
} from "@/types";

const BASE_URL = "https://api.themoviedb.org/3";
const IMAGE_BASE = "https://image.tmdb.org/t/p";

// TMDB API key is stored in .env.local as TMDB_API_KEY
const API_KEY = process.env.TMDB_API_KEY;

async function fetchFromTMDB<T>(
  endpoint: string,
  params: Record<string, string> = {}
): Promise<T> {
  const url = new URL(`${BASE_URL}${endpoint}`);
  url.searchParams.set("api_key", API_KEY!);
  url.searchParams.set("language", "en-US");
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }

  const res = await fetch(url.toString(), {
    next: { revalidate: 3600 },
  });

  if (!res.ok) {
    throw new Error(`TMDB API error: ${res.status} ${res.statusText}`);
  }

  return res.json();
}

export function getImageUrl(path: string | null, size = "w500"): string | null {
  if (!path) return null;
  return `${IMAGE_BASE}/${size}${path}`;
}

export function getTrending(
  type: "all" | "movie" | "tv",
  timeWindow: "day" | "week" = "week"
): Promise<TMDBResponse<Movie | TVShow>> {
  return fetchFromTMDB(`/trending/${type}/${timeWindow}`);
}

export function getMovieDetails(id: number): Promise<Movie> {
  return fetchFromTMDB(`/movie/${id}`, {
    append_to_response: "credits,similar",
  });
}

export function getTVDetails(id: number): Promise<TVShow> {
  return fetchFromTMDB(`/tv/${id}`, {
    append_to_response: "credits,similar",
  });
}

export function getSeasonDetails(
  id: number,
  season: number
): Promise<Season> {
  return fetchFromTMDB(`/tv/${id}/season/${season}`);
}

export function getMovieCredits(id: number): Promise<Credits> {
  return fetchFromTMDB(`/movie/${id}/credits`);
}

export function getTVCredits(id: number): Promise<Credits> {
  return fetchFromTMDB(`/tv/${id}/aggregate_credits`);
}

export function searchMulti(
  query: string,
  page = 1
): Promise<TMDBResponse<SearchResult>> {
  return fetchFromTMDB("/search/multi", { query, page: String(page) });
}

export function getGenres(type: "movie" | "tv"): Promise<{
  genres: Genre[];
}> {
  return fetchFromTMDB(`/genre/${type}/list`);
}

export function getMoviesByCategory(
  category: "popular" | "top_rated" | "now_playing" | "upcoming",
  page = 1
): Promise<TMDBResponse<Movie>> {
  return fetchFromTMDB(`/movie/${category}`, { page: String(page) });
}

export function getTVByCategory(
  category: "popular" | "top_rated" | "airing_today" | "on_the_air",
  page = 1
): Promise<TMDBResponse<TVShow>> {
  return fetchFromTMDB(`/tv/${category}`, { page: String(page) });
}

export function getSimilar(
  type: "movie" | "tv",
  id: number,
  page = 1
): Promise<TMDBResponse<Movie | TVShow>> {
  return fetchFromTMDB(`/${type}/${id}/similar`, { page: String(page) });
}

export function getDiscover(
  type: "movie" | "tv",
  params: Record<string, string>
): Promise<TMDBResponse<Movie | TVShow>> {
  return fetchFromTMDB(`/discover/${type}`, params);
}
