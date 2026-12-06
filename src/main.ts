import './styles/tokens.css';
import './styles/global.css';
import './styles/glass.css';
import './styles/sections.css';
import { getContent } from './content/load';
import { renderCaseStudy } from './sections/case-study';
import { renderContact } from './sections/contact';
import { renderEarlier } from './sections/earlier';
import { renderExperience } from './sections/experience';
import { renderNav } from './sections/nav';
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
      renderContact(content),
    ].filter((n): n is HTMLElement => n !== null),
  );
  attachGlass(document);
}

mount();
