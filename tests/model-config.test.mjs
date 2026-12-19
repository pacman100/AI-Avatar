import test from 'node:test';
import assert from 'node:assert/strict';
import { MODEL } from '../constants.js';

test('uses WebLLM Qwen3.5 with a concise deterministic career generation config', () => {
  assert.equal(MODEL.id, 'Qwen3.5-2B-q4f16_1-MLC');
  assert.match(MODEL.runtime, /@mlc-ai\/web-llm@/);
  assert.equal(MODEL.reasoning.enabled, false);
  assert.equal(MODEL.maxSequenceLength, 131072);
  assert.deepEqual(MODEL.careerGeneration, {
    max_tokens: 768,
    temperature: 0,
    top_p: 1,
    repetition_penalty: 1.0,
  });
});
