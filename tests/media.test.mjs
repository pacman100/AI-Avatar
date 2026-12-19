import test from 'node:test';
import assert from 'node:assert/strict';
import { access } from 'node:fs/promises';
import { CAREER_PHOTOS, MEDIA, selectMedia } from '../media.js';

test('all curated assets exist locally', async () => {
  for (const key of Object.keys(MEDIA)) await access(new URL('../media/' + key + '.' + (MEDIA[key][3] || 'jpeg'), import.meta.url));
});

test('specific projects take precedence over generic company mentions', () => {
  assert.deepEqual(selectMedia('Show me the A* agent at Amazon', 'FAST'), ['astar']);
  assert.deepEqual(selectMedia('What is PEFT?', 'Accelerate'), ['peft']);
  assert.deepEqual(selectMedia('What about FSDP?', ''), ['fsdp']);
  assert.deepEqual(selectMedia('What languages do you speak?', 'Hindi and English'), []);
  assert.deepEqual(selectMedia('How fast was inference?', '8ms'), []);
  assert.deepEqual(selectMedia('What is your h-index?', ''), ['scholar']);
  assert.deepEqual(selectMedia('Tell me more', 'I developed FAST.'), ['fast']);
});

test('activity photos match the event or paper, not generic framework use', () => {
  assert.deepEqual(selectMedia('What do you enjoy outside of work?', ''), ['painting', 'waves', 'forever', 'wolf']);
  assert.deepEqual(selectMedia('Your PyTorch conference talk?', ''), ['talk', 'poster', 'group', 'team']);
  assert.deepEqual(selectMedia('PyTorch FSDP?', ''), ['fsdp']);
  assert.deepEqual(selectMedia('PEFT at DataHack Summit?', ''), ['datahack']);
  assert.deepEqual(selectMedia('Your KDD and HISS papers?', ''), ['hiss', 'be3r']);
});

test('hobby answers show each artwork once and narrow by medium or title', () => {
  const paintings = ['painting', 'waves', 'forever'];
  assert.deepEqual(selectMedia('What are your hobbies?', 'Colours of Nature'), [...paintings, 'wolf']);
  assert.deepEqual(selectMedia('Show your paintings', 'A lone wolf'), paintings);
  assert.deepEqual(selectMedia('Any sketches?', ''), ['wolf']);
  for (const key of [...paintings, 'wolf']) {
    assert.deepEqual(selectMedia('Show me ' + MEDIA[key][0], 'I enjoy painting'), [key]);
  }
});

test('career photos run newest first and distinguish the NeurIPS workshop', () => {
  assert.deepEqual(CAREER_PHOTOS, ['area83', 'skills', 'peftTalk', 'talk', 'poster', 'offsite', 'kdd', 'microsoft']);
  assert.match(MEDIA.peftTalk[0], /NeurIPS workshop · Dec 16, 2023/);
});
