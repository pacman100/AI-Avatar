// Build only known elements. Model output and user-supplied strings never become HTML.
function inline(parent, text) {
  for (const part of text.split(/(\*\*[^*\n]+?\*\*|\*[^*\n]+?\*|`[^`]+`|\$[^\s$][^$]*\$)/g)) {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      const bold = document.createElement('strong');
      bold.textContent = part.slice(2, -2);
      parent.append(bold);
    } else if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      const emphasis = document.createElement('em');
      emphasis.textContent = part.slice(1, -1);
      parent.append(emphasis);
    } else if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      const code = document.createElement('code');
      code.textContent = part.slice(1, -1);
      parent.append(code);
    } else if (part.startsWith('$') && part.endsWith('$') && part.length > 2) {
      const math = document.createElement('span');
      math.className = 'math';
      math.textContent = part.slice(1, -1).replace(/\\(log|ln|sin|cos|tan|exp)\b/g, '$1')
        .replace(/\\times\b/g, '×').replace(/\\cdot\b/g, '·').replace(/\^2\b/g, '²');
      parent.append(math);
    } else parent.append(part);
  }
}

export function splitReasoning(text, thinking = false) {
  const cleaned = text.replace(/<\|[^>|]+\|>/g, '');
  const opening = cleaned.match(/<think>/i);
  if (opening) {
    const start = opening.index;
    const afterOpening = start + opening[0].length;
    const closing = cleaned.slice(afterOpening).match(/<\/think>/i);
    if (!closing) {
      return {
        reasoning: cleaned.slice(afterOpening),
        answer: cleaned.slice(0, start),
        complete: false,
      };
    }
    const end = afterOpening + closing.index;
    const answer = cleaned.slice(0, start) + cleaned.slice(end + closing[0].length);
    return {     reasoning: cleaned.slice(afterOpening, end).trim(), answer, complete: true };
  }

  const closingTag = cleaned.match(/<\/think>/i);
  if (closingTag) {
    const end = closingTag.index;
    const prefix = cleaned.slice(0, end).trim();
    const answer = cleaned.slice(end + closingTag[0].length).trim();
    const thinkingHeading = prefix.match(/^(?:#{1,6}\s*)?(?:Thinking(?: Process)?|Analysis|Reasoning)\s*:?\s*\n+/i);
    const reasoning = thinkingHeading
      ? prefix.slice(thinkingHeading[0].length).trim()
      : prefix.replace(/^\s*<think>\s*/i, '').replace(/^\s*<think>\s*/i, '').trim();
    return { reasoning, answer, complete: true };
  }

  const reasoningStart = cleaned.match(/^(?:#{1,6}\s*)?(?:Thinking(?: Process)?|Analysis|Reasoning)\s*:?\s*\n+/i);
  if (reasoningStart) {
    const reasoningText = cleaned.slice(reasoningStart[0].length);
    const closingOnly = reasoningText.match(/<\/?think>/i);
    if (closingOnly) {
      const closingIndex = closingOnly.index;
      const closingText = reasoningText.slice(closingIndex);
      const closing = closingText.match(/<\/think>/i);
      if (closing) {
        const end = closingIndex + closing.index;
        return {
          reasoning: reasoningText.slice(0, closingIndex).trim(),
          answer: reasoningText.slice(end + closing[0].length).trim(),
          complete: true,
        };
      }
    }
    const finalMarker = reasoningText.match(/(?:^|\n)(?:#{1,6}\s*)?(?:Final Answer|Answer|Response)\s*:?\s*\n+/i);
    if (finalMarker) {
      const markerStart = reasoningText.indexOf(finalMarker[0]);
      return {
        reasoning: reasoningText.slice(0, markerStart).trim(),
        answer: reasoningText.slice(markerStart + finalMarker[0].length).trim(),
        complete: true,
      };
    }
    return { reasoning: reasoningText.trim(), answer: '', complete: false };
  }

  return thinking
    ? { reasoning: cleaned, answer: '', complete: false }
    : { reasoning: '', answer: cleaned, complete: false };
}

function renderBlocks(fragment, text) {
  let list, code, fence;
  let lines = [];
  for (const line of text.split(/\r?\n/)) {
    if (code) {
      if (line.trim() === fence) {
        code.textContent = lines.join('\n');
        code = null;
        lines = [];
      } else lines.push(line);
      continue;
    }
    const opening = line.match(/^\s*(```|~~~)\s*([\w+#.-]*)\s*$/);
    if (opening) {
      list = null;
      fence = opening[1];
      const pre = document.createElement('pre');
      code = document.createElement('code');
      if (opening[2]) pre.setAttribute('data-language', opening[2]);
      pre.append(code);
      fragment.append(pre);
      continue;
    }
    const item = line.match(/^\s*([-*+•]|\d+[.)])\s+(.+)/);
    if (item) {
      const tag = /^\d/.test(item[1]) ? 'ol' : 'ul';
      if (list?.localName !== tag) {
        list = document.createElement(tag);
        fragment.append(list);
      }
      const li = document.createElement('li');
      inline(li, item[2]);
      list.append(li);
    } else {
      const quote = line.match(/^\s*>\s?(.*)$/);
      if (quote) {
        list = null;
        const blockquote = document.createElement('blockquote');
        inline(blockquote, quote[1]);
        fragment.append(blockquote);
      } else if (line.trim()) {
        list = null;
        const heading = /^#{1,6}\s+/.test(line);
        const block = document.createElement(heading ? 'h3' : 'p');
        inline(block, line.replace(/^#{1,6}\s+/, ''));
        fragment.append(block);
      }
    }
  }
  // The closing fence may still be streaming.
  if (code) code.textContent = lines.join('\n');
}

export function renderAnswer(target, text, { thinking = false } = {}) {
  const fragment = document.createDocumentFragment();
  const { reasoning, answer } = splitReasoning(text, thinking);
  if (thinking && reasoning) {
    const details = target.querySelector('.reasoning') ?? document.createElement('details');
    details.className = 'reasoning';
    const expanded = details.open;
    const summary = document.createElement('summary');
    summary.textContent = 'Reasoning';
    summary.addEventListener('click', event => {
      event.preventDefault();
      details.open = !details.open;
    });
    details.replaceChildren(summary);
    details.open = expanded;
    renderBlocks(details, reasoning);
    fragment.append(details);
  }
  renderBlocks(fragment, answer);
  target.replaceChildren(fragment);
}
