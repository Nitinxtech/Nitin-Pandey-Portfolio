import { describe, expect, it } from "vitest";
import { oppositeTheme, parseStoredTheme, resolveTheme, systemTheme } from "./theme";

describe("oppositeTheme", () => {
  it("flips dark to light and back", () => {
    expect(oppositeTheme("dark")).toBe("light");
    expect(oppositeTheme("light")).toBe("dark");
  });
});

describe("parseStoredTheme", () => {
  it("accepts valid theme strings", () => {
    expect(parseStoredTheme("dark")).toBe("dark");
    expect(parseStoredTheme("light")).toBe("light");
  });

  it("rejects anything else", () => {
    expect(parseStoredTheme(null)).toBeNull();
    expect(parseStoredTheme("")).toBeNull();
    expect(parseStoredTheme("blue")).toBeNull();
    expect(parseStoredTheme("Dark")).toBeNull();
  });
});

describe("systemTheme", () => {
  it("maps the prefers-color-scheme match to a theme", () => {
    expect(systemTheme(true)).toBe("light");
    expect(systemTheme(false)).toBe("dark");
  });
});

describe("resolveTheme", () => {
  it("prefers a valid stored theme over the system preference", () => {
    expect(resolveTheme("light", false)).toBe("light");
    expect(resolveTheme("dark", true)).toBe("dark");
  });

  it("falls back to the system preference when nothing is stored", () => {
    expect(resolveTheme(null, true)).toBe("light");
    expect(resolveTheme("nonsense", false)).toBe("dark");
  });
});
