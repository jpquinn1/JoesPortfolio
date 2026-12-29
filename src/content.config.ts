import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { sprites, type SpriteName } from './lib/sprites';

const spriteNames = Object.keys(sprites) as [SpriteName, ...SpriteName[]];

// One MDX file per project in `src/content/projects/`.
const projects = defineCollection({
	loader: glob({ base: './src/content/projects', pattern: '**/*.mdx' }),
	schema: ({ image }) =>
		z.object({
			title: z.string(),
			// One or two plain sentences. Used in lists and as the page's opening line.
			description: z.string(),
			category: z.enum(['professional', 'personal']).default('professional'),
			// The pixel character that stands next to the title.
			sprite: z.enum(spriteNames),
			// The facts table at the top of the page.
			role: z.string(),
			when: z.string(),
			status: z.string(),
			built: z.string(),
			// A few words for the status column in project lists.
			state: z.string(),
			// Picture used on the home page and when the link is shared.
			image: image(),
			imageAlt: z.string(),
			// Lower numbers come first.
			order: z.number(),
			updated: z.coerce.date(),
		}),
});

// Writing for the Life page. Add a Markdown file to `src/content/journal/` and
// it appears there; while the folder is empty, nothing is shown.
const journal = defineCollection({
	loader: glob({ base: './src/content/journal', pattern: '**/*.{md,mdx}' }),
	schema: ({ image }) =>
		z.object({
			title: z.string(),
			description: z.string(),
			pubDate: z.coerce.date(),
			updatedDate: z.coerce.date().optional(),
			heroImage: z.optional(image()),
			// What the picture shows, for people who can't see it.
			heroAlt: z.string().optional(),
		}),
});

export const collections = { projects, journal };
