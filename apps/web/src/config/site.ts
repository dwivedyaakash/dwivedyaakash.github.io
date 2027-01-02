export interface SiteConfig {
  name: string;
  role: string;
  tagline: string;
  links: {
    resume: string;
    github: string;
    linkedin: string;
    twitter: string;
    leetcode: string;
    email: string;
  };
  socialCounts: {
    linkedin: string;
    twitter: string;
  };
  activityUsernames: { github: string; leetcode: string };
  canonicalUrl: string;
}

export const siteConfig: SiteConfig = {
  name: 'Aakash Dwivedy',
  role: 'Mobile & Full-Stack AI Engineer',
  tagline: 'Android roots, full-stack habits, applied AI on top.',
  links: {
    resume:
      'https://drive.google.com/drive/folders/1VhYI8fik-5XF0lFfKG-ErBvXhXZizxkQ?usp=drive_link',
    github: 'https://github.com/dwivedyaakash',
    linkedin: 'https://www.linkedin.com/in/dwivedyaakash',
    twitter: 'https://twitter.com/dwivedyaakash',
    leetcode: 'https://leetcode.com/u/dwivedyaakash/',
    email: 'mailto:aakashdwd07@gmail.com',
  },
  socialCounts: {
    linkedin: '8.5K',
    twitter: '7',
  },
  activityUsernames: { github: 'dwivedyaakash', leetcode: 'dwivedyaakash' },
  canonicalUrl: 'https://dwivedyaakash.github.io/',
};
