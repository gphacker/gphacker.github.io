import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { PDFDocument, StandardFonts } from 'pdf-lib';
import { describe, expect, it } from 'vitest';
import { checkResumes } from '../../src/content/check-resumes';
import { findPhone } from '../../src/content/phone';
import type { Profile } from '../../src/content/schema';
import { validFixture } from './fixtures/valid-content';

async function makePdf(text: string): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const page = doc.addPage();
  page.drawText(text, { x: 50, y: 700, size: 12, font: await doc.embedFont(StandardFonts.Helvetica) });
  return doc.save();
}

function publicDirWith(files: Record<string, Uint8Array>): string {
  const dir = mkdtempSync(join(tmpdir(), 'public-'));
  mkdirSync(join(dir, 'resumes'));
  for (const [name, bytes] of Object.entries(files)) writeFileSync(join(dir, 'resumes', name), bytes);
  return dir;
}

function profileWith(file: string): Profile {
  return { ...validFixture()['profile.json'], resumes: [{ label: 'Backend', file, blurb: 'b' }] };
}

describe('findPhone', () => {
  it.each([
    '+91 98765 43210',
    '+91-9876543210',
    '9876543210',
    'call 98765-43210 now',
    '+919876543210',
    'tel:+919876543210',
    '919876543210',
    '09876543210',
    '98765  43210',
    '98765 - 43210',
    '(987) 654-3210',
    '98765.43210',
    '+91 98765 – 43210',
  ])('catches %s', (text) => {
    expect(findPhone(text)).not.toBeNull();
  });

  it.each(['10K TPS', '7.8M', '2020 – 2024', 'CGPA 8.82', '148/s', 'scale=900000', '9,00,000 applicants'])('ignores %s', (text) => {
    expect(findPhone(text)).toBeNull();
  });
});

describe('checkResumes', () => {
  it('flags a PDF that contains a phone number, masked', async () => {
    const dir = publicDirWith({ 'backend.pdf': await makePdf('Naveen  +91 98765 43210  Hyderabad') });
    const errors = await checkResumes(profileWith('resumes/backend.pdf'), dir);
    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain('public/resumes/backend.pdf: contains a phone number');
    expect(errors[0]).not.toContain('43210');
  });

  it('flags an unspaced +91 number split across PDF text items', async () => {
    const dir = publicDirWith({ 'backend.pdf': await makePdf('Phone: +919876543210') });
    expect((await checkResumes(profileWith('resumes/backend.pdf'), dir))[0]).toContain('contains a phone number');
  });

  it('accepts a clean PDF', async () => {
    const dir = publicDirWith({ 'backend.pdf': await makePdf('Naveen  Hyderabad  10K TPS') });
    expect(await checkResumes(profileWith('resumes/backend.pdf'), dir)).toEqual([]);
  });

  it('accepts a phone number in a résumé explicitly marked showsPhone', async () => {
    const dir = publicDirWith({ 'backend.pdf': await makePdf('Naveen  +91 98765 43210  Hyderabad') });
    const profile = { ...profileWith('resumes/backend.pdf'), resumes: [{ label: 'Backend', file: 'resumes/backend.pdf', blurb: 'b', showsPhone: true }] };
    expect(await checkResumes(profile, dir)).toEqual([]);
  });

  it('reports a missing file', async () => {
    const dir = publicDirWith({});
    expect(await checkResumes(profileWith('resumes/backend.pdf'), dir)).toEqual([
      'profile.json → resumes[0].file: "resumes/backend.pdf" not found in public/',
    ]);
  });
});
