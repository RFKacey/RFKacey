import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    author: z.string().default('R.F. Kacey'),
    image: z.string().optional(),
    imageAlt: z.string().optional(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
    faqs: z
      .array(
        z.object({
          question: z.string(),
          answer: z.string(),
        })
      )
      .optional(),
  }),
});

const books = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/books' }),
  schema: z.object({
    title: z.string(),
    cover: z.string(),
    // Optional alternate image (e.g. a 3D mockup) shown only in the home page featured banner.
    heroCover: z.string().optional(),
    publishDate: z.coerce.date(),
    description: z.string(),
    series: z.string().optional(),
    seriesOrder: z.number().optional(),
    isbn: z.string().optional(),
    buyLinks: z
      .array(
        z.object({
          store: z.string(),
          url: z.string().url(),
        })
      )
      .default([]),
    isNew: z.boolean().default(false),
    order: z.number().default(0),
  }),
});

export const collections = { blog, books };
