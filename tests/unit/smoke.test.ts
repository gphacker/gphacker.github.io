import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

describe('design tokens', () => {
  it('defines the agentic area colour from the approved mockup', () => {
    const css = readFileSync('src/styles/tokens.css', 'utf8');
    expect(css).toContain('--c-ai: #c79bff');
  });
});
