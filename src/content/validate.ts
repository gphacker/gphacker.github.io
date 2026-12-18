import type { ZodIssue } from 'zod';
import { findPhone } from './phone';
import { FILE_SCHEMAS, type SiteContent } from './schema';

export const CONTENT_FILES = [
  'profile.json',
  'skills.json',
  'projects.json',
  'journey.json',
  'certifications.json',
  'sections.json',
] as const;

export type ContentFile = (typeof CONTENT_FILES)[number];

export interface ValidationResult {
  readonly content: SiteContent | null;
  readonly errors: readonly string[];
  readonly warnings: readonly string[];
}

/** Joins a zod path like ['skills', 13, 'area'] into `skills[13].area`. */
export function formatPath(path: ReadonlyArray<string | number>): string {
  return path.reduce<string>((acc, part) => {
    if (typeof part === 'number') return `${acc}[${part}]`;
    return acc ? `${acc}.${part}` : part;
  }, '');
}

function formatIssue(file: ContentFile, issue: ZodIssue): string {
  const path = formatPath(issue.path);
  return `${file} → ${path || '(root)'}: ${issue.message}`;
}

type ParsedFiles = { [F in ContentFile]: ReturnType<(typeof FILE_SCHEMAS)[F]['parse']> };

function parseFiles(raw: Record<ContentFile, unknown>): { parsed: Partial<ParsedFiles>; errors: string[] } {
  const errors: string[] = [];
  const parsed: Partial<Record<ContentFile, unknown>> = {};
  for (const file of CONTENT_FILES) {
    const result = FILE_SCHEMAS[file].safeParse(raw[file]);
    if (result.success) {
      parsed[file] = result.data;
    } else {
      errors.push(...result.error.issues.map((issue) => formatIssue(file, issue)));
    }
  }
  return { parsed: parsed as Partial<ParsedFiles>, errors };
}

/** Group ids are unique and every skill names a defined group. */
function checkSkills(skills: ParsedFiles['skills.json']): string[] {
  const errors: string[] = [];
  const groupIds = new Set<string>();
  skills.groups.forEach((group, i) => {
    if (groupIds.has(group.id)) errors.push(`skills.json → groups[${i}].id: "${group.id}" is used twice`);
    groupIds.add(group.id);
  });
  skills.skills.forEach((skill, i) => {
    if (!groupIds.has(skill.group)) errors.push(`skills.json → skills[${i}].group: "${skill.group}" is not a defined group`);
  });
  return errors;
}

function collectStrings(value: unknown, path: ReadonlyArray<string | number>): Array<[string, string]> {
  if (typeof value === 'string') return [[formatPath(path), value]];
  if (Array.isArray(value)) return value.flatMap((v, i) => collectStrings(v, [...path, i]));
  if (value && typeof value === 'object') {
    return Object.entries(value).flatMap(([k, v]) => collectStrings(v, [...path, k]));
  }
  return [];
}

/** The site is public: no field in any content file may carry a phone number. */
function checkPhones(raw: Record<ContentFile, unknown>): string[] {
  return CONTENT_FILES.flatMap((file) =>
    collectStrings(raw[file], [])
      .filter(([, text]) => findPhone(text) !== null)
      .map(([path]) => `${file} → ${path}: looks like a phone number (phone numbers must not be published)`),
  );
}

/** Validates all content files, then cross-file rules. Never throws. */
export function validateContent(raw: Record<ContentFile, unknown>): ValidationResult {
  const { parsed, errors } = parseFiles(raw);
  const skillErrors = parsed['skills.json'] ? checkSkills(parsed['skills.json']) : [];
  const allErrors = [...errors, ...skillErrors, ...checkPhones(raw)];
  if (allErrors.length > 0) return { content: null, errors: allErrors, warnings: [] };

  const p = parsed as ParsedFiles;
  const content: SiteContent = {
    profile: p['profile.json'],
    groups: p['skills.json'].groups,
    skills: p['skills.json'].skills,
    projects: p['projects.json'].projects,
    journey: p['journey.json'].entries,
    certifications: p['certifications.json'].certifications,
    sections: p['sections.json'],
  };
  return { content, errors: [], warnings: [] };
}
