import '@fontsource/plus-jakarta-sans/latin-500.css';
import '@fontsource/plus-jakarta-sans/latin-700.css';
import '@fontsource/plus-jakarta-sans/latin-800.css';
import '@fontsource/jetbrains-mono/latin-400.css';
import '@fontsource/jetbrains-mono/latin-600.css';
import './styles/tokens.css';
import './styles/base.css';
import './styles/sections.css';
import { getContent } from './content/load';
import { mountSpace } from './hero/space';
import { renderAbout } from './sections/about';
import { renderCertifications } from './sections/certifications';
import { renderContact, renderFooter } from './sections/contact';
import { attachFilters } from './sections/filter';
import { renderHero } from './sections/hero';
import { renderJourney } from './sections/journey';
import { renderProjects } from './sections/projects';
import { attachSkillColumns, renderSkills } from './sections/skills';
import { attachTooltips } from './sections/tooltip';
import { attachNavState, renderNav } from './sections/nav';
import { startTyping } from './sections/typing';
import { prefersReducedMotion } from './ui/motion';

function mount(): void {
  const app = document.getElementById('app');
  if (!app) throw new Error('#app is missing from index.html');
  const content = getContent();
  const hero = renderHero(content);
  const nav = renderNav(content);
  document.body.prepend(nav);
  const skills = renderSkills(content);
  const projects = renderProjects(content);
  app.append(hero, renderAbout(content), skills, projects, renderJourney(content), renderCertifications(content), renderContact(content));
  app.after(renderFooter(content));
  attachSkillColumns(skills);
  attachTooltips(skills);
  try {
    attachFilters(projects, content.projects);
  } catch (error: unknown) {
    // Tiles were rendered visible; without filters every project still shows.
    console.warn('Project filters are unavailable', error);
  }
  attachNavState(nav, hero);
  const reduced = prefersReducedMotion();
  const canvas = hero.querySelector<HTMLCanvasElement>('#space');
  if (canvas) mountSpace(canvas, nav, reduced);
  const typed = hero.querySelector<HTMLElement>('#typed');
  if (typed) startTyping(typed, content.profile.builds, reduced);
}

mount();
