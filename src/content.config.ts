import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const clases = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/clases' }),
  schema: z.object({
    title: z.string(),
    num: z.number().int().min(1).max(15),
    summary: z.string(),
    duration: z.string(),
    status: z.enum(['verificada', 'vm-parcial', 'laboratorio']),
    statusLabel: z.string(),
    bloodVersion: z.string().default('0.0.25'),
    verifiedNote: z.string(),
  }),
});

export const collections = { clases };
