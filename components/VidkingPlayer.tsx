"use client";

import { useEffect, useRef, useCallback } from "react";

interface VidkingPlayerProps {
  tmdbId: number;
  type: "movie" | "tv";
  season?: number;
  episode?: number;
  savedProgress?: number;
}

export function VidkingPlayer({
  tmdbId,
  type,
  season,
  episode,
  savedProgress,
}: VidkingPlayerProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const buildUrl = useCallback(() => {
    const params = new URLSearchParams();
    params.set("color", "e50914");
    params.set("autoPlay", "true");

    if (type === "movie") {
      if (savedProgress && savedProgress > 0) {
        params.set("progress", String(savedProgress));
      }
      return `https://www.vidking.net/embed/movie/${tmdbId}?${params.toString()}`;
    }

    params.set("nextEpisode", "true");
    params.set("episodeSelector", "true");
    return `https://www.vidking.net/embed/tv/${tmdbId}/${season}/${episode}?${params.toString()}`;
  }, [tmdbId, type, season, episode, savedProgress]);

  useEffect(() => {
    function handleMessage(event: MessageEvent) {
      if (typeof event.data !== "string") return;
      try {
        const data = JSON.parse(event.data);
        if (data.type === "PLAYER_EVENT" && data.data) {
          const { currentTime, id, mediaType } = data.data;
          if (currentTime != null && id) {
            const key = `vidking_progress_${mediaType || type}_${id || tmdbId}`;
            try {
              localStorage.setItem(key, String(Math.floor(currentTime)));
            } catch {
              /* localStorage may be full or unavailable */
            }
          }
        }
      } catch {
        /* ignore non-JSON messages */
      }
    }

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [tmdbId, type]);

  return (
    <div className="w-full" style={{ aspectRatio: "16/9" }}>
      <iframe
        ref={iframeRef}
        src={buildUrl()}
        width="100%"
        height="100%"
        frameBorder="0"
        allowFullScreen
        allow="autoplay; fullscreen"
        title={
          type === "movie"
            ? `Movie ${tmdbId}`
            : `TV ${tmdbId} S${season}E${episode}`
        }
      />
    </div>
  );
}
