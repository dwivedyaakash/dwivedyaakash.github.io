import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

export const WorkCategorySchema = z.enum(['ai', 'mobile', 'systems', 'web']);

export const WorkAdrSchema = z.object({
  context: z.string().min(1),
  decision: z.string().min(1),
  tradeoff: z.string().min(1),
});

export const WorkEntrySchema = z
  .object({
    title: z.string().min(1),
    subtitle: z.string().min(1),
    slug: z.string().min(1),
    order: z.number().int().positive(),
    category: WorkCategorySchema,
    tags: z.array(z.string().min(1)).min(1),
    repoUrl: z.string().min(1).optional(),
    status: z.enum(['shipped', 'sanitized-nda', 'in-progress']),
    adr: WorkAdrSchema.optional(),
    pageUrl: z.string().startsWith('/').optional(),
    description: z.string().min(1).optional(),
    features: z.array(z.string().min(1)).optional(),
    privacyNotice: z.string().min(1).optional(),
    callout: z.string().min(1).optional(),
    privacyUrl: z.string().startsWith('/').optional(),
    downloadUnavailable: z.boolean().optional(),
  })
  .refine(
    (entry) => entry.status !== 'sanitized-nda' || entry.repoUrl === undefined,
    {
      message: 'Sanitized NDA entries must not include a repository URL',
    }
  );

const work = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/work' }),
  schema: WorkEntrySchema,
});

export const collections = { work };
