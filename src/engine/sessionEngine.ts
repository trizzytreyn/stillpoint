import type {
  QuestionAnswer,
  QuestionNode,
  ReflectionOutcome,
  TraditionPack,
} from './types';

export function extractTagsForAnswer(
  node: QuestionNode,
  answer: Omit<QuestionAnswer, 'tags'>
): string[] {
  if (node.type === 'single_choice' || node.type === 'chips') {
    const selected = new Set(answer.selectedOptionIds ?? []);
    const tags: string[] = [];
    for (const option of node.options ?? []) {
      if (selected.has(option.id)) {
        tags.push(...option.tags);
      }
    }
    return tags;
  }

  if (node.type === 'scale' && node.scale && typeof answer.scaleValue === 'number') {
    if (answer.scaleValue <= 2) return [...node.scale.lowTags];
    if (answer.scaleValue === 3) return [...node.scale.midTags];
    return [...node.scale.highTags];
  }

  return [];
}

export function resolveNextQuestionId(
  node: QuestionNode,
  answer: Omit<QuestionAnswer, 'tags'>
): string | null {
  if (node.type === 'single_choice' && answer.selectedOptionIds?.[0]) {
    const chosen = node.options?.find((o) => o.id === answer.selectedOptionIds?.[0]);
    if (chosen && chosen.nextQuestionId !== undefined) {
      return chosen.nextQuestionId;
    }
  }

  if (node.type === 'scale' && node.scale && typeof answer.scaleValue === 'number') {
    if (answer.scaleValue <= 2 && node.scale.lowNextQuestionId !== undefined) {
      return node.scale.lowNextQuestionId;
    }
    if (answer.scaleValue === 3 && node.scale.midNextQuestionId !== undefined) {
      return node.scale.midNextQuestionId;
    }
    if (answer.scaleValue >= 4 && node.scale.highNextQuestionId !== undefined) {
      return node.scale.highNextQuestionId;
    }
  }

  return node.nextQuestionId ?? null;
}

export function resolveOutcome(
  pack: TraditionPack,
  answers: QuestionAnswer[]
): ReflectionOutcome {
  const tagCounts = new Map<string, number>();
  for (const answer of answers) {
    for (const tag of answer.tags) {
      tagCounts.set(tag, (tagCounts.get(tag) ?? 0) + 1);
    }
  }

  let bestOutcome: ReflectionOutcome | null = null;
  let bestScore = 0;

  for (const outcome of pack.outcomes) {
    let score = 0;
    for (const matchTag of outcome.matchTags) {
      score += tagCounts.get(matchTag) ?? 0;
    }
    if (score > bestScore) {
      bestScore = score;
      bestOutcome = outcome;
    }
  }

  if (bestOutcome) return bestOutcome;

  const fallback = pack.outcomes.find((o) => o.id === pack.fallbackOutcomeId);
  return fallback ?? pack.outcomes[0];
}

export function estimateMaxStepsFrom(
  pack: TraditionPack,
  questionId: string,
  seen = new Set<string>()
): number {
  if (seen.has(questionId)) return 0;
  const node = pack.questions[questionId];
  if (!node) return 0;

  const nextSeen = new Set(seen);
  nextSeen.add(questionId);

  const nextIds = new Set<string | null>();
  nextIds.add(node.nextQuestionId ?? null);
  node.options?.forEach((o) => {
    if (o.nextQuestionId !== undefined) nextIds.add(o.nextQuestionId);
  });
  if (node.scale) {
    if (node.scale.lowNextQuestionId !== undefined) nextIds.add(node.scale.lowNextQuestionId);
    if (node.scale.midNextQuestionId !== undefined) nextIds.add(node.scale.midNextQuestionId);
    if (node.scale.highNextQuestionId !== undefined) nextIds.add(node.scale.highNextQuestionId);
  }

  let maxChild = 0;
  for (const id of nextIds) {
    if (id) {
      maxChild = Math.max(maxChild, estimateMaxStepsFrom(pack, id, nextSeen));
    }
  }

  return 1 + maxChild;
}
