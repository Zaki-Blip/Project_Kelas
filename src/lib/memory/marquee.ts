import { clamp } from "@/lib/memory/math";

/** One full marquee loop is slow: at least 45 seconds, longer for many photos. */
export function getMarqueeDurationSeconds(photoCount: number): number {
  return Math.max(45, Math.max(0, photoCount) * 8);
}

/** Card height follows the design token `clamp(160px, 28vw, 240px)`. */
export function getMarqueeCardHeight(viewportWidth: number): number {
  return clamp(viewportWidth * 0.28, 160, 240);
}

/** 4:3 cards, so the width follows the height. */
export function getMarqueeCardWidth(viewportWidth: number): number {
  return (getMarqueeCardHeight(viewportWidth) * 4) / 3;
}

/**
 * How many times the photo set must be repeated inside one half of the track
 * so the half is wider than the viewport. Both halves stay identical, which is
 * what makes the `-50%` keyframe loop seamless.
 */
export function getMarqueeRepeatCount(
  photoCount: number,
  viewportWidth: number,
  cardWidth: number,
  gap: number,
): number {
  if (photoCount <= 0) {
    return 0;
  }

  const step = Math.max(1, cardWidth + gap);
  const required = Math.ceil((Math.max(0, viewportWidth) + Math.max(1, cardWidth)) / step);

  return Math.max(1, Math.ceil(required / photoCount));
}
