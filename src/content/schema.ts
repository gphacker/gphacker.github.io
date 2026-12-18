import { z } from 'zod';

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'must be a hex colour like #4f46e5');
const httpsUrl = z.string().regex(/^https:\/\/\S+$/, 'must be a full https:// URL');
const text = z.string().trim().min(1, 'must not be empty');
const imageFile = z.string().regex(/^images\/[a-z0-9-]+\.webp$/, 'must look like images/portrait.webp');
const slug = z.string().regex(/^[a-z0-9-]+$/, 'must be lowercase letters, digits or hyphens');

export const PROJECT_CATEGORIES = ['genai', 'backend', 'ml'] as const;
export const FILTER_IDS = ['featured', 'all', ...PROJECT_CATEGORIES] as const;

export const ResumeSchema = z.object({
  label: text,
  file: z.string().regex(/^resumes\/[a-z0-9-]+\.pdf$/, 'must look like resumes/java-backend.pdf'),
  blurb: text,
  /** The owner chose to publish their phone number in this PDF; skips the phone check for it only. */
  showsPhone: z.boolean().optional(),
});

const Fact = z.object({ value: text, label: text });

export const ProfileSchema = z.object({
  fullName: text,
  surname: text,
  title: text,
  builds: z.array(text).min(1),
  email: z.string().email('must be an email address'),
  links: z.object({ github: httpsUrl, linkedin: httpsUrl }),
  resumes: z.array(ResumeSchema),
  portrait: z.object({ file: imageFile, alt: text }),
  about: z.object({
    heading: text,
    paragraphs: z.array(text).min(1),
    facts: z.array(Fact),
    photo: z.object({ file: imageFile, alt: text, caption: text }),
  }),
});

export const SkillGroupSchema = z.object({ id: slug, label: text, blurb: text });
export const SkillSchema = z.object({ name: text, group: text, logo: slug, proof: text });

const VisualSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('citation-preview'), doc: text, question: text, answer: text, cite: text, source: text }),
  z.object({ kind: z.literal('seat-grid') }),
  z.object({ kind: z.literal('regression-plot') }),
  z.object({ kind: z.literal('label-chips'), labels: z.array(text).min(1) }),
]);

export const ProjectSchema = z.object({
  id: slug,
  title: text,
  summary: text,
  categories: z.array(z.enum(PROJECT_CATEGORIES)).min(1),
  featured: z.boolean(),
  tags: z.array(text),
  meta: text.optional(),
  stack: z.array(text).optional(),
  stats: z.array(Fact).optional(),
  note: text.optional(),
  visual: VisualSchema,
  links: z.array(z.object({ label: text, url: httpsUrl })),
});

export const JourneyEntrySchema = z.object({
  badge: z.string().regex(/^[A-Z]{1,3}$/, 'must be 1 to 3 capital letters'),
  period: text,
  title: text,
  org: text,
  place: text.optional(),
  detail: text,
});

export const CertificationSchema = z.object({
  name: text,
  issuer: text,
  badge: z.object({ label: text, color: hexColor }),
  verifyUrl: httpsUrl.optional(),
});

const Head = z.object({ eyebrow: text, heading: text });

export const SectionsSchema = z.object({
  nav: z.object({ brand: text }),
  hero: z.object({ hello: text, hint: text }),
  about: z.object({ eyebrow: text }),
  skills: Head.extend({ lead: text }),
  projects: Head.extend({ lead: text, filters: z.array(z.object({ id: z.enum(FILTER_IDS), label: text })).min(1) }),
  journey: Head,
  certifications: Head,
  contact: Head.extend({ lead: text }),
});

/** One schema per content file. */
export const FILE_SCHEMAS = {
  'profile.json': ProfileSchema,
  'skills.json': z.object({ groups: z.array(SkillGroupSchema).min(1), skills: z.array(SkillSchema) }),
  'projects.json': z.object({ projects: z.array(ProjectSchema) }),
  'journey.json': z.object({ entries: z.array(JourneyEntrySchema) }),
  'certifications.json': z.object({ certifications: z.array(CertificationSchema) }),
  'sections.json': SectionsSchema,
} as const;

export type ProjectCategory = (typeof PROJECT_CATEGORIES)[number];
export type FilterId = (typeof FILTER_IDS)[number];
export type Resume = z.infer<typeof ResumeSchema>;
export type Profile = z.infer<typeof ProfileSchema>;
export type SkillGroup = z.infer<typeof SkillGroupSchema>;
export type Skill = z.infer<typeof SkillSchema>;
export type Project = z.infer<typeof ProjectSchema>;
export type Visual = Project['visual'];
export type JourneyEntry = z.infer<typeof JourneyEntrySchema>;
export type Certification = z.infer<typeof CertificationSchema>;
export type Sections = z.infer<typeof SectionsSchema>;

export interface SiteContent {
  readonly profile: Profile;
  readonly groups: readonly SkillGroup[];
  readonly skills: readonly Skill[];
  readonly projects: readonly Project[];
  readonly journey: readonly JourneyEntry[];
  readonly certifications: readonly Certification[];
  readonly sections: Sections;
}
