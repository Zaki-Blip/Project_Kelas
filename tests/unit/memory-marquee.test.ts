import { describe, expect, it } from "vitest";

import {
  getMarqueeCardHeight,
  getMarqueeCardWidth,
  getMarqueeDurationSeconds,
  getMarqueeRepeatCount,
} from "@/lib/memory/marquee";

describe("getMarqueeDurationSeconds", () => {
  it("never goes below 45 seconds", () => {
    expect(getMarqueeDurationSeconds(0)).toBe(45);
    expect(getMarqueeDurationSeconds(1)).toBe(45);
    expect(getMarqueeDurationSeconds(5)).toBe(45);
  });

  it("scales eight seconds per photo after the minimum", () => {
    expect(getMarqueeDurationSeconds(10)).toBe(80);
    expect(getMarqueeDurationSeconds(40)).toBe(320);
  });
});

describe("marquee card size", () => {
  it("clamps the 28vw card height between 160 and 240 px", () => {
    expect(getMarqueeCardHeight(360)).toBe(160);
    expect(getMarqueeCardHeight(640)).toBeCloseTo(179.2);
    expect(getMarqueeCardHeight(1600)).toBe(240);
  });

  it("uses a 4:3 card width", () => {
    expect(getMarqueeCardWidth(1600)).toBe(320);
    expect(getMarqueeCardWidth(360)).toBeCloseTo(213.33, 1);
  });
});

describe("getMarqueeRepeatCount", () => {
  it("repeats enough copies to exceed the viewport", () => {
    expect(getMarqueeRepeatCount(6, 1200, 300, 16)).toBe(1);
    expect(getMarqueeRepeatCount(2, 1200, 300, 16)).toBe(3);
    expect(getMarqueeRepeatCount(1, 1200, 300, 16)).toBe(5);
  });

  it("returns zero without photos", () => {
    expect(getMarqueeRepeatCount(0, 1200, 300, 16)).toBe(0);
  });
});
