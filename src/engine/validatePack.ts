import type { QuestionNode, TraditionPack } from './types';

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

function getOutgoingQuestionIds(node: QuestionNode): string[] {
  const ids = new Set<string>();
  if (typeof node.nextQuestionId === 'string') {
    ids.add(node.nextQuestionId);
  }
  if (node.options) {
    for (const option of node.options) {
      if (typeof option.nextQuestionId === 'string') {
        ids.add(option.nextQuestionId);
      }
    }
  }
  if (node.scale) {
    for (const id of [
      node.scale.lowNextQuestionId,
      node.scale.midNextQuestionId,
      node.scale.highNextQuestionId,
    ]) {
      if (typeof id === 'string') {
        ids.add(id);
      }
    }
  }
  return Array.from(ids);
}

export function validateTraditionPack(pack: TraditionPack): ValidationResult {
  const errors: string[] = [];

  if (!pack.id || !pack.name) {
    errors.push('Pack must define id and name.');
  }

  if (!pack.questions || !pack.questions[pack.entryQuestionId]) {
    errors.push(`entryQuestionId "${pack.entryQuestionId}" does not exist in questions.`);
  }

  const outcomeIds = new Set(pack.outcomes.map((o) => o.id));
  if (!outcomeIds.has(pack.fallbackOutcomeId)) {
    errors.push(`fallbackOutcomeId "${pack.fallbackOutcomeId}" does not exist in outcomes.`);
  }

  // Validate individual nodes and outgoing edges
  for (const [key, node] of Object.entries(pack.questions)) {
    if (node.id !== key) {
      errors.push(`Question key "${key}" does not match node.id "${node.id}".`);
    }

    if ((node.type === 'single_choice' || node.type === 'chips') && (!node.options || node.options.length === 0)) {
      errors.push(`Question "${key}" (${node.type}) must define non-empty options.`);
    }

    if (node.type === 'scale' && !node.scale) {
      errors.push(`Question "${key}" (scale) must define scale config.`);
    }

    for (const nextId of getOutgoingQuestionIds(node)) {
      if (!pack.questions[nextId]) {
        errors.push(`Question "${key}" references missing nextQuestionId "${nextId}".`);
      }
    }
  }

  // Detect cycles via DFS from entryQuestionId
  const visiting = new Set<string>();
  const visited = new Set<string>();

  function dfs(nodeId: string) {
    if (visiting.has(nodeId)) {
      errors.push(`Cycle detected involving question "${nodeId}".`);
      return;
    }
    if (visited.has(nodeId)) return;

    const node = pack.questions[nodeId];
    if (!node) return;

    visiting.add(nodeId);
    for (const nextId of getOutgoingQuestionIds(node)) {
      dfs(nextId);
    }
    visiting.delete(nodeId);
    visited.add(nodeId);
  }

  if (pack.questions[pack.entryQuestionId]) {
    dfs(pack.entryQuestionId);
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
