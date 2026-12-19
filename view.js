import { CAREER_PHOTOS, attachMedia, imageCarousel, selectMedia } from './media.js?v=91';
import { renderAnswer } from './formatting.js?v=91';
import { LIMITS, MODEL, QUESTIONS, STATE, TEXT } from './constants.js?v=91';

const $ = selector => document.querySelector(selector);
const input = $('textarea');
const chat = $('#chat');
const send = $('#send');
const load = $('#load');
const arrow = send.firstElementChild;
const square = $('#stop-icon').content.firstElementChild;

input.maxLength = LIMITS.input;
load.append(MODEL.label);
load.title = TEXT.load;

function bubble(role, text) {
  const element = document.createElement('div');
  element.className = role;
  if (role === 'assistant') renderAnswer(element, text);
  else element.textContent = text;
  chat.append(element);
}

function status(message) {
  $('#status').textContent = message;
}

export const view = {
  status,
  draft: () => input.value.trim(),
  focus: () => input.focus(),
  fill(question) {
    input.value = question;
    input.focus();
  },
  update(state, message) {
    status(message);
    const writing = state === STATE.WRITING;
    load.disabled = state !== STATE.IDLE;
    load.classList.toggle('ready', state === STATE.READY || writing);
    send.disabled = state === STATE.LOADING || state === STATE.STOPPING;
    send.replaceChildren(writing ? square : arrow);
    send.setAttribute('aria-label', writing ? TEXT.stop : TEXT.send);
  },
  exchange(question, answer, career = false) {
    input.value = '';
    $('#intro').hidden = true;
    chat.hidden = false;
    bubble('user', question);
    bubble('assistant', answer);
    const message = chat.lastElementChild;
    const body = document.createElement('div');
    body.className = 'reply-body';
    body.append(...message.childNodes);
    message.append(body);
    const keys = career ? CAREER_PHOTOS : selectMedia(question, '');
    if (keys.length) message.prepend(imageCarousel(keys, career ? 'talk' : undefined));
    const questionBubble = chat.lastElementChild.previousElementSibling;
    chat.scrollTop += questionBubble.getBoundingClientRect().top - chat.getBoundingClientRect().top;
  },
  reply(answer, thinking = false) {
    const follow = chat.scrollHeight - chat.scrollTop - chat.clientHeight < LIMITS.followPixels;
    renderAnswer(chat.lastElementChild.querySelector('.reply-body'), answer, { thinking });
    if (follow) chat.scrollTop = chat.scrollHeight;
  },
  timeline(answer, expanded = false) {
    const details = document.createElement('details');
    details.open = expanded;
    const label = document.createElement('summary');
    label.textContent = 'Full career timeline';
    const body = document.createElement('div');
    renderAnswer(body, answer);
    attachMedia(body, '', answer, true);
    details.append(label, body);
    chat.lastElementChild.append(details);
  },
  finish(question, answer) {
    const follow = chat.scrollHeight - chat.scrollTop - chat.clientHeight < LIMITS.followPixels;
    attachMedia(chat.lastElementChild, question, answer);
    if (follow) chat.scrollTop = chat.scrollHeight;
  },
  undo(question) {
    chat.lastElementChild.remove();
    chat.lastElementChild.remove();
    if (!input.value) input.value = question;
    chat.hidden = !chat.childElementCount;
    $('#intro').hidden = !chat.hidden;
  },
  clear() {
    chat.replaceChildren();
    chat.hidden = true;
    $('#intro').hidden = false;
    input.value = '';
  },
};

export function bind(actions) {
  load.onclick = actions.preload;
  $('#reset').onclick = actions.reset;
  $('#ideas').onclick = event => {
    const button = event.target.closest('button');
    if (button) actions.suggest(QUESTIONS[button.dataset.question]);
  };
  $('#dock form').onsubmit = event => {
    event.preventDefault();
    actions.submit();
  };
  input.onkeydown = event => {
    if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
      event.preventDefault();
      actions.ask();
    }
  };
}
