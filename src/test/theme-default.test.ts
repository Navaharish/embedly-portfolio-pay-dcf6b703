import { afterEach, describe, expect, it, vi } from "vitest";
import { THEME_BOOT_SCRIPT, THEME_STORAGE_KEY } from "@/components/site-motion";

afterEach(() => {
  localStorage.removeItem(THEME_STORAGE_KEY);
  document.documentElement.classList.remove("dark");
  vi.restoreAllMocks();
});

describe("default website theme", () => {
  it("starts in light mode when no preference is saved", () => {
    localStorage.removeItem(THEME_STORAGE_KEY);
    new Function(THEME_BOOT_SCRIPT)();
    expect(document.documentElement.classList.contains("dark")).toBe(false);
  });

  it("respects an explicitly saved light choice", () => {
    document.documentElement.classList.add("dark");
    localStorage.setItem(THEME_STORAGE_KEY, "light");
    new Function(THEME_BOOT_SCRIPT)();
    expect(document.documentElement.classList.contains("dark")).toBe(false);
  });

  it("respects an explicitly saved dark choice", () => {
    localStorage.setItem(THEME_STORAGE_KEY, "dark");
    new Function(THEME_BOOT_SCRIPT)();
    expect(document.documentElement.classList.contains("dark")).toBe(true);
  });

  it("keeps light mode when storage is unavailable", () => {
    document.documentElement.classList.add("dark");
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("Storage unavailable"); });
    new Function(THEME_BOOT_SCRIPT)();
    expect(document.documentElement.classList.contains("dark")).toBe(false);
  });
});