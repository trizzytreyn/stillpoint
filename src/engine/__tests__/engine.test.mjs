import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { validateTraditionPack } from '../validatePack.ts';
import {
  estimateMaxStepsFrom,
  extractTagsForAnswer,
  resolveNextQuestionId,
  resolveOutcome,
} from '../sessionEngine.ts';

function loadPack(filename) {
  const filePath = path.resolve(process.cwd(), 'src/content', filename);
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

describe('Tradition JSON packs', () => {
  for (const filename of [
    'stoicism.json',
    'zen.json',
    'taoism.json',
    'process-relational.json',
  ]) {
    it(`${filename} passes schema, reference, and cycle validation`, () => {
      const pack = loadPack(filename);
      const result = validateTraditionPack(pack);
      assert.equal(result.valid, true, `Validation errors: ${result.errors.join('; ')}`);
      assert.ok(estimateMaxStepsFrom(pack, pack.entryQuestionId) >= 3);
    });
  }

  it('detects cycles in malformed packs', () => {
    const cyclic = {
      id: 'test',
      name: 'Test',
      tagline: 'Test',
      accentLight: '#000',
      accentDark: '#fff',
      entryQuestionId: 'a',
      fallbackOutcomeId: 'out',
      questions: {
        a: {
          id: 'a',
          type: 'ephemeral_note',
          prompt: 'A',
          nextQuestionId: 'b',
        },
        b: {
          id: 'b',
          type: 'ephemeral_note',
          prompt: 'B',
          nextQuestionId: 'a',
        },
      },
      outcomes: [
        {
          id: 'out',
          matchTags: ['x'],
          title: 'Out',
          body: 'Body',
          quote: { text: 'Q', attribution: 'A' },
          practice: {
            type: 'breath_pacer',
            title: 'B',
            instruction: 'I',
            durationSeconds: 30,
          },
        },
      ],
    };

    const result = validateTraditionPack(cyclic);
    assert.equal(result.valid, false);
    assert.ok(result.errors.some((e) => e.includes('Cycle detected')));
  });
});

describe('sessionEngine', () => {
  it('branches Stoicism from strained state to control question and resolves dichotomy outcome', () => {
    const stoicism = loadPack('stoicism.json');
    const q1 = stoicism.questions[stoicism.entryQuestionId];
    const q1Answer = { questionId: q1.id, selectedOptionIds: ['strained'] };
    const q1Tags = extractTagsForAnswer(q1, q1Answer);
    const q2Id = resolveNextQuestionId(q1, q1Answer);

    assert.equal(q2Id, 'q2_control');

    const q2 = stoicism.questions[q2Id];
    const q2Answer = { questionId: q2.id, selectedOptionIds: ['outside'] };
    const q2Tags = extractTagsForAnswer(q2, q2Answer);

    const outcome = resolveOutcome(stoicism, [
      { ...q1Answer, tags: q1Tags },
      { ...q2Answer, tags: q2Tags },
    ]);
    assert.equal(outcome.id, 'outcome_dichotomy');
    assert.equal(outcome.practice.type, 'control_sort');
  });

  it('falls back gracefully when no tags match', () => {
    const zen = loadPack('zen.json');
    const outcome = resolveOutcome(zen, [
      { questionId: 'q4_note', noteText: 'hello', tags: [] },
    ]);
    assert.equal(outcome.id, zen.fallbackOutcomeId);
  });
});
