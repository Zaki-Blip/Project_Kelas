"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";

import {
  clampSeekTime,
  formatMediaDuration,
  formatTakenAt,
} from "@/lib/memory/format";
import type { MemoryVideoData } from "@/lib/memory/types";
import styles from "./MemoryVideoPlayer.module.css";

type WebkitVideo = HTMLVideoElement & {
  webkitEnterFullscreen?: () => void;
};

type MemoryVideoPlayerProps = {
  video: MemoryVideoData;
};

/**
 * Custom video player for Memory. Nothing autoplays: the first render is
 * only the poster and a large play button. Once played, an accessible control
 * bar appears. Only one memory video can play at a time via a tiny event bus.
 */
export function MemoryVideoPlayer({ video }: MemoryVideoPlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<WebkitVideo>(null);
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(video.durationSeconds);
  const [ended, setEnded] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    function handleOtherVideo(event: Event) {
      const detail = (event as CustomEvent<string>).detail;

      if (detail !== video.id) {
        videoRef.current?.pause();
      }
    }

    window.addEventListener("memory-video-play", handleOtherVideo);

    return () => {
      window.removeEventListener("memory-video-play", handleOtherVideo);
    };
  }, [video.id]);

  function announcePlayback() {
    window.dispatchEvent(
      new CustomEvent("memory-video-play", { detail: video.id }),
    );
  }

  async function startPlayback() {
    const element = videoRef.current;

    if (!element) {
      return;
    }

    setStarted(true);
    setEnded(false);
    setError(false);

    try {
      await element.play();
    } catch {
      setError(true);
    }
  }

  async function togglePlayback() {
    const element = videoRef.current;

    if (!element) {
      return;
    }

    if (element.paused) {
      try {
        await element.play();
      } catch {
        setError(true);
      }
    } else {
      element.pause();
    }
  }

  function seekTo(next: number) {
    const element = videoRef.current;

    if (!element) {
      return;
    }

    const clamped = clampSeekTime(next, duration || element.duration);
    element.currentTime = clamped;
    setCurrentTime(clamped);
    setEnded(false);
  }

  function toggleMute() {
    const element = videoRef.current;

    if (!element) {
      return;
    }

    element.muted = !element.muted;
    setMuted(element.muted);
  }

  async function toggleFullscreen() {
    const container = containerRef.current;
    const element = videoRef.current;

    if (!container || !element) {
      return;
    }

    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
        return;
      }

      if (container.requestFullscreen) {
        await container.requestFullscreen();
        return;
      }

      element.webkitEnterFullscreen?.();
    } catch {
      element.webkitEnterFullscreen?.();
    }
  }

  function retry() {
    const element = videoRef.current;

    if (!element) {
      return;
    }

    setError(false);
    setEnded(false);
    element.load();
    void startPlayback();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const target = event.target;

    if (
      target instanceof HTMLInputElement ||
      target instanceof HTMLTextAreaElement ||
      target instanceof HTMLSelectElement
    ) {
      return;
    }

    const key = event.key.toLowerCase();

    if (key === " " || key === "k") {
      event.preventDefault();
      void togglePlayback();
    } else if (key === "arrowleft") {
      event.preventDefault();
      seekTo(currentTime - 5);
    } else if (key === "arrowright") {
      event.preventDefault();
      seekTo(currentTime + 5);
    } else if (key === "j") {
      event.preventDefault();
      seekTo(currentTime - 10);
    } else if (key === "l") {
      event.preventDefault();
      seekTo(currentTime + 10);
    } else if (key === "m") {
      event.preventDefault();
      toggleMute();
    } else if (key === "f") {
      event.preventDefault();
      void toggleFullscreen();
    }
  }

  const total = duration > 0 ? duration : video.durationSeconds;
  const timeLabel = `${formatMediaDuration(currentTime)} dari ${formatMediaDuration(total)}`;

  return (
    <figure
      ref={containerRef}
      className={styles.player}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      aria-label={`Pemutar video: ${video.title}`}
    >
      <div className={styles.stage}>
        <video
          ref={videoRef}
          className={styles.video}
          poster={video.posterUrl}
          preload="none"
          playsInline
          muted={muted}
          aria-label={video.caption || video.title}
          onPlay={() => {
            setPlaying(true);
            setStarted(true);
            announcePlayback();
          }}
          onPause={() => setPlaying(false)}
          onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
          onLoadedMetadata={(event) => {
            const value = event.currentTarget.duration;

            if (Number.isFinite(value) && value > 0) {
              setDuration(value);
            }

            setMuted(event.currentTarget.muted);
          }}
          onEnded={() => {
            setPlaying(false);
            setEnded(true);
          }}
          onError={() => {
            setError(true);
            setPlaying(false);
          }}
        >
          <source src={video.mediaUrl} type={video.mimeType} />
        </video>

        {!started && !error ? (
          <button
            type="button"
            className={styles.posterButton}
            onClick={() => void startPlayback()}
          >
            <Image
              src={video.posterUrl}
              alt=""
              width={1280}
              height={720}
              sizes="(max-width: 767px) 100vw, (max-width: 1099px) 50vw, 360px"
              className={styles.poster}
            />
            <span className={styles.playBadge} aria-hidden="true">
              ▶
            </span>
            <span className={styles.posterLabel}>Putar video</span>
            <span className={styles.durationBadge}>
              {formatMediaDuration(total)}
            </span>
          </button>
        ) : null}

        {ended && !error ? (
          <button
            type="button"
            className={styles.replayButton}
            onClick={() => {
              seekTo(0);
              void startPlayback();
            }}
          >
            Putar ulang
          </button>
        ) : null}

        {error ? (
          <div className={styles.errorBox} role="alert">
            <p className={styles.errorText}>Video gagal dimuat.</p>
            <button type="button" className={styles.retryButton} onClick={retry}>
              Coba lagi
            </button>
          </div>
        ) : null}

        {started && !error && !playing && !ended ? (
          <button
            type="button"
            className={styles.centerPlay}
            onClick={() => void togglePlayback()}
            aria-label="Putar video"
          >
            ▶
          </button>
        ) : null}
      </div>

      {started && !error ? (
        <div className={styles.controls}>
          <button
            type="button"
            className={styles.controlButton}
            onClick={() => void togglePlayback()}
            aria-label={playing ? "Jeda video" : "Putar video"}
          >
            <span aria-hidden="true">{playing ? "❚❚" : "▶"}</span>
          </button>
          <button
            type="button"
            className={styles.controlButton}
            onClick={() => seekTo(currentTime - 10)}
            aria-label="Mundur 10 detik"
          >
            <span aria-hidden="true">−10</span>
          </button>
          <button
            type="button"
            className={styles.controlButton}
            onClick={() => seekTo(currentTime + 10)}
            aria-label="Maju 10 detik"
          >
            <span aria-hidden="true">+10</span>
          </button>

          <label className={styles.seekLabel}>
            <span className="visuallyHidden">Posisi video</span>
            <input
              type="range"
              min={0}
              max={Math.max(total, 1)}
              step={0.1}
              value={Math.min(currentTime, Math.max(total, 1))}
              className={styles.seek}
              aria-valuetext={timeLabel}
              onChange={(event) => seekTo(Number(event.target.value))}
            />
          </label>

          <span className={styles.time} aria-live="off">
            {formatMediaDuration(currentTime)} / {formatMediaDuration(total)}
          </span>

          <button
            type="button"
            className={styles.controlButton}
            onClick={toggleMute}
            aria-label={muted ? "Suarakan video" : "Senyapkan video"}
          >
            <span aria-hidden="true">{muted ? "🔇" : "🔊"}</span>
          </button>
          <button
            type="button"
            className={styles.controlButton}
            onClick={() => void toggleFullscreen()}
            aria-label="Layar penuh"
          >
            <span aria-hidden="true">⛶</span>
          </button>
        </div>
      ) : null}

      <figcaption className={styles.caption}>
        <span className={styles.title}>{video.title}</span>
        <span className={styles.date}>
          <time dateTime={video.takenAt}>{formatTakenAt(video.takenAt)}</time>
        </span>
        {video.caption ? <span className={styles.note}>{video.caption}</span> : null}
      </figcaption>
    </figure>
  );
}
