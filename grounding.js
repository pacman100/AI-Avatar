import { CAREER, LIMITS, PYTORCH_TALK, SITE_TOPICS, SCOPE_PROMPT, SYSTEM_PROMPT } from './constants.js?v=91';

export const timeline = CAREER.map(([dates, company, title, summary]) =>
  `### ${company} · ${dates}\n**${title}**\n${summary}`).join('\n\n');

export function generationContext(profile, messages) {
  const current = messages.at(-1);
  // Generated answers can contain errors and consume most of the context window.
  const prior = messages.slice(0, -1).filter(turn => turn.role === 'user');
  if (prior.some(turn => turn.content === SITE_TOPICS.talk)) {
    profile += "\n\n" + PYTORCH_TALK.summary;
  }
  const request = prior.length
    ? { role: 'user', content: [
        'Earlier questions (reference only)',
        ...prior.map(turn => JSON.stringify(turn.content.slice(0, LIMITS.priorQuestionChars))),
        'Current question',
        current.content,
      ].join('\n') }
    : current;
  const content = [SYSTEM_PROMPT, profile, SCOPE_PROMPT].join('\n\n');
  return { turns: [{ role: 'system', content }, request] };
}
