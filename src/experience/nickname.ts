const graphemeSegmenter =
  typeof Intl !== "undefined" && "Segmenter" in Intl
    ? new Intl.Segmenter("zh-CN", { granularity: "grapheme" })
    : null;

export function normalizeNickname(value: string): string {
  return value.normalize("NFKC").trim().replace(/\s+/gu, " ");
}

export function countGraphemes(value: string): number {
  const normalized = normalizeNickname(value);
  if (!normalized) return 0;
  if (graphemeSegmenter) {
    return Array.from(graphemeSegmenter.segment(normalized)).length;
  }
  return Array.from(normalized).length;
}

export function validateNickname(value: string): {
  valid: boolean;
  message: string;
} {
  const length = countGraphemes(value);
  if (length === 0) {
    return { valid: false, message: "请留下一个称呼，再让星河回应你。" };
  }
  if (length > 12) {
    return { valid: false, message: "称呼最多十二个字，请让它更轻一些。" };
  }
  return { valid: true, message: "" };
}
