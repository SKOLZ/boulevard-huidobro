import { describe, expect, it } from "vitest";
import { fromStoryblokDate, toStoryblokDate } from "./storyblok-date";

describe("toStoryblokDate", () => {
  it("formats an ISO date as a UTC Storyblok date", () => {
    expect(toStoryblokDate("2026-12-16T22:26:52.989Z")).toBe(
      "2026-12-16 22:26",
    );
  });
});

describe("fromStoryblokDate", () => {
  it("reads a Storyblok date as UTC", () => {
    expect(fromStoryblokDate("2026-12-16 22:26")).toBe(
      "2026-12-16T22:26:00.000Z",
    );
  });

  it("returns null for empty or invalid values", () => {
    expect(fromStoryblokDate(undefined)).toBeNull();
    expect(fromStoryblokDate("")).toBeNull();
    expect(fromStoryblokDate("not a date")).toBeNull();
  });
});
