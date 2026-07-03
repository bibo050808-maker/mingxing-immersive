import { describe, expect, it } from "vitest";
import { ARCHETYPES, QUESTIONS } from "../content/destiny";
import { scoreAnswers } from "./scoring";

const answerSet = (...ids: string[]) => ids;

describe("scoreAnswers", () => {
  it.each([
    ["chiyao", answerSet("night-fire", "scroll-ember", "gate-path")],
    ["xuanheng", answerSet("night-axis", "scroll-ember", "gate-chart")],
    ["qingming", answerSet("night-fire", "scroll-blank", "gate-companion")],
    ["zichen", answerSet("night-reflection", "scroll-name", "gate-companion")],
    ["moshu", answerSet("night-reflection", "scroll-blank", "gate-path")],
  ] as const)("selects %s for its strongest answer path", (expected, answers) => {
    expect(scoreAnswers(answers, "星河旅人")).toBe(expected);
  });

  it("can reach baiyuan through the deterministic nickname tie-break", () => {
    const answers = answerSet("night-axis", "scroll-name", "gate-chart");
    const results = new Set(
      Array.from({ length: 200 }, (_, index) =>
        scoreAnswers(answers, `守城人${index}`),
      ),
    );

    expect(results).toContain("baiyuan");
  });

  it("returns the same result for the same normalized nickname and answers", () => {
    const answers = answerSet("night-axis", "scroll-name", "gate-chart");

    expect(scoreAnswers(answers, "  长安  ")).toBe(
      scoreAnswers(answers, "长安"),
    );
  });

  it("rejects missing, duplicate, and unknown answers", () => {
    expect(() => scoreAnswers([], "旅人")).toThrow(/三道/);
    expect(() =>
      scoreAnswers(["night-fire", "night-fire", "gate-path"], "旅人"),
    ).toThrow(/每题/);
    expect(() =>
      scoreAnswers(["night-fire", "scroll-blank", "unknown"], "旅人"),
    ).toThrow(/未知/);
  });
});

describe("destiny content", () => {
  it("defines three questions with three answers each", () => {
    expect(QUESTIONS).toHaveLength(3);
    expect(QUESTIONS.every((question) => question.options.length === 3)).toBe(
      true,
    );
  });

  it("defines complete content for six archetypes", () => {
    expect(Object.keys(ARCHETYPES)).toHaveLength(6);
    for (const archetype of Object.values(ARCHETYPES)) {
      expect(archetype.keywords).toHaveLength(3);
      expect(archetype.gift).not.toBe("");
      expect(archetype.shadow).not.toBe("");
      expect(archetype.oracle).not.toBe("");
      expect(archetype.action).not.toBe("");
      expect(archetype.emblem).toMatch(/^\/assets\/emblems\/.+\.png$/);
    }
  });
});
