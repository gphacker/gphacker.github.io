import '@fontsource/plus-jakarta-sans/latin-500.css';
import '@fontsource/plus-jakarta-sans/latin-700.css';
import '@fontsource/plus-jakarta-sans/latin-800.css';
import '@fontsource/jetbrains-mono/latin-400.css';
import '@fontsource/jetbrains-mono/latin-600.css';
import './styles/tokens.css';
import './styles/base.css';
import './styles/sections.css';
import { getContent } from './content/load';
import { attachNavState, renderNav } from './sections/nav';
import { el } from './ui/dom';

function mount(): void {
  const app = document.getElementById('app');
  if (!app) throw new Error('#app is missing from index.html');
  const content = getContent();
  const hero = el('header', { attrs: { id: 'top' } }, [el('h1', { text: content.profile.fullName })]);
  const nav = renderNav(content);
  document.body.prepend(nav);
  app.append(hero);
  attachNavState(nav, hero);
}

mount();
