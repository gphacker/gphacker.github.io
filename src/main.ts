import './styles/tokens.css';
import './styles/global.css';
import './styles/glass.css';
import './styles/sections.css';
import { getContent } from './content/load';
import { renderCaseStudy } from './sections/case-study';
import { renderContact } from './sections/contact';
import { renderEarlier } from './sections/earlier';
import { renderEducation } from './sections/education';
import { renderExperience } from './sections/experience';
import { renderNav } from './sections/nav';
import { renderSkillsList } from './sections/skills-list';
import { attachGlass } from './ui/glass';

function mount(): void {
  const app = document.getElementById('app');
  if (!app) throw new Error('#app is missing from index.html');
  const content = getContent();
  document.body.prepend(renderNav(content));
  const featured = content.projects.find((p) => p.kind === 'featured');
  app.append(
    ...[
      featured ? renderCaseStudy(featured, null) : null,
      renderExperience(content.experience),
      renderEarlier(content.projects),
      renderSkillsList(content.areas, content.skills),
      renderEducation(content.education),
      renderContact(content),
    ].filter((n): n is HTMLElement => n !== null),
  );
  attachGlass(document);
}

mount();
