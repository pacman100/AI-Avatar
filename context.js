import { PROFILE_FILES, TEXT } from './constants.js?v=61';

export default async function loadProfile() {
  const sections = await Promise.all(PROFILE_FILES.map(async name => {
    const response = await fetch(`./files/${name}.md`, { cache: 'no-cache' });
    if (!response.ok) throw new Error(TEXT.profileError);
    return response.text();
  }));
  return sections.join('\n\n');
}
