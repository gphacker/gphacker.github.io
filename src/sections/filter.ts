import type { FilterId, Project } from '../content/schema';

export function matches(project: Project, filter: FilterId): boolean {
  if (filter === 'featured') return project.featured;
  if (filter === 'all') return true;
  return project.categories.includes(filter);
}

/** Shows the tiles that match, hides the rest (out of the tab order and the accessibility tree). */
export function applyFilter(root: HTMLElement, projects: readonly Project[], filter: FilterId): void {
  for (const button of root.querySelectorAll<HTMLButtonElement>('.filters button')) {
    button.setAttribute('aria-pressed', String(button.dataset.filter === filter));
  }
  for (const project of projects) {
    const tile = root.querySelector<HTMLElement>(`article.tile[data-id="${project.id}"]`);
    if (tile) tile.hidden = !matches(project, filter);
  }
}

/** Wires the pills. Tiles were rendered visible, so if this never runs every project still shows. */
export function attachFilters(root: HTMLElement, projects: readonly Project[], initial: FilterId = 'featured'): void {
  root.querySelector('.filters')?.addEventListener('click', (e) => {
    const button = (e.target as Element | null)?.closest<HTMLButtonElement>('button[data-filter]');
    if (button) applyFilter(root, projects, button.dataset.filter as FilterId);
  });
  applyFilter(root, projects, initial);
}
