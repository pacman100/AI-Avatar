import test from 'node:test';
import assert from 'node:assert/strict';
import { createChat } from '../chat.js';
import { COMMAND, EVENT, LIMITS, STATE, TEXT } from '../constants.js';
import { splitReasoning } from '../formatting.js';

function setup() {
  const sent = [];
  const worker = {
    postMessage: message => sent.push(message),
    terminate() { this.closed = true; },
  };
  const view = {
    draft() { return this.input; },
    fill(text) { this.input = text; },
    update(state, message) { this.state = state; this.message = message; },
    exchange(question, answer) { this.input = ''; this.answer = answer; },
    reply(answer, thinking = false) { this.answer = thinking ? splitReasoning(answer, true).answer : answer; },
    undo(question) { this.input = question; },
    clear() { this.input = ''; },
    focus() {},
    finish() {},
    timeline(text) { this.roles = text; },
  };
  const chat = createChat(view, () => worker);
  const emit = (type, value) => worker.onmessage({ data: { type, value } });
  return { sent, worker, view, chat, emit };
}

test('greetings work without loading weights', () => {
  const { chat, view, sent } = setup();
  view.fill('Hi!');
  chat.submit();
  assert.equal(view.answer, TEXT.greeting);
  assert.equal(sent.length, 0);
});

test('editing a queued question prevents automatic submission', () => {
  const { chat, view, sent, emit } = setup();
  view.fill('How did you build PEFT?');
  chat.ask();
  view.fill('Another draft');
  emit(EVENT.READY);
  assert.deepEqual(sent, [{ type: COMMAND.LOAD }]);
  assert.equal(view.state, STATE.READY);
});

test('streams answers, bounds history and clears it on reset', () => {
  const { chat, view, sent, emit } = setup();
  for (let i = 0; i < LIMITS.exchanges + 2; i++) {
    view.fill('Question ' + i);
    chat.submit();
    if (!i) emit(EVENT.READY);
    emit(EVENT.TOKEN, 'One');
    emit(EVENT.TOKEN, ' two');
    emit(EVENT.DONE);
    assert.equal(view.answer, 'One two');
  }
  assert.equal(sent.at(-1).messages.length, 2 * LIMITS.exchanges + 1);
  chat.reset();
  chat.suggest('Next');
  assert.deepEqual(sent.at(-1).messages, [{ role: 'user', content: 'Next' }]);
});

test('stop, generation failure and retry preserve a usable chat', () => {
  const { chat, view, sent, worker, emit } = setup();
  chat.preload();
  emit(EVENT.READY);
  chat.suggest('First');
  chat.submit();
  assert.equal(sent.at(-1).type, COMMAND.STOP);
  emit(EVENT.DONE);
  assert.equal(view.answer, TEXT.stopped);
  chat.suggest('Retry me');
  emit(EVENT.ERROR);
  assert.equal(view.input, 'Retry me');
  assert.equal(worker.closed, true);
  chat.submit();
  assert.equal(sent.at(-1).type, COMMAND.LOAD);
});

test('career overview includes both Amazon roles in order and preserves follow-up context', () => {
  const { chat, view, sent, emit } = setup();
  chat.suggest('Tell me about your career in machine learning.');
  assert.equal(sent[0].type, COMMAND.LOAD);
  emit(EVENT.READY);
  assert.equal(sent[1].type, COMMAND.ASK);
  const draft = 'I lead an agents team as Applied Scientist III at Eternal. I worked on Amazon Core Search. I created PEFT at Hugging Face. Earlier I worked at Amazon and Microsoft.';
  emit(EVENT.TOKEN, draft);
  assert.equal(view.answer, draft);
  emit(EVENT.DONE);
  assert.equal(sent.length, 2);
  assert.equal(view.answer, draft);
  assert.deepEqual(view.roles.match(/^### .+$/gm), [
    '### Eternal · Sep 2026–Present', '### Amazon · May 2024–Aug 2026',
    '### Hugging Face · Apr 2022–May 2024', '### Amazon · Mar–Apr 2022',
    '### Amazon · Apr 2020–Mar 2022', '### Microsoft · Mar 2019–Apr 2020',
    '### Microsoft · Jul 2018–Feb 2019', '### IIT Mandi · May–Jul 2017',
    '### IIM Lucknow · Jan–Feb 2017',
  ]);
  assert.match(view.roles.split('### Amazon')[0], /team of three/);
  const overview = view.answer;
  view.fill('What did you do at Amazon?');
  chat.ask();
  assert.equal(sent.at(-1).messages[1].content, overview);
});

test('portfolio talk prompt provides a grounded answer and retains it for follow-ups', () => {
  const { chat, view, sent, emit } = setup();
  view.fill('Tell me about your PyTorch Conference talk.');
  chat.submit();
  assert.equal(sent.length, 0);
  assert.match(view.answer, /Younes Belkada/);
  assert.match(view.answer, /LLaMA 7B.*LoRA and QLoRA/);
  view.fill('Which code model did you use?');
  chat.submit();
  emit(EVENT.READY);
  assert.match(sent.at(-1).messages[1].content, /Code Llama/);
});

test('unsupported career requests show the verified timeline', () => {
  const { chat, view, emit } = setup();
  chat.suggest('Work experience');
  emit(EVENT.UNSUPPORTED);
  assert.equal(view.answer, TEXT.careerUnavailable);
  assert.match(view.roles, /Hugging Face/);
});

test('all FAQ suggestions submit immediately even before model loading', () => {
  for (const question of ['Tell me about your career.', 'What have you contributed to open source?', 'What do you enjoy outside of work?']) {
    const { chat, sent, emit } = setup();
    chat.suggest(question);
    assert.equal(sent[0].type, COMMAND.LOAD);
    emit(EVENT.READY);
    assert.equal(sent[1].type, COMMAND.ASK);
    assert.deepEqual(sent[1].messages, [{ role: 'user', content: question }]);
  }
});

test('length-limited model replies retain the output and explain why generation stopped', () => {
  const { chat, view, emit } = setup();
  chat.suggest('Tell me about your career.');
  emit(EVENT.READY);
  emit(EVENT.TOKEN, 'Partial answer');
  emit(EVENT.DONE, { finishReason: 'length', generation: {} });
  assert.equal(view.answer, 'Partial answer');
  assert.equal(view.state, STATE.READY);
  assert.equal(view.message, TEXT.lengthReached);
  chat.suggest('What about Hugging Face?');
  emit(EVENT.TOKEN, 'Complete answer');
  emit(EVENT.DONE, { finishReason: 'stop', generation: {} });
  assert.equal(view.answer, 'Complete answer');
  assert.notEqual(view.message, TEXT.lengthReached);
});
