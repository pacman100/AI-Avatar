import { SITE_TOPICS } from './constants.js?v=61';
import { createChat } from './chat.js?v=61';
import { bind, view } from './view.js?v=61';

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
}

function suggestTopic(topic) {
  if (Object.hasOwn(SITE_TOPICS, topic)) view.fill(SITE_TOPICS[topic]);
}

suggestTopic(params.get('topic'));
