import { describe, expect, it } from "vitest";

import {
  clampSeekTime,
  formatMediaDuration,
  formatTakenAt,
  toIsoDuration,
} from "@/lib/memory/format";

describe("formatMediaDuration", () => {
  it("formats minutes and seconds", () => {
    expect(formatMediaDuration(0)).toBe("0:00");
    expect(formatMediaDuration(5)).toBe("0:05");
    expect(formatMediaDuration(59)).toBe("0:59");
    expect(formatMediaDuration(60)).toBe("1:00");
    expect(formatMediaDuration(83)).toBe("1:23");
    expect(formatMediaDuration(245)).toBe("4:05");
  });

  it("formats hours and guards invalid input", () => {
    expect(formatMediaDuration(3600)).toBe("1:00:00");
    expect(formatMediaDuration(3661)).toBe("1:01:01");
    expect(formatMediaDuration(-10)).toBe("0:00");
    expect(formatMediaDuration(Number.NaN)).toBe("0:00");
  });
});

describe("clampSeekTime", () => {
  it("keeps seeking inside 0..duration", () => {
    expect(clampSeekTime(-5, 120)).toBe(0);
    expect(clampSeekTime(0, 120)).toBe(0);
    expect(clampSeekTime(50, 120)).toBe(50);
    expect(clampSeekTime(120, 120)).toBe(120);
    expect(clampSeekTime(999, 120)).toBe(120);
  });

  it("falls back to zero without a duration", () => {
    expect(clampSeekTime(30, 0)).toBe(0);
    expect(clampSeekTime(30, Number.NaN)).toBe(0);
    expect(clampSeekTime(Number.NaN, 120)).toBe(0);
  });
});

describe("toIsoDuration", () => {
  it("builds schema.org durations", () => {
    expect(toIsoDuration(0)).toBe("PT0S");
    expect(toIsoDuration(60)).toBe("PT1M");
    expect(toIsoDuration(90)).toBe("PT1M30S");
    expect(toIsoDuration(3661)).toBe("PT1H1M1S");
    expect(toIsoDuration(3600)).toBe("PT1H");
    expect(toIsoDuration(-5)).toBe("PT0S");
  });
});

describe("formatTakenAt", () => {
  it("formats date-only values in Indonesian", () => {
    expect(formatTakenAt("2026-11-20")).toContain("2026");
    expect(formatTakenAt("2026-11-20")).toContain("November");
  });

  it("returns the original value when it is invalid", () => {
    expect(formatTakenAt("bukan-tanggal")).toBe("bukan-tanggal");
  });
});
