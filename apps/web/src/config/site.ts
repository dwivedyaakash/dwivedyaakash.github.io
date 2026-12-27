export interface SiteConfig {
  name: string;
  role: string;
  tagline: string;
  availabilityStatus: string;
  links: {
    resume: string;
    github: string;
    linkedin: string;
    twitter: string;
    leetcode: string;
    email: string;
  };
  canonicalUrl: string;
}

export const siteConfig: SiteConfig = {
  name: 'Aakash Dwivedy',
  role: 'Mobile & Full-Stack AI Engineer',
  tagline: 'Android roots, full-stack habits, applied AI on top.',
  availabilityStatus: 'open to roles',
  links: {
    resume:
      'https://drive.google.com/drive/folders/1VhYI8fik-5XF0lFfKG-ErBvXhXZizxkQ?usp=drive_link',
    github: 'https://github.com/dwivedyaakash',
    linkedin: 'https://www.linkedin.com/in/dwivedyaakash',
    twitter: 'https://twitter.com/dwivedyaakash',
    leetcode: 'https://leetcode.com/dwivedyaakash',
    email: 'mailto:aakashdwd07@gmail.com',
  },
  canonicalUrl: 'https://dwivedyaakash.github.io/',
};
