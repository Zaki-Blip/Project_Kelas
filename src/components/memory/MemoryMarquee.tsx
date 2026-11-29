"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { CSSProperties, PointerEvent } from "react";

import { PhotoLightbox } from "@/components/memory/PhotoLightbox";
import { cn } from "@/lib/cn";
import { formatTakenAt } from "@/lib/memory/format";
import {
  getMarqueeCardWidth,
  getMarqueeDurationSeconds,
  getMarqueeRepeatCount,
} from "@/lib/memory/marquee";
import type { MemoryImageData } from "@/lib/memory/types";
import styles from "./MemoryMarquee.module.css";

const DIALOG_ID = "memory-photo-dialog";
const TITLE_ID = "memory-photo-title";
const DESCRIPTION_ID = "memory-photo-description";
const GAP = 16;
const FALLBACK_VIEWPORT = 1200;

type MemoryMarqueeProps = {
  photos: MemoryImageData[];
};

/**
 * Slow, CSS-only photo marquee. The track contains two identical halves and
 * translates by -50%, so the loop is seamless. Duplicated photos are inert and
 * aria-hidden; the lightbox only navigates the original 40-photo list.
 */
export function MemoryMarquee({ photos }: MemoryMarqueeProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const [viewportWidth, setViewportWidth] = useState(FALLBACK_VIEWPORT);
  const [userPaused, setUserPaused] = useState(false);
  const [holding, setHolding] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  useEffect(() => {
    const viewport = viewportRef.current;

    if (!viewport) {
      return;
    }

    const sync = () => {
      setViewportWidth(viewport.clientWidth || FALLBACK_VIEWPORT);
    };

    sync();

    const observer = new ResizeObserver(sync);
    observer.observe(viewport);

    return () => observer.disconnect();
  }, []);

  const cardWidth = getMarqueeCardWidth(viewportWidth);
  const repeat = getMarqueeRepeatCount(
    photos.length,
    viewportWidth,
    cardWidth,
    GAP,
  );
  const duration = getMarqueeDurationSeconds(photos.length);
  const trackStyle = {
    "--memory-marquee-duration": `${duration}s`,
  } as CSSProperties;
  const copies = Array.from({ length: Math.max(1, repeat) }, (_, copyIndex) =>
    photos.map((photo, photoIndex) => ({
      photo,
      photoIndex,
      key: `${photo.id}-${copyIndex}-${photoIndex}`,
    })),
  ).flat();

  function openPhoto(index: number, trigger: HTMLButtonElement) {
    triggerRef.current = trigger;
    setSelectedIndex(index);
  }

  function handleClose() {
    setSelectedIndex(null);

    if (triggerRef.current?.isConnected) {
      triggerRef.current.focus();
    }
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) {
      return;
    }

    setHolding(true);
  }

  function releaseHold() {
    setHolding(false);
  }

  return (
    <section className={styles.marquee} aria-label="Foto memory">
      <div className={styles.toolbar}>
        <p className={styles.count}>{photos.length} foto terbaru</p>
        <button
          type="button"
          className={styles.pauseButton}
          onClick={() => setUserPaused((current) => !current)}
          aria-pressed={userPaused}
        >
          {userPaused ? "Putar gerakan" : "Jeda gerakan"}
        </button>
      </div>

      <div
        ref={viewportRef}
        className={styles.viewport}
        onPointerDown={handlePointerDown}
        onPointerUp={releaseHold}
        onPointerCancel={releaseHold}
        onPointerLeave={releaseHold}
        data-paused={userPaused || holding ? "true" : undefined}
      >
        <div className={cn(styles.track, userPaused || holding ? styles.paused : null)} style={trackStyle}>
          {[0, 1].map((setIndex) => (
            <ul
              key={setIndex}
              className={styles.set}
              data-duplicate={setIndex === 1 ? "true" : undefined}
              aria-hidden={setIndex === 1 ? true : undefined}
              inert={setIndex === 1 ? true : undefined}
            >
              {copies.map(({ photo, photoIndex, key }) => (
                <li key={`${setIndex}-${key}`} className={styles.item}>
                  <button
                    type="button"
                    className={styles.card}
                    tabIndex={setIndex === 1 ? -1 : undefined}
                    onClick={(event) => openPhoto(photoIndex, event.currentTarget)}
                    aria-haspopup="dialog"
                    aria-controls={DIALOG_ID}
                    aria-label={`Lihat foto: ${photo.title}`}
                  >
                    <Image
                      src={photo.mediaUrl}
                      alt={photo.caption || photo.title}
                      width={photo.width}
                      height={photo.height}
                      sizes="(max-width: 639px) 60vw, 340px"
                      className={styles.image}
                    />
                    <span className={styles.overlay} aria-hidden="true">
                      <span className={styles.photoTitle}>{photo.title}</span>
                      <span className={styles.photoDate}>{formatTakenAt(photo.takenAt)}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>

      <PhotoLightbox
        items={photos.map((photo) => ({
          id: photo.id,
          src: photo.mediaUrl,
          alt: photo.caption || photo.title,
          description: photo.caption || photo.title,
          date: photo.takenAt,
          width: photo.width,
          height: photo.height,
        }))}
        selectedIndex={selectedIndex}
        dialogId={DIALOG_ID}
        titleId={TITLE_ID}
        descriptionId={DESCRIPTION_ID}
        heading="Foto memory"
        onMove={setSelectedIndex}
        onClose={handleClose}
      />
    </section>
  );
}
