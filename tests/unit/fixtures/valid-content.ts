import type { ContentFile } from '../../../src/content/validate';

/** Minimal valid raw content, one object per content file. Fresh copy per call. */
export function validFixture(): Record<ContentFile, any> {
  return {
    'profile.json': {
      fullName: 'Venkata Naveen Kumar Gollapalli',
      surname: 'Gollapalli',
      title: 'Backend & Gen AI Engineer',
      builds: ['RAG systems that cite their sources.'],
      email: 'someone@example.com',
      links: { github: 'https://github.com/gphacker', linkedin: 'https://linkedin.com/in/naveengp' },
      resumes: [],
      portrait: { file: 'images/portrait.webp', alt: 'Portrait' },
      about: {
        heading: 'About heading',
        paragraphs: ['One paragraph.'],
        facts: [{ value: '2.5 yrs', label: 'production backend' }],
        photo: { file: 'images/about.webp', alt: 'Charminar', caption: 'Charminar, Hyderabad: home base' },
      },
    },
    'skills.json': {
      groups: [{ id: 'genai', label: 'Gen AI & LLMs', blurb: 'Retrieval' }],
      skills: [{ name: 'RAG', group: 'genai', logo: 'rag', proof: 'local-doc-rag' }],
    },
    'projects.json': {
      projects: [
        {
          id: 'local-doc-rag', title: 'local-doc-rag', summary: 's', categories: ['genai'], featured: true, tags: ['Gen AI'],
          visual: { kind: 'seat-grid' },
          links: [{ label: 'Code on GitHub ↗', url: 'https://github.com/gphacker/local-doc-rag' }],
        },
      ],
    },
    'journey.json': {
      entries: [{ badge: 'QT', period: 'Jul 2024 – Dec 2026', title: 'Junior Software Engineer', org: 'Co · Hyderabad', detail: 'Payments' }],
    },
    'certifications.json': {
      certifications: [{ name: 'Cert', issuer: 'Issuer', badge: { label: 'NP', color: '#0891b2' } }],
    },
    'sections.json': {
      nav: { brand: 'Naveen.Gollapalli' },
      hero: { hello: "Hi, I'm", hint: 'move your cursor' },
      about: { eyebrow: 'About me' },
      skills: { eyebrow: 'Skills', heading: 'What I build with', lead: 'Hover' },
      projects: { eyebrow: 'Projects', heading: 'Things I built', lead: 'Each one', filters: [{ id: 'featured', label: 'Featured' }] },
      journey: { eyebrow: 'Journey', heading: 'Experience & education' },
      certifications: { eyebrow: 'Certifications', heading: 'Learning on the record' },
      contact: { eyebrow: 'Contact', heading: "Let's build", lead: 'Email me' },
    },
  };
}
