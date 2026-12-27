export interface TomlEntry {
  key: string;
  values: string[];
  comment?: string;
}

export interface TomlSection {
  name: 'languages' | 'clients' | 'backend' | 'ai';
  entries: TomlEntry[];
}

export const stackTomlSections: TomlSection[] = [
  {
    name: 'languages',
    entries: [
      { key: 'primary  ', values: ['Kotlin', 'TypeScript/JavaScript'] },
      { key: 'also_ship', values: ['Python', 'Java'] },
    ],
  },
  {
    name: 'clients',
    entries: [
      { key: 'mobile', values: ['Android', 'iOS', 'React Native', 'Expo'] },
      {
        key: 'web   ',
        values: ['React', 'Astro', 'Tailwind CSS'],
      },
    ],
  },
  {
    name: 'backend',
    entries: [{ key: 'core', values: ['Spring Boot', 'Node.js', 'Express', 'MongoDB'] }],
  },
  {
    name: 'ai',
    entries: [{ key: 'ship', values: ['RAG', 'Tool Calling', 'MCP'] }],
  },
];
