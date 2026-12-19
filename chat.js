import { PYTORCH_TALK, SITE_TOPICS, CAREER_OVERVIEW, COMMAND, EVENT, GREETING, LIMITS, MODEL, STATE, STATUS, TEXT } from './constants.js?v=91';
import { timeline } from './grounding.js?v=91';
import { splitReasoning } from './formatting.js?v=91';

export function createChat(view, createWorker) {
  let state, worker, queued, pending;
  let history = [];

  function update(next, message = STATUS[next]) {
    state = next;
    view.update(state, message);
  }

  function fail(message) {
    worker?.terminate();
    worker = null;
    if (pending?.career || (queued && queued === view.draft() && CAREER_OVERVIEW.test(queued))) {
      if (pending) view.reply(TEXT.careerUnavailable);
      else view.exchange(queued, TEXT.careerUnavailable, true);
      view.timeline(timeline, true);
    } else if (pending) view.undo(pending.content);
    queued = null;
    pending = null;
    update(STATE.IDLE, message);
  }

  function remember(content, answer) {
    history.push({ role: 'user', content }, { role: 'assistant', content: answer });
    history = history.slice(-2 * LIMITS.exchanges);
  }

  function receive({ data: { type, value } }) {
    switch (type) {
      case EVENT.UNSUPPORTED:
        return fail(TEXT.unsupported);
      case EVENT.ERROR:
        return fail(TEXT.modelError);
      case EVENT.PROGRESS:
        return view.status(TEXT.progress(value));
      case EVENT.READY:
        update(STATE.READY);
        // A preload or an edited draft must never submit automatically.
        if (queued && queued === view.draft()) ask();
        queued = null;
        break;
      case EVENT.TOKEN:
        pending.answer += value;
        view.reply(pending.answer, MODEL.reasoning.enabled);
        break;
      case EVENT.DONE: {
        const { finishReason, generation } = value ?? {};
        console.info("WebLLM generation settings", JSON.stringify(generation));
        console.info("WebLLM finish_reason", finishReason ?? "unknown");
        if (pending.answer) {
          const finalAnswer = splitReasoning(pending.answer, MODEL.reasoning.enabled).answer;
          if (finalAnswer) remember(pending.content, finalAnswer);
          if (pending.career) view.timeline(timeline);
          else view.finish(pending.content, finalAnswer);
        } else {
          view.reply(state === STATE.STOPPING ? TEXT.stopped : TEXT.empty);
        }
        pending = null;
        update(STATE.READY, finishReason === "length" ? TEXT.lengthReached : STATUS[STATE.READY]);
        break;
      }
    }
  }

  function start(question = null) {
    if (state !== STATE.IDLE) return;
    queued = question;
    update(STATE.LOADING);
    try {
      worker = createWorker();
      worker.onerror = () => fail(TEXT.workerError);
      worker.onmessage = receive;
      worker.postMessage({ type: COMMAND.LOAD });
    } catch {
      fail(TEXT.originError);
    }
  }

  function ask() {
    const content = view.draft();
    if (!content) return view.focus();
    if (![STATE.IDLE, STATE.READY].includes(state)) return;
    if (content === SITE_TOPICS.talk) {
      remember(content, PYTORCH_TALK.summary);
      view.exchange(content, PYTORCH_TALK.summary);
      return view.finish(content, PYTORCH_TALK.summary);
    }
    if (state === STATE.IDLE) {
      if (GREETING.test(content)) return view.exchange(content, TEXT.greeting);
      return start(content);
    }
    const career = CAREER_OVERVIEW.test(content);
    pending = { content, answer: '', career };
    view.exchange(content, career ? TEXT.careerWaiting : TEXT.waiting, career);
    update(STATE.WRITING);
    worker.postMessage({ type: COMMAND.ASK, messages: [...history, { role: 'user', content }] });
  }

  function reset() {
    if (state !== STATE.READY) {
      worker?.terminate();
      worker = null;
    }
    history = [];
    pending = queued = null;
    view.clear();
    update(worker ? STATE.READY : STATE.IDLE);
    view.focus();
  }

  update(STATE.IDLE);
  return {
    ask, reset,
    preload: () => start(),
    suggest(question) {
      view.fill(question);
      ask();
    },
    submit() {
      if (state !== STATE.WRITING) return ask();
      update(STATE.STOPPING);
      worker.postMessage({ type: COMMAND.STOP });
    },
  };
}
