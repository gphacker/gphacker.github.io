import type { Resume } from '../content/schema';
import { el } from '../ui/dom';

let menuCount = 0;

function resumeHref(resume: Resume): string {
  return `/${resume.file}`;
}

function renderMenu(resumes: readonly Resume[], placement: 'down' | 'up'): HTMLElement {
  const id = `resume-menu-${++menuCount}`;
  const button = el('button', {
    class: placement === 'down' ? 'btn primary' : 'btn ghost',
    text: 'Résumé ▾',
    attrs: { type: 'button', 'aria-haspopup': 'menu', 'aria-expanded': 'false', 'aria-controls': id },
  });
  const items = resumes.map((r) =>
    el('a', { attrs: { href: resumeHref(r), download: '', role: 'menuitem' } }, [el('b', { text: r.label }), el('span', { text: r.blurb })]),
  );
  const menu = el('div', { class: 'resume-menu glass', attrs: { id, role: 'menu' } }, items);
  const wrapper = el('div', { class: placement === 'up' ? 'resume bottom' : 'resume' }, [button, menu]);

  const setOpen = (open: boolean): void => {
    wrapper.classList.toggle('open', open);
    button.setAttribute('aria-expanded', String(open));
  };
  button.addEventListener('click', (event) => {
    event.stopPropagation();
    const open = button.getAttribute('aria-expanded') !== 'true';
    setOpen(open);
    if (open) items[0]?.focus();
  });
  document.addEventListener('click', (event) => {
    if (!wrapper.contains(event.target as Node)) setOpen(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || button.getAttribute('aria-expanded') !== 'true') return;
    setOpen(false);
    button.focus();
  });
  return wrapper;
}

/**
 * 0 résumés: nothing. 1: a direct download button. 2+: a button that opens a menu.
 * `placement` says which way the menu opens.
 */
export function renderResumeMenu(resumes: readonly Resume[], placement: 'down' | 'up'): HTMLElement | null {
  const [only] = resumes;
  if (!only) return null;
  if (resumes.length === 1) {
    return el('a', {
      class: placement === 'down' ? 'btn primary' : 'btn ghost',
      text: 'Résumé ↓',
      attrs: { href: resumeHref(only), download: '', title: only.label },
    });
  }
  return renderMenu(resumes, placement);
}
