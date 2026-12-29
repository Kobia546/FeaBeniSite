"use client";

import { useEffect, useRef, useState } from "react";

type Program = {
  id: string;
  title: string;
  youtube_video_id: string | null;
  source_type?: string;
  media_url?: string | null;
};

type YouTubePlayer = {
  destroy: () => void;
  seekTo?: (seconds: number, allowSeekAhead: boolean) => void;
  playVideo?: () => void;
};

type YouTubeApi = {
  Player: new (
    element: HTMLIFrameElement,
    options: {
      videoId: string;
      playerVars?: Record<string, number | string>;
      events: {
        onStateChange: (event: { data: number }) => void;
      };
    },
  ) => YouTubePlayer;
  PlayerState: { ENDED: number };
};

declare global {
  interface Window {
    YT?: YouTubeApi;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let youtubeApiPromise: Promise<YouTubeApi> | null = null;

function loadYouTubeApi(): Promise<YouTubeApi> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("YouTube API unavailable outside the browser"));
  }
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (!youtubeApiPromise) {
    youtubeApiPromise = new Promise((resolve) => {
      const previousCallback = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        previousCallback?.();
        if (window.YT) resolve(window.YT);
      };
      if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
        const script = document.createElement("script");
        script.src = "https://www.youtube.com/iframe_api";
        document.head.appendChild(script);
      }
    });
  }
  return youtubeApiPromise;
}

export default function TvPlayer({ programs, initialProgramId, autoAdvance = true }: { programs: Program[]; initialProgramId?: string; autoAdvance?: boolean }) {
  const [index, setIndex] = useState(() => Math.max(0, programs.findIndex((program) => program.id === initialProgramId)));
  const youtubeFrameRef = useRef<HTMLIFrameElement>(null);

  const current = programs.length ? programs[index % programs.length] : undefined;
  const next = () => { if (autoAdvance && programs.length > 1) setIndex((value) => (value + 1) % programs.length); };
  const uploaded = current?.source_type === "upload" && current.media_url;
  const youtubeId = !uploaded ? current?.youtube_video_id : null;

  useEffect(() => {
    if (!youtubeId || !youtubeFrameRef.current) return;
    let player: YouTubePlayer | undefined;
    let cancelled = false;

    loadYouTubeApi()
      .then((YT) => {
        if (cancelled || !youtubeFrameRef.current) return;
        player = new YT.Player(youtubeFrameRef.current, {
          videoId: youtubeId,
          playerVars: {
            autoplay: 1,
            mute: 1,
            rel: 0,
            playsinline: 1,
            enablejsapi: 1,
          },
          events: {
            onStateChange: (event) => {
              if (event.data === YT.PlayerState.ENDED) {
                if (!autoAdvance && programs.length === 1) { player?.seekTo?.(0, true); player?.playVideo?.(); }
                else next();
              }
            },
          },
        });
      })
      .catch((error) => console.error("MC2G TV YouTube player error:", error));

    return () => {
      cancelled = true;
      player?.destroy();
    };
  }, [youtubeId, autoAdvance, programs.length]);

  if (!programs.length || !current) {
    return (
      <div style={{ aspectRatio: "16 / 9", display: "grid", placeItems: "center", background: "radial-gradient(ellipse,#285ca9,#061535)", borderRadius: 10, color: "#fff", textAlign: "center", padding: 24 }}>
        <div>
          <div style={{ fontSize: 54 }}>▶</div>
          <strong>MC2G TV</strong>
          <p style={{ fontSize: 13, color: "#dce7fb" }}>La programmation apparaîtra ici dès l’ajout des premières vidéos.</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ position: "relative", background: "#07152f", borderRadius: 10, overflow: "hidden" }}>
      <div className="mc-tv-player-screen" style={{ aspectRatio: "16 / 9", width: "100%", overflow: "hidden", lineHeight: 0 }}>
        {uploaded ? (
          <video
            key={current.id}
            src={current.media_url!}
            controls
            autoPlay
            muted
            playsInline
            loop={!autoAdvance && programs.length === 1}
            onEnded={next}
            style={{ width: "100%", height: "100%", display: "block", objectFit: "contain", background: "#000" }}
          />
        ) : youtubeId ? (
          <iframe
            key={current.id}
            ref={youtubeFrameRef}
            src={"https://www.youtube-nocookie.com/embed/" + youtubeId + "?enablejsapi=1&autoplay=1&mute=1&rel=0&playsinline=1"}
            title={current.title}
            allow="autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
            style={{ width: "100%", height: "100%", display: "block", border: 0 }}
          />
        ) : (
          <div style={{ height: "100%", display: "grid", placeItems: "center", color: "#fff" }}>Source vidéo indisponible</div>
        )}
      </div>
      <div style={{ padding: "10px 12px", color: "#fff" }}>
        <span style={{ fontSize: 12, fontWeight: 800 }}>{current.title}</span>
      </div>
    </div>
  );
}
