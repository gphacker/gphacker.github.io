import type { ContentFile } from '../../../src/content/validate';

/** Minimal valid raw content, one object per content file. Fresh copy per call. */
export function validFixture(): Record<ContentFile, any> {
  return {
    'profile.json': {
      firstName: 'NAVEEN',
      fullName: 'Venkata Naveen Kumar Gollapalli',
      surname: 'Gollapalli',
      eyebrow: 'Software Engineer · Agentic Developer',
      oneLiner: 'I build event-driven backends.',
      availability: 'Available from 25 Dec 2026',
      location: 'Hyderabad, India',
      email: 'someone@example.com',
      links: { github: 'https://github.com/gphacker', linkedin: 'https://linkedin.com/in/naveengp' },
      resumes: [],
      theme: { lights: ['#6d4dff', '#00a3c8', '#ff5fa2', '#ffb84d'] },
    },
    'skills.json': {
      areas: [{ id: 'backend', label: 'Backend', color: '#5fd4ff' }],
      skills: [{ name: 'Kafka', area: 'backend', level: 5, bubble: true, proof: 'Event pipeline sustaining 10K TPS' }],
    },
    'projects.json': {
      projects: [
        {
          id: 'parikshahub', kind: 'featured', title: 'ParikshaHub', tagline: 't', summary: 's',
          stack: ['Java'], stats: [{ value: '10K', label: 'TPS' }], stories: [],
          links: [{ label: 'Code', url: 'https://github.com/gphacker/parikshahub' }],
        },
      ],
    },
    'experience.json': {
      experience: [
        { title: 'Software Engineer', company: 'Co', location: 'Hyderabad', period: '2024 – now', domain: 'Payments', highlights: [{ value: '10K', text: 'TPS' }] },
      ],
    },
    'education.json': {
      degrees: [{ degree: 'B.Tech', school: 'College', years: '2020 – 2024', grade: 'CGPA 8.82' }],
      certifications: [{ name: 'Cert', issuer: 'Issuer' }],
      leadership: [],
    },
    'agent-replay.json': {
      label: 'Illustrative replay', caption: 'c', heading: 'h', lead: 'l',
      lines: [{ kind: 'prompt', text: 'build it' }],
      chips: [{ title: 'MCP servers', text: 't' }],
    },
  };
}
