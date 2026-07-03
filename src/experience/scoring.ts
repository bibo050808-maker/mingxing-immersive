import {
  ARCHETYPE_ORDER,
  QUESTIONS,
} from "../content/destiny";
import type { ArchetypeId } from "../content/types";
import { normalizeNickname } from "./nickname";

const ANSWERS = new Map(
  QUESTIONS.flatMap((question) =>
    question.options.map((option) => [
      option.id,
      { questionId: question.id, weights: option.weights },
    ]),
  ),
);

function stableHash(value: string): number {
  let hash = 0x811c9dc5;
  for (const character of value) {
    hash ^= character.codePointAt(0) ?? 0;
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

export function scoreAnswers(
  answerIds: readonly string[],
  nickname: string,
): ArchetypeId {
  if (answerIds.length !== QUESTIONS.length) {
    throw new Error("需要完成三道星问，才能唤醒命星。");
  }

  const selectedQuestions = new Set<string>();
  const scores = Object.fromEntries(
    ARCHETYPE_ORDER.map((id) => [id, 0]),
  ) as Record<ArchetypeId, number>;

  for (const answerId of answerIds) {
    const answer = ANSWERS.get(answerId);
    if (!answer) {
      throw new Error(`发现未知答案：${answerId}`);
    }
    if (selectedQuestions.has(answer.questionId)) {
      throw new Error("每题只能选择一个答案。");
    }
    selectedQuestions.add(answer.questionId);
    for (const [id, weight] of Object.entries(answer.weights)) {
      scores[id as ArchetypeId] += weight ?? 0;
    }
  }

  const highest = Math.max(...Object.values(scores));
  const tied = ARCHETYPE_ORDER.filter((id) => scores[id] === highest);
  if (tied.length === 1) return tied[0];

  const tieKey = `${normalizeNickname(nickname)}|${tied.join("|")}`;
  return tied[stableHash(tieKey) % tied.length];
}
