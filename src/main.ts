import '@fontsource/space-grotesk/latin-400.css';
import '@fontsource/space-grotesk/latin-500.css';
import '@fontsource/space-grotesk/latin-700.css';
import '@fontsource/instrument-serif/latin-400-italic.css';
import '@fontsource/jetbrains-mono/latin-400.css';
import '@fontsource/jetbrains-mono/latin-600.css';
import './styles/tokens.css';
import './styles/global.css';
import './styles/glass.css';
import './styles/sections.css';
import { getContent } from './content/load';
import { mountHero } from './hero/hero';
import { renderAgentic } from './sections/agentic';
import { renderBlueprint } from './sections/blueprint';
import { renderCaseStudy } from './sections/case-study';
import { renderContact } from './sections/contact';
import { renderEarlier } from './sections/earlier';
import { renderEducation } from './sections/education';
import { renderExperience } from './sections/experience';
import { renderNav } from './sections/nav';
import { renderSkillsList } from './sections/skills-list';
import { el } from './ui/dom';
import { attachGlass } from './ui/glass';

function mount(): void {
  const app = document.getElementById('app');
  if (!app) throw new Error('#app is missing from index.html');
  const content = getContent();
  document.body.prepend(renderNav(content));
  const hero = el('header', { class: 'hero', attrs: { id: 'top', 'aria-labelledby': 'hero-heading' } });
  const featured = content.projects.find((p) => p.kind === 'featured');
  app.append(
    ...[
      hero,
      featured ? renderCaseStudy(featured, featured.blueprint ? renderBlueprint(featured.blueprint) : null) : null,
      renderAgentic(content.agentReplay),
      renderExperience(content.experience),
      renderEarlier(content.projects),
      renderSkillsList(content.areas, content.skills),
      renderEducation(content.education),
      renderContact(content),
      el('footer', { text: `© ${new Date().getFullYear()} ${content.profile.fullName} · built with Vite, TypeScript & Three.js · content in JSON` }),
    ].filter((n): n is HTMLElement => n !== null),
  );
  attachGlass(document);
  void mountHero(hero, content);
}

mount();
