import './styles/tokens.css';
import './styles/global.css';
import './styles/glass.css';
import './styles/sections.css';
import { getContent } from './content/load';
import { renderContact } from './sections/contact';
import { renderNav } from './sections/nav';
import { attachGlass } from './ui/glass';

function mount(): void {
  const app = document.getElementById('app');
  if (!app) throw new Error('#app is missing from index.html');
  const content = getContent();
  document.body.prepend(renderNav(content));
  app.append(renderContact(content));
  attachGlass(document);
}

mount();
