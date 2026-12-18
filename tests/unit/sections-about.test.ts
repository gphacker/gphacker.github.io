// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { getContent } from '../../src/content/load';
import { renderAbout } from '../../src/sections/about';

describe('renderAbout', () => {
  const about = renderAbout(getContent());

  it('shows the photo with its caption, three facts and four jump links', () => {
    expect(about.id).toBe('about');
    const img = about.querySelector('figure img')!;
    expect(img.getAttribute('src')).toBe('/images/about.webp');
    expect(img.getAttribute('loading')).toBe('lazy');
    expect([img.getAttribute('width'), img.getAttribute('height')]).toEqual(['560', '802']);
    expect(about.querySelector('figcaption')?.textContent).toBe('Charminar, Hyderabad: home base');
    expect(about.querySelectorAll('.fact')).toHaveLength(3);
    const jumps = [...about.querySelectorAll('.jump a')].map((a) => a.getAttribute('href'));
    expect(jumps).toEqual(['#skills', '#projects', '#journey', '/resumes/backend-genai.pdf']);
  });

  it('is labelled by its heading and has no availability line', () => {
    expect(about.querySelector(`#${about.getAttribute('aria-labelledby')}`)?.textContent).toBe(
      'I build backends that stay correct, and Gen AI that cites its sources.',
    );
    expect(about.textContent).not.toContain('Available from');
  });
});
