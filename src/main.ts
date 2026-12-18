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
import { renderHero } from './sections/hero';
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
  app.append(hero, renderAbout(content), skills);
  attachSkillColumns(skills);
  attachTooltips(skills);
  attachNavState(nav, hero);
  const reduced = prefersReducedMotion();
  const canvas = hero.querySelector<HTMLCanvasElement>('#space');
  if (canvas) mountSpace(canvas, nav, reduced);
  const typed = hero.querySelector<HTMLElement>('#typed');
  if (typed) startTyping(typed, content.profile.builds, reduced);
}

mount();
