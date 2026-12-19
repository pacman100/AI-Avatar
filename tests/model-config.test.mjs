import test from 'node:test';
import assert from 'node:assert/strict';
import { MODEL } from '../constants.js';

test('uses WebLLM Qwen3.5 with a shared 4K context', () => {
  assert.equal(MODEL.id, 'Qwen3.5-2B-q4f16_1-MLC');
  assert.match(MODEL.runtime, /@mlc-ai\/web-llm@/);
  assert.equal(MODEL.reasoning.enabled, false);
  assert.equal(MODEL.maxSequenceLength, 4096);
  assert.ok(MODEL.generation.temperature >= 0);
  assert.ok(MODEL.generation.top_p > 0 && MODEL.generation.top_p <= 1);
});
