import { SITE_TOPICS } from './constants.js?v=91';
import { createChat } from './chat.js?v=91';
import { bind, view } from './view.js?v=91';

const workerUrl = new URL('./worker.js', import.meta.url);
workerUrl.search = new URL(import.meta.url).search;

bind(createChat(view, () => new Worker(workerUrl, { type: 'module' })));

const params = new URLSearchParams(location.search);
if (location.pathname.startsWith('/AI-Avatar/')) {
  document.querySelector('footer a[href="https://pacman100.github.io/"]').href = '/';
}
const embedded = params.get('embed') === '1' && window.parent !== window;
if (embedded) {
  document.body.classList.add('embedded');
  document.body.classList.toggle('night', params.get('theme') === 'dark');
  window.addEventListener('message', event => {
    if (event.origin !== location.origin || event.source !== parent) return;
    if (event.data?.type === 'suggest') suggestTopic(event.data.topic);
    if (event.data?.type === 'theme') document.body.classList.toggle('night', event.data.dark === true);
  });
} else {
  const toggle = document.querySelector('#theme');
  const system = matchMedia('(prefers-color-scheme: dark)');
  let preference;
  try { preference = localStorage.getItem('avatar-theme'); } catch {}
  function applyTheme() {
    const dark = preference ? preference === 'dark' : system.matches;
    document.body.classList.toggle('night', dark);
    toggle.setAttribute('aria-pressed', String(dark));
    toggle.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
  }
  toggle.onclick = () => {
    preference = document.body.classList.contains('night') ? 'light' : 'dark';
    applyTheme();
    try { localStorage.setItem('avatar-theme', preference); } catch {}
  };
  system.addEventListener('change', applyTheme);
  applyTheme();
}

function suggestTopic(topic) {
  if (Object.hasOwn(SITE_TOPICS, topic)) view.fill(SITE_TOPICS[topic]);
}

suggestTopic(params.get('topic'));
