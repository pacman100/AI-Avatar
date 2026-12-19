import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { generationContext } from '../grounding.js';
import { CAREER_OVERVIEW, CAREER_PROMPT, PROFILE_FILES, QUESTIONS, SYSTEM_PROMPT } from '../constants.js';

test('non-career inference paths include every real profile section in order and retain chat history', async () => {
  const profile = (await Promise.all(PROFILE_FILES.map(name =>
    readFile(new URL('../files/' + name + '.md', import.meta.url), 'utf8')
  ))).join('\n\n');
  assert.match(SYSTEM_PROMPT, /Keep paragraphs short/);
  assert.match(SYSTEM_PROMPT, /Never add unsupported work/);
  for (const content of [...Object.values(QUESTIONS).filter(question => !CAREER_OVERVIEW.test(question)), 'Which awards did you receive?', 'What about education?']) {
    const messages = [
      { role: 'user', content: 'Awards?' }, { role: 'assistant', content: 'DGA ML Challenge' },
      { role: 'user', content },
    ];
    const { turns, career } = generationContext(profile, messages);
    assert.equal(career, false);
    assert.ok(turns[0].content.startsWith(SYSTEM_PROMPT + '\n\n' + profile));
    assert.deepEqual(turns.slice(1, -1), messages.slice(0, -1));
    assert.ok(turns.at(-1).content.startsWith(content));
    if (!career) assert.match(turns.at(-1).content, /Only answer if this is about me/);
  }
});

test('model sources include LinkedIn and count the research internship', async () => {
  assert.ok(PROFILE_FILES.includes('linkedin') && PROFILE_FILES.includes('about'));
  const bio = await readFile(new URL('../files/about.md', import.meta.url), 'utf8');
  assert.match(bio, /8\.5 years of experience/);
  const career = await readFile(new URL('../files/career_experience.md', import.meta.url), 'utf8');
  assert.match(career, /IIT Mandi .*Research Intern/);
});

test('career requests keep Eternal and Hugging Face facts beside the question', () => {
  for (const content of ['Tell me about your career in machine learning.', 'Walk me through your work history']) {
    const question = { role: 'user', content };
    const { turns } = generationContext('profile', [question]);
    assert.equal(question.content, content);
    assert.match(turns.at(-1).content, /### Eternal.*I curate training data.*supervised fine-tuning.*evaluation benchmarks.*hundreds of billions to trillions/s);
    assert.match(turns.at(-1).content, /### Hugging Face[^#]*I created PEFT/);
    assert.doesNotMatch(turns.at(-1).content, /concise first-person career overview/);
    assert.match(turns.at(-1).content, /### Eternal.*long-context modeling/s);
    assert.ok(turns[0].content.includes(CAREER_PROMPT));
    assert.doesNotMatch(turns[0].content, /Output exactly this one sentence and stop/);
  }
});
