import { defineCollection, reference, z } from 'astro:content';
import { glob, file } from 'astro/loaders';
import { loadCanon } from '../scripts/lib/canon.mjs';
import { SLUG_RE } from '../scripts/lib/slug.mjs';

const canon = loadCanon(process.cwd());
export const BACKGROUNDS = Object.keys(canon.backgrounds) as [string, ...string[]];
export const ACCENTS = Object.keys(canon.accents) as [string, ...string[]];
export const TEMPLATES = [
  'cover', 'statement', 'numbered-split', 'pillar',
  'metrics', 'product', 'team', 'logo-wall', 'closing',
] as const;

const visual = z.object({
  type: z.enum(['image', 'mockup', 'none']),
  src: z.string().optional(),
  alt: z.string().optional(),
  component: z.string().optional(),
  framing: z.enum(['contained', 'bleed']).default('contained'),
});

const slides = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/slides' }),
  schema: z.object({
    title: z.string(),
    template: z.enum(TEMPLATES, {
      errorMap: () => ({ message: `Unknown template. Valid: ${TEMPLATES.join(', ')}` }),
    }),
    background: z.enum(BACKGROUNDS, {
      errorMap: () => ({ message: `Unknown background. Declare it in canon/brand.yaml. Valid: ${BACKGROUNDS.join(', ')}` }),
    }),
    accent: z.enum(ACCENTS, {
      errorMap: () => ({ message: `Unknown accent. Declare it in canon/brand.yaml. Valid: ${ACCENTS.join(', ')}` }),
    }).default(ACCENTS[0]),
    eyebrow: z.string().optional(),
    closing: z.string().optional(),
    footer: z.string().default(''),
    visual: visual.optional(),
    notes: z.string().optional(),
    customerVoice: z.boolean().default(false),
  }),
});

const decks = defineCollection({
  loader: glob({ pattern: '**/*.yaml', base: './src/content/decks' }),
  schema: z.object({
    name: z.string(),
    audience: z.string(),
    slug: z.string().regex(SLUG_RE, {
      message: 'A deck slug must be lowercase words plus a 12-character random suffix, '
        + 'e.g. "contadores-7f3a9c2b1d4e". Run `npm run deck:slug <name>` to generate one, '
        + 'or `npm run deck:slug --rotate <file>` to revoke a leaked link.',
    }),
    status: z.enum(['published', 'draft']),
    slides: z.array(reference('slides')),
  }).refine((d) => d.status !== 'published' || d.slides.length > 0,
    { message: 'A published deck needs at least one slide.', path: ['slides'] }),
});

const facts = defineCollection({
  loader: file('./canon/facts.yaml'),
  schema: z.object({
    id: z.string(),
    value: z.string(),
    label: z.string(),
    source: z.string(),
    reviewedOn: z.coerce.date(),
    validForDays: z.number().int().positive(),
    usage: z.array(z.enum(['sales', 'marketing', 'internal'])).min(1),
  }),
});

const team = defineCollection({
  loader: file('./canon/team.yaml'),
  schema: z.object({
    id: z.string(), name: z.string(), role: z.string(), photo: z.string(),
    consent: z.boolean().optional().refine((v) => v === true, { message: 'consent: true is required. Ask the person before putting their photo in a public deck.' }),
  }),
});

const logos = defineCollection({
  loader: file('./canon/logos.yaml'),
  schema: z.object({
    id: z.string(), group: z.enum(['customers', 'investors']), src: z.string(), alt: z.string(),
    permission: z.boolean().optional().refine((v) => v === true, { message: 'permission: true is required. Confirm you may show this logo before adding it.' }),
  }),
});

export const collections = { slides, decks, facts, team, logos };
