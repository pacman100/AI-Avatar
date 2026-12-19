import { PYTORCH_TALK } from './constants.js?v=61';

// Only curated local files may be displayed, never URLs from a model response.
export const CAREER_PHOTOS = ['area83', 'skills', 'peftTalk', 'talk', 'poster', 'offsite', 'kdd', 'microsoft'];
export const MEDIA = {
  area83: ['Amazon Search', 'Amazon Search team outing at Area 83', /amazon (?:core )?search|area\s*83/i],
  kdd: ['KDD 22 @ Amazon IML', 'Presenting the BE3R poster at KDD 2022 with Amazon IML', /amazon iml|kdd 22|kdd 2022|(?:be3r|kdd).*poster|poster.*(?:be3r|kdd)/i, 'webp'],
  skills: ['NIT Goa Alumni Meet Presentation · Apr 25, 2025', 'Presenting technical skills and critical thinking at the NIT Goa Alumni Meet on April 25, 2025', /nit goa alumni|alumni meet|technical skills|critical thinking/i, 'png'],
  offsite: ['Accelerate team', 'Accelerate team at the Hugging Face offsite in 2023', /accelerate team|hugging face offsite/i],
  peftTalk: ['PEFT talk @ NeurIPS workshop · Dec 16, 2023', 'Mark Saroufim’s December 16, 2023 post introducing my PEFT talk at the NeurIPS workshop', /peft (?:talk|presentation)|neurips|mark saroufim/i, 'png'],
  microsoft: ['Microsoft', 'Microsoft team photo on a decorated cake', /microsoft|bing ads/i],
  painting: ['Colours of Nature', 'A lamp-lined path among trees in bright autumn colors', /colou?rs of nature/i],
  waves: ['Joy of Painting', 'Blue waves breaking on a golden beach', /joy of painting/i],
  forever: ['Then, Now and Forever', 'Two profiles framing moonlit and sunset scenes', /then,? now,? (?:and|&) forever/i],
  wolf: ['A lone wolf', 'A pencil sketch of a wolf surrounded by drawing pencils', /\b(?:lone )?wolf\b/i],
  datahack: ['DataHack 2023', 'DataHack Summit 2023 speaker announcement · Doing more with less', /data ?hack|\bDHS\b|doing more with less/i],
  talk: ['PyTorch talk · Oct 2023', 'Speaking at PyTorch Conference 2023', /pytorch (?:conference|talk|presentation)|llama in your backyard/i],
  poster: ['PEFT poster · Oct 2023', 'Fine-Tuning Very Large Models on Consumer Hardware · PyTorch 2023', /(?:pytorch|peft) (?:conference )?poster|consumer hardware poster/i],
  group: ['Conference group', 'Group photo at PyTorch Conference 2023', /pytorch (?:conference )?group/i],
  team: ['PyTorch team', 'Team photo around a conference table', /pytorch team/i],
  hiss: ['HISS', 'HISS acceptance announcement for the SIGIR eCommerce workshop in 2022', /\bhiss\b|sigir(?:ecom| ecommerce)?\b|hybrid inference/i],
  be3r: ['BE3R', 'BE3R acceptance announcement for KDD 2022', /\bbe3r\b|\bkdd\b|expert routing/i],
  peft: ['PEFT', 'Parameter-efficient fine-tuning', /\bpeft\b|parameter.efficient fine.tuning/i],
  fsdp: ['FSDP', 'How Accelerate shards model weights across GPUs', /\bfsdp\b|fully sharded/i],
  accelerate: ['Accelerate', 'Hugging Face Accelerate repository snapshot', /\bAccelerate\b/],
  transformers: ['Transformers', 'Hugging Face Transformers', /\btransformers (?:library|trainer)|hugging face transformers|trainer api/i],
  fast: ['FAST', 'Fast, Adaptable, Scalable Training', /\bFAST\b|\b[Ff]ast (?:training|framework)|[Ff]ast, [Aa]daptable/],
  astar: ['A* agent', 'Amazon ticket resolution workflow with Bedrock and MCP tools', /\b(?:astar|a[ -]star|seller tickets?)\b|\bA\*(?!\*)|ticket auto.resolution/i],
  r3d: ['R3D', 'EMNLP 2025 Industry Track poster acceptance decision', /\br3d\b|\bemnlp\b/i],
  owl: ['Know It Owl', 'Microsoft hackathon question-answering chatbot', /know.it.owl|hackathon|machine reading comprehension/i],
  scholar: ['Google Scholar', 'Research and citation snapshot', /google scholar|citations?|h.index|i10.index|publications?|research papers/i],
  portrait: ['Portrait', 'Sourab Mangrulkar’s GitHub portrait', /portrait|profile (?:picture|photo)|photo of (?:you|sourab)|what do you look like/i],
  amazon: ['Amazon Science', 'Amazon Science', /\bamazon\b|sponsored products|core search/i],
};

const paintings = ['painting', 'waves', 'forever'];
const artworks = [...paintings, 'wolf'];

function artworkFor(text) {
  const named = artworks.filter(key => MEDIA[key][2].test(text));
  if (named.length) return named;
  const paint = /\bpaint(?:ings?|ed|s)?\b/i.test(text);
  const sketch = /\b(?:sketch(?:es|ing)?|draw(?:ings?)?)\b/i.test(text);
  if (paint && !sketch) return paintings;
  if (sketch && !paint) return ['wolf'];
  if (paint || /\b(?:artworks?|hobbies|hobby|art|pastimes?)\b|life beyond code|outside (?:of )?work|free time|spare time/i.test(text)) return artworks;
  return [];
}

export function selectMedia(question, answer) {
  const matches = text => Object.keys(MEDIA).filter(key => MEDIA[key][2].test(text));
  const art = artworkFor(question);
  if (art.length) return art;
  const direct = matches(question);
  if (/pytorch/i.test(question) && /conference|talk|photo|poster|team|group|speaking|presentation/i.test(question)) {
    if (/team/i.test(question)) return ['team', 'group'];
    if (/poster/i.test(question)) return ['poster', 'talk'];
    return ['talk', 'poster', 'group', 'team'];
  }
  if (!direct.length && /invited talks?|speaking engagements?|conference talks?/i.test(question)) {
    return ['talk', 'poster', 'datahack'];
  }
  if (direct.includes('datahack')) return ['datahack'];
  if (/\baccelerate\b/i.test(question)) direct.push('accelerate');
  if (/\btransformers\b/i.test(question)) direct.push('transformers');
  if (/^(fast|what is fast|tell me about fast)[?.!]*$/i.test(question)) direct.push('fast');
  if (/open.source|hugging ?face/i.test(question) && !direct.length) {
    return ['peft', 'accelerate', 'transformers'];
  }
  const specific = direct.filter(key => key !== 'amazon');
  if (specific.length) return [...new Set(specific)].slice(0, 3);
  if (!direct.length && artworkFor(answer).length) return artworkFor(answer);
  const related = matches(answer).filter(key => key !== 'amazon');
  return (related.length ? related : direct).slice(0, 3);
}

function preview(src, caption) {
  const dialog = document.querySelector('#preview');
  const image = dialog.querySelector('img');
  image.src = src;
  image.alt = caption;
  dialog.querySelector('a').href = src;
  dialog.querySelector('h2').textContent = caption;
  dialog.showModal();
}

export function imageCarousel(keys, initialKey = keys[0]) {
  const photos = gallery(keys);
  photos.classList.add('reply-slides');
  const carousel = document.createElement('div');
  carousel.className = 'reply-carousel';
  carousel.append(photos);
  if (keys.length === 1) return carousel;

  // A preview at either end lets the first and last photos have neighbors.
  const slides = [...photos.children];
  function previewSlide(slide) {
    const copy = slide.cloneNode(true);
    copy.tabIndex = -1;
    copy.setAttribute('aria-hidden', 'true');
    copy.onclick = () => slide.click();
    return copy;
  }
  photos.prepend(previewSlide(slides.at(-1)));
  photos.append(previewSlide(slides[0]));

  function center(slide) {
    photos.scrollLeft = slide.offsetLeft - (photos.clientWidth - slide.offsetWidth) / 2;
  }
  requestAnimationFrame(() => center(slides[keys.indexOf(initialKey)] ?? slides[0]));
  photos.addEventListener('scrollend', () => {
    const middle = photos.scrollLeft + photos.clientWidth / 2;
    if (middle < slides[0].offsetLeft) center(slides.at(-1));
    if (middle > slides.at(-1).offsetLeft + slides.at(-1).offsetWidth) center(slides[0]);
  });
  photos.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    const index = slides.indexOf(event.target);
    const step = event.key === 'ArrowRight' ? 1 : -1;
    const next = slides[(index + step + slides.length) % slides.length];
    next.focus({ preventScroll: true });
    center(next);
  });
  return carousel;
}

function gallery(keys) {
  const group = document.createElement('section');
  group.className = 'media';
  group.setAttribute('aria-label', 'Related images');
  for (const key of keys) {
    const [name, caption] = MEDIA[key];
    const button = document.createElement('button');
    button.type = 'button';
    if ([...artworks, 'datahack', 'poster', 'group', 'team', 'talk', 'be3r', 'hiss'].includes(key)) {
      button.className = 'activity';
    }
    button.setAttribute('aria-label', 'Enlarge ' + name);
    const img = document.createElement('img');
    img.alt = caption;
    img.loading = 'lazy';
    img.onerror = () => button.remove();
    img.src = './media/' + key + '.' + (MEDIA[key][3] || 'jpeg');
    img.className = key;
    const label = document.createElement('span');
    label.textContent = name;
    button.append(img, label);
    button.onclick = () => preview(img.src, artworks.includes(key) ? name + ' · ' + caption : caption);
    group.append(button);
  }
  return group;
}

export function attachMedia(target, question, answer, timeline = false) {
  if (timeline) {
    for (const heading of target.querySelectorAll('h3')) {
      const title = heading.nextElementSibling;
      const summary = title.nextElementSibling;
      const keys = selectMedia(title.textContent, summary.textContent);
      if (keys.length) summary.after(gallery(keys));
    }
  } else {
    const keys = selectMedia(question, answer);
    if (keys.includes('talk')) {
      const link = document.createElement('a');
      link.href = PYTORCH_TALK.url;
      link.target = '_blank';
      link.rel = 'noopener';
      link.textContent = 'Watch on YouTube · 22:27 ↗';
      target.append(link);
    }
    if (keys.length && !target.querySelector('.reply-carousel')) target.prepend(imageCarousel(keys));
  }
}
