import { defineCollection, z, type SchemaContext } from 'astro:content';
import { glob } from 'astro/loaders';

export const WorkCategorySchema = z.enum(['ai', 'mobile', 'systems', 'web']);

const WorkEntrySchema = ({ image }: SchemaContext) =>
  z
    .object({
      title: z.string().min(1),
      subtitle: z.string().min(1),
      slug: z.string().min(1),
      order: z.number().int().positive(),
      category: WorkCategorySchema,
      preview: z
        .object({
          image: image(),
          alt: z.string().trim().min(1),
        })
        .optional(),
      tags: z.array(z.string().min(1)).min(1),
      repoUrl: z.string().min(1).optional(),
      status: z.enum(['shipped', 'sanitized-nda', 'in-progress']),
      pageUrl: z.string().startsWith('/').optional(),
      installUrl: z.string().url().optional(),
      description: z.string().min(1).optional(),
      features: z.array(z.string().min(1)).optional(),
      privacyNotice: z.string().min(1).optional(),
      callout: z.string().min(1).optional(),
      privacyUrl: z.string().startsWith('/').optional(),
    })
    .refine(
      (entry) =>
        entry.status !== 'sanitized-nda' || entry.repoUrl === undefined,
      {
        message: 'Sanitized NDA entries must not include a repository URL',
      }
    );

const work = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/work' }),
  schema: WorkEntrySchema,
});

export const collections = { work };
