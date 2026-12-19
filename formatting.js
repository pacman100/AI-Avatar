// Build only known elements. Model output and user-supplied strings never become HTML.
function inline(parent, text) {
  for (const part of text.split(/(\*\*[^*\n]+?\*\*|\*[^*\n]+?\*|`[^`]+`|\$[^\s$][^$]*\$)/g)) {
    if (!part) continue;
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

// Split table cells without treating escaped pipes or pipes in code spans as delimiters.
function tableCells(line) {
  let text = line.trim();
  // Some model replies escape only the leading table marker.
  if (text.startsWith('\\|')) text = text.slice(1);
  const cells = [];
  let cell = '', fences = 0, separators = 0, trailing = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '\\' && text[i + 1] === '|' && !fences) {
      cell += '|';
      i++;
    } else if (ch === String.fromCharCode(96)) {
      let end = i + 1;
      while (text[end] === ch) end++;
      const run = end - i;
      if (!fences) fences = run;
      else if (fences === run) fences = 0;
      cell += text.slice(i, end);
      i = end - 1;
    } else if (ch === '|' && !fences) {
      separators++;
      if (i > 0) cells.push(cell.trim());
      trailing = i === text.length - 1;
      cell = '';
    } else cell += ch;
  }
  if (!separators) return null;
  if (!trailing) cells.push(cell.trim());
  return cells.length ? cells : null;
}

function nextNonblank(lines, index) {
  while (index < lines.length && !lines[index].trim()) index++;
  return index;
}

function renderTable(fragment, lines, start) {
  const labels = tableCells(lines[start]);
  if (!labels) return null;

  // Be forgiving about extra blank lines only for rows with leading markers.
  const marked = /^\s*\\?\|/.test(lines[start]);
  const separatorIndex = marked ? nextNonblank(lines, start + 1) : start + 1;
  // Accept harmless extra spaces and repeated alignment colons from model output.
  const separator = tableCells(lines[separatorIndex] ?? '')?.map(cell =>
    cell.replace(/\s/g, '').replace(/^:+/, ':').replace(/:+$/, ':'));
  if (!separator || separator.length !== labels.length ||
      !separator.every(cell => /^:?-{3,}:?$/.test(cell))) return null;

  const align = separator.map(cell => cell.endsWith(':')
    ? cell.startsWith(':') ? 'center' : 'right'
    : 'left');
  const wrapper = document.createElement('div');
  wrapper.className = 'reply-table-scroll';
  wrapper.setAttribute('role', 'region');
  wrapper.setAttribute('aria-label', 'Response table');
  wrapper.tabIndex = 0;
  const table = document.createElement('table');
  const head = document.createElement('thead');
  const body = document.createElement('tbody');

  function addRow(section, values, header = false) {
    const row = document.createElement('tr');
    for (let col = 0; col < labels.length; col++) {
      const cell = document.createElement(header ? 'th' : 'td');
      if (header) cell.setAttribute('scope', 'col');
      cell.setAttribute('data-align', align[col]);
      const parts = (values[col] ?? '').split(/(<br\s*\/?>|\x60[^\x60]*\x60)/gi);
      for (const part of parts) {
        if (/^<br\s*\/?>$/i.test(part)) cell.append(document.createElement('br'));
        else inline(cell, part);
      }
      row.append(cell);
    }
    section.append(row);
  }

  addRow(head, labels, true);
  let end = separatorIndex + 1;
  while (end < lines.length) {
    const index = marked ? nextNonblank(lines, end) : end;
    if (index >= lines.length || (index !== end && !/^\s*\\?\|/.test(lines[index]))) break;
    const values = tableCells(lines[index]);
    if (!values || (!/^\s*\\?\|/.test(lines[index]) && values.length !== labels.length)) break;
    addRow(body, values);
    end = index + 1;
  }
  table.append(head, body);
  wrapper.append(table);
  fragment.append(wrapper);
  return end;
}

function renderBlocks(fragment, text) {
  const lines = text.split(/\r?\n/);
  let list = null;
  let code = null;
  let fence = '';
  let codeLines = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (code) {
      const candidate = line.trim();
      if (candidate.length >= fence.length && [...candidate].every(ch => ch === fence[0])) {
        code.textContent = codeLines.join('\n');
        code = null;
        codeLines = [];
      } else codeLines.push(line);
      continue;
    }

    const opening = line.match(/^\s*([\x60]{3,}|~{3,})\s*([\w+#.-]*)\s*$/);
    if (opening) {
      list = null;
      fence = opening[1];
      const pre = document.createElement('pre');
      code = document.createElement('code');
      if (opening[2]) code.setAttribute('data-language', opening[2]);
      pre.append(code);
      fragment.append(pre);
      continue;
    }

    if (!line.trim()) {
      list = null;
      continue;
    }

    const heading = line.match(/^\s{0,3}(#{1,6})(?:[ \t]+(.*)|[ \t]*)$/);
    if (heading) {
      list = null;
      const title = (heading[2] ?? '').replace(/[ \t]+#+[ \t]*$/, '').trim();
      if (title && !/^#+$/.test(title)) {
        const element = document.createElement('h' + heading[1].length);
        inline(element, title);
        fragment.append(element);
      }
      continue;
    }

    if (/^\s{0,3}\\?(?:(?:-[ \t]*){3,}|(?:\*[ \t]*){3,}|(?:_[ \t]*){3,})$/.test(line)) {
      list = null;
      fragment.append(document.createElement('hr'));
      continue;
    }

    const item = line.match(/^\s*([-*+•]|\d+[.)])\s+(.+)/);
    if (item) {
      const tag = /^\d/.test(item[1]) ? 'ol' : 'ul';
      if (list?.localName !== tag) {
        list = document.createElement(tag);
        if (tag === 'ol' && Number.parseInt(item[1], 10) !== 1) {
          list.setAttribute('start', String(Number.parseInt(item[1], 10)));
        }
        fragment.append(list);
      }
      const li = document.createElement('li');
      inline(li, item[2]);
      list.append(li);
      continue;
    }

    list = null;
    const quote = line.match(/^\s*>\s?(.*)$/);
    if (quote) {
      const blockquote = document.createElement('blockquote');
      inline(blockquote, quote[1]);
      fragment.append(blockquote);
      continue;
    }

    const tableEnd = renderTable(fragment, lines, i);
    if (tableEnd !== null) {
      i = tableEnd - 1;
      continue;
    }

    const paragraph = document.createElement('p');
    inline(paragraph, line);
    fragment.append(paragraph);
  }

  // The closing fence may still be streaming.
  if (code) code.textContent = codeLines.join('\n');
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