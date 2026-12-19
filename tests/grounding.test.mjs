import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { generationContext } from '../grounding.js';
import { PROFILE_FILES, QUESTIONS, SYSTEM_PROMPT, SCOPE_PROMPT, SITE_TOPICS } from '../constants.js';

const profile = (await Promise.all(PROFILE_FILES.map(name =>
  readFile(new URL('../files/' + name + '.md', import.meta.url), 'utf8')
))).join('\n\n');
const user = content => ({ role: 'user', content });

test('every preset uses the same complete profile and unmodified first question', () => {
  assert.match(profile, /8\.5 years of experience/);
  assert.match(profile, /IIT Mandi/);
  for (const question of Object.values(QUESTIONS)) {
    assert.deepEqual(generationContext(profile, [user(question)]).turns, [
      { role: 'system', content: [SYSTEM_PROMPT, profile, SCOPE_PROMPT].join('\n\n') },
      user(question),
    ]);
  }
});

test('PEFT follow-up retains questions without duplicating profile facts or hallucinations', () => {
  const { turns } = generationContext(profile, [
    user(QUESTIONS.code), { role: 'assistant', content: 'co-founder of Accelerate' },
    user('Deep dive into Accelerate'), { role: 'assistant', content: 'millions of nodes' },
    user('what about PEFT?'),
  ]);
  assert.equal(turns.length, 2);
  assert.match(turns[0].content, /I created PEFT/);
  assert.equal(turns[1].content, [
    'Earlier questions (reference only)',
    JSON.stringify(QUESTIONS.code),
    JSON.stringify('Deep dive into Accelerate'),
    'Current question',
    'what about PEFT?',
  ].join('\n'));
  assert.equal(turns[0].content, [SYSTEM_PROMPT, profile, SCOPE_PROMPT].join('\n\n'));
  assert.doesNotMatch(JSON.stringify(turns), /co-founder of Accelerate|millions of nodes/);
});

test('curated talk facts remain available for follow-ups', () => {
  const { turns } = generationContext(profile, [user(SITE_TOPICS.talk), user('Which code model?')]);
  assert.match(turns[0].content, /Code Llama/);
});
