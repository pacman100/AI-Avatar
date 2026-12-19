import { CAREER, CAREER_OVERVIEW, CAREER_PROMPT, HOBBY_PROMPT, HOBBY_QUERY, QUESTION_SCOPE, SCOPE_PROMPT, SYSTEM_PROMPT } from './constants.js?v=61';

export const timeline = CAREER.map(([dates, company, title, summary]) =>
  `### ${company} · ${dates}\n**${title}**\n${summary}`).join('\n\n');

export function generationContext(profile, messages) {
  const question = messages.at(-1).content;
  const career = CAREER_OVERVIEW.test(question);
  const hobbies = !career && HOBBY_QUERY.test(question);
  // if (career) {
  //   const system = [SYSTEM_PROMPT, CAREER_PROMPT].join('\n\n');
  //   const request = [question, timeline].join('\n\n');
  //   const turns = [
  //     { role: 'system', content: system },
  //     ...messages.slice(0, -1),
  //     { role: 'user', content: request },
  //   ];
  //   return { turns, career, hobbies };
  // }
  const guidance = hobbies ? HOBBY_PROMPT : '';
  // const content = [SYSTEM_PROMPT, profile, guidance, SCOPE_PROMPT].filter(Boolean).join('\n\n');

  const content = [SYSTEM_PROMPT, profile, SCOPE_PROMPT].filter(Boolean).join('\n\n');
  console.log(content)
  const request = { role: 'user', content: question };
  console.log([{ role: 'system', content }, ...messages.slice(0, -1), request])
  return { turns: [{ role: 'system', content }, ...messages.slice(0, -1), request], career, hobbies };
}
