export interface ExperienceBullet {
  system: string;
  summary: string;
}

export interface ExperienceEntry {
  company: string;
  role: string;
  location: string;
  period: string;
  bullets: ExperienceBullet[];
}

export const experienceEntries: ExperienceEntry[] = [
  {
    // Keep company name aligned with Header.astro / siteConfig.bioLines ('NxtGenAI').
    company: 'NxtGenAI',
    role: 'Senior Android Developer',
    location: 'Bangalore, India',
    period: 'Aug 2023 – Apr 2026',
    bullets: [
      {
        system: 'M',
        summary: 'Open-source sovereign agentic AI, prompt & voice workflows.',
      },
      {
        system: 'SpeedCloud',
        summary: 'Cloud management in Compose with 4-level RBAC.',
      },
      {
        system: 'MChat',
        summary: 'Enterprise Mattermost client, custom builds & iOS/Android rollout.',
      },
      {
        system: 'CUP App',
        summary: 'Backup & security (Palo Alto, Veeam) with offline RoomDB.',
      },
      {
        system: 'MYn',
        summary: 'PIN auth, mail, ride hailing & Firebase Analytics.',
      },
    ],
  },
];
