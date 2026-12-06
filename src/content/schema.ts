import { z } from 'zod';

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'must be a hex colour like #5fd4ff');
const httpsUrl = z.string().regex(/^https:\/\/\S+$/, 'must be a full https:// URL');
const text = z.string().trim().min(1, 'must not be empty');

export const AreaSchema = z.object({
  id: z.string().regex(/^[a-z][a-z0-9-]*$/, 'must be lowercase letters, digits or hyphens'),
  label: text,
  color: hexColor,
});

export const SkillSchema = z
  .object({
    name: text,
    area: text,
    level: z.number().int().min(1).max(5),
    bubble: z.boolean(),
    proof: text.optional(),
  })
  .superRefine((skill, ctx) => {
    if (skill.bubble && !skill.proof) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['proof'], message: 'required when bubble is true' });
    }
  });

export const ResumeSchema = z.object({
  label: text,
  file: z.string().regex(/^resumes\/[a-z0-9-]+\.pdf$/, 'must look like resumes/java-backend.pdf'),
  blurb: text,
  /** The owner chose to publish their phone number in this PDF; skips the phone check for it only. */
  showsPhone: z.boolean().optional(),
});

export const ProfileSchema = z.object({
  firstName: text,
  fullName: text,
  surname: text,
  eyebrow: text,
  oneLiner: text,
  availability: text,
  location: text,
  email: z.string().email('must be an email address'),
  links: z.object({ github: httpsUrl, linkedin: httpsUrl }),
  resumes: z.array(ResumeSchema),
  theme: z.object({ lights: z.tuple([hexColor, hexColor, hexColor, hexColor]) }),
});

export const StorySchema = z.object({
  tag: text,
  title: text,
  problem: text,
  decision: text,
  result: text,
});

const LinkSchema = z.object({ label: text, url: httpsUrl });

export const BlueprintSchema = z
  .object({
    data: z.array(text).min(1),
    services: z.array(text).min(1),
    ui: z.array(text).min(1),
    hot: text,
  })
  .superRefine((b, ctx) => {
    if (!b.services.includes(b.hot)) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['hot'], message: `"${b.hot}" is not one of the services` });
    }
  });

export const ProjectSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/, 'must be lowercase letters, digits or hyphens'),
  kind: z.enum(['featured', 'college']),
  title: text,
  tagline: text,
  summary: text,
  stack: z.array(text),
  stats: z.array(z.object({ value: text, label: text })),
  stories: z.array(StorySchema),
  thinking: z.object({ quote: text, decision: text }).optional(),
  blueprint: BlueprintSchema.optional(),
  links: z.array(LinkSchema),
});

export const ExperienceSchema = z.object({
  title: text,
  company: text,
  location: text,
  period: text,
  domain: text,
  highlights: z.array(z.object({ value: text, text })),
});

export const EducationSchema = z.object({
  degrees: z.array(z.object({ degree: text, school: text, years: text, grade: text })),
  certifications: z.array(z.object({ name: text, issuer: text, verifyUrl: httpsUrl.optional() })),
  leadership: z.array(text),
});

export const ReplayLineSchema = z.object({
  kind: z.enum(['prompt', 'plan', 'tool', 'ok', 'review']),
  text: text,
});

export const AgentReplaySchema = z.object({
  label: text,
  caption: text,
  heading: text,
  lead: text,
  lines: z.array(ReplayLineSchema).min(1),
  chips: z.array(z.object({ title: text, text, url: httpsUrl.optional() })),
});

/** One schema per content file; skills.json holds both areas and skills. */
export const FILE_SCHEMAS = {
  'profile.json': ProfileSchema,
  'skills.json': z.object({ areas: z.array(AreaSchema).min(1), skills: z.array(SkillSchema) }),
  'projects.json': z.object({ projects: z.array(ProjectSchema) }),
  'experience.json': z.object({ experience: z.array(ExperienceSchema) }),
  'education.json': EducationSchema,
  'agent-replay.json': AgentReplaySchema,
} as const;

export type Area = z.infer<typeof AreaSchema>;
export type Skill = z.infer<typeof SkillSchema>;
export type Resume = z.infer<typeof ResumeSchema>;
export type Profile = z.infer<typeof ProfileSchema>;
export type Story = z.infer<typeof StorySchema>;
export type Project = z.infer<typeof ProjectSchema>;
export type Experience = z.infer<typeof ExperienceSchema>;
export type Education = z.infer<typeof EducationSchema>;
export type ReplayLine = z.infer<typeof ReplayLineSchema>;
export type AgentReplay = z.infer<typeof AgentReplaySchema>;

export interface SiteContent {
  readonly profile: Profile;
  readonly areas: readonly Area[];
  readonly skills: readonly Skill[];
  readonly projects: readonly Project[];
  readonly experience: readonly Experience[];
  readonly education: Education;
  readonly agentReplay: AgentReplay;
}
