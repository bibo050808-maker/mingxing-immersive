import { describe, expect, it } from "vitest";
import {
  countGraphemes,
  normalizeNickname,
  validateNickname,
} from "./nickname";

describe("nickname helpers", () => {
  it("trims and normalizes full-width input", () => {
    expect(normalizeNickname("  星　河  ")).toBe("星 河");
  });

  it("counts emoji clusters as one visible character", () => {
    expect(countGraphemes("星🌌")).toBe(2);
    expect(countGraphemes("旅人👨‍👩‍👧‍👦")).toBe(3);
  });

  it("accepts one to twelve visible characters", () => {
    expect(validateNickname("墨")).toEqual({ valid: true, message: "" });
    expect(validateNickname("星河中的无名旅人十二")).toEqual({
      valid: true,
      message: "",
    });
  });

  it("rejects empty and overlong nicknames", () => {
    expect(validateNickname("  ").valid).toBe(false);
    expect(validateNickname("一二三四五六七八九十十一十二三").valid).toBe(false);
  });
});
