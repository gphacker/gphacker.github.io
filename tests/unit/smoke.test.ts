import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

describe('design tokens', () => {
  it('defines the light palette tokens', () => {
    const css = readFileSync('src/styles/tokens.css', 'utf8');
    for (const token of ['--paper: #f6f7fb', '--ink: #0e1630', '--indigo: #4f46e5', '--teal: #0891b2', '--band: #0f1b3d', '--max: 1120px']) {
      expect(css).toContain(token);
    }
  });
});
