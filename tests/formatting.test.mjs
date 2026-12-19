import test from 'node:test';
import assert from 'node:assert/strict';
import { splitReasoning } from '../formatting.js';

test('splits incomplete and complete thinking blocks from the final answer', () => {
  assert.deepEqual(splitReasoning('<think>Planning the response'), {
    reasoning: 'Planning the response',
    answer: '',
    complete: false,
  });
  assert.deepEqual(splitReasoning('<think>I should be concise.</think>My answer.'), {
    reasoning: 'I should be concise.',
    answer: 'My answer.',
    complete: true,
  });
  assert.deepEqual(splitReasoning('<think>\n\n</think>\n\nMy answer.'), {
    reasoning: '',
    answer: '\n\nMy answer.',
    complete: true,
  });
  assert.deepEqual(splitReasoning('No thinking block'), {
    reasoning: '',
    answer: 'No thinking block',
    complete: false,
  });
  assert.deepEqual(splitReasoning('Thinking Process:\nI should summarize.\n\nFinal Answer:\nI work in ML.'), {
    reasoning: 'I should summarize.',
    answer: 'I work in ML.',
    complete: true,
  });
  assert.deepEqual(splitReasoning('Thinking Process:\nI should summarize.\n</think>\nI work in ML.'), {
    reasoning: 'I should summarize.',
    answer: 'I work in ML.',
    complete: true,
  });
  assert.deepEqual(splitReasoning('Reasoning:\nI should use a short answer.\n</think>\nI work in ML.'), {
    reasoning: 'I should use a short answer.',
    answer: 'I work in ML.',
    complete: true,
  });
});

test('treats streamed output as reasoning until the model closes its thinking block', () => {
  assert.deepEqual(splitReasoning('1. Analyze the request', true), {
    reasoning: '1. Analyze the request',
    answer: '',
    complete: false,
  });
  assert.deepEqual(splitReasoning('1. Analyze the request</think>My concise reply.', true), {
    reasoning: '1. Analyze the request',
    answer: 'My concise reply.',
    complete: true,
  });
});
