# CLAUDE.md

## Project

Author website for R.F. Kacey (www.rfkacey.com). Dark, moody design inspired by HarlanCoben.com.

Genre: [your genre]. Audience: book readers, not developers.

## Stack

- Astro 5+, static output only (no SSR)
- Tailwind CSS v4 via `@tailwindcss/vite` in `vite.plugins` (NOT `@astrojs/tailwind`, NOT in `integrations`)
- React via `@astrojs/react`, for interactive islands only
- Blog post body styling: `@tailwindcss/typography` (`prose` classes), enabled with `@plugin` in `global.css`
- Fonts: self-hosted via `@fontsource-variable/inter` and `@fontsource-variable/playfair-display` (no Google Fonts links)
- Sitemap: `@astrojs/sitemap` in `integrations` generates `sitemap-index.xml` at build time (filters out `/comments-admin/`). `public/robots.txt` links to it
- RSS: `@astrojs/rss` endpoint at `src/pages/rss.xml.ts` generates `/rss.xml` (non-draft blog posts, newest first). `BaseLayout.astro` adds the autodiscovery `<link rel="alternate">`
- Deployment: Cloudflare Pages (static export)
- Build command: `npm run build`
- Output dir: `dist/`
- No server adapter needed. Dynamic features run as Cloudflare Pages Functions (see Comments)

## Comments

- Self-hosted comments stored in Cloudflare D1
- `src/components/blog/Comments.astro` renders the comment list and form on blog posts (loads `GET /api/comments?post=<slug>`, submits `POST /api/comments` as JSON; renders comment text with `textContent`, never `innerHTML`)
- `Comments.astro` uses an inline `<script>`, NOT React. No `client:` directive is needed or allowed
- `/functions` (project root) contains Cloudflare Pages Functions that read and write comments in D1
- `/functions` must NOT be moved to `src/pages/api/`. The site has no SSR adapter, so Astro API routes would not run on Cloudflare Pages
- No reader accounts. Readers comment without signing up or logging in
- Spam protection: honeypot field + submission timing check + rate limit
- Moderation admin page: `/comments-admin/` (`src/pages/comments-admin.astro`): standalone, no BaseLayout, no JSON-LD, `noindex` meta, and disallowed in `public/robots.txt`. It is the only page exempt from the JSON-LD rule
- Endpoints: `functions/api/comments.js` (public GET/POST), `functions/api/admin/login.js` (POST), `functions/api/admin/comments.js` (GET/PUT/DELETE, requires the `admin_session` cookie)
- Schema: `schema.sql` (table `comments`; `ip_hash` stores a salted SHA-256 of the IP for rate limiting, never the raw IP)
- Environment (set as Cloudflare Pages secrets, or in `.dev.vars` locally — never commit them): `ADMIN_TOKEN` (required for admin), `IP_SALT` (recommended), `ALLOWED_ORIGINS` (optional, comma-separated extra CORS origins)
- `email` and `ip_hash` must never be returned by the public GET endpoint

## Commands

- Dev: `npm run dev` (serves at localhost:4321)
- Build: `npm run build`
- Preview: `npm run preview`
- Format: `npx prettier --write .` (config in `.prettierrc`)

## Content Model

- Blog posts: `src/content/blog/*.md` (Markdown with frontmatter)
- Books: `src/content/books/*.md` (Markdown with frontmatter)
- All content uses Astro Content Collections with schemas in `src/content.config.ts`
- Site-wide settings (name, URL, author, social links) and nav items live in `src/config/navigation.ts`
- NEVER hardcode content that belongs in a collection or in `src/config/`

## Component Rules

- Default: `.astro` components (zero JavaScript)
- Interactive widgets only: use React (`.tsx`) with an appropriate `client:` directive
- NEVER add `client:` directives to `.astro` components (they only apply to framework components like React)
- Use `client:visible` for below-fold interactive components (carousels, etc.)
- Use `client:idle` for non-critical interactive components
- NEVER use `client:load` unless the component must work immediately on page load
- Component folders: `src/components/ui/`, `seo/`, `layout/`, `sections/`, `blog/`

## Design Tokens (defined in src/styles/global.css @theme)

- All colors and fonts are defined in `global.css` `@theme`. NEVER hardcode hex values or font names in components; use the token utilities (e.g. `bg-brand-dark`, `font-heading`)
- Background: `brand-dark` (#0a0a1a), `brand-darker` (#050510)
- Accent: `brand-accent` (#c9a84c), hover: `brand-accent-hover` (#d4b85e)
- Light text: `brand-light` (#f5f5f5), muted text: `brand-muted` (#a0a0b0)
- Borders: `brand-border` (rgba(255, 255, 255, 0.1))
- Heading font: Playfair Display (`font-heading`)
- Body font: Inter (`font-body`)

## Layouts

- BaseLayout.astro — wraps every page (imports fonts + global.css, sets meta and og: tags). Props: `title`, `description`, `image` (all optional, default from `siteConfig`). Inject JSON-LD with `slot="head"`
- BlogLayout.astro — for blog posts. Takes the blog frontmatter as props; adds BlogPosting (+ FAQPage) schema, breadcrumbs, date/author meta, `prose` body, tags, FAQ section, and comments. Pass `headings` from `render(post)` to add a sticky desktop table of contents (shown only with 3+ H2/H3 headings)
- BookLayout.astro — for individual book pages. Takes the book frontmatter as props; adds Book schema, breadcrumbs, cover (+ NEW RELEASE badge), series/date/ISBN, buy-link buttons (open in a new tab), and a `prose` body

## Hard Rules

- Never run `git push` without being asked
- Never add a dependency without asking first
- Never invent a component, route, or config value — if it doesn't exist, ask
- All images go in `public/images/` organized by type (books/, blog/, hero/)
- Blog posts must include: title, date, description, author, image in frontmatter
- Every page must have JSON-LD structured data for GEO optimization

## GEO/SEO Requirements

Schema types per page:

| Page            | JSON-LD types                           |
| --------------- | --------------------------------------- |
| Home            | WebSite + Person                        |
| About           | ProfilePage + Person                    |
| Books index     | CollectionPage + ItemList of Book       |
| Individual book | Book (with author Person, isbn, offers) |
| Blog index      | Blog                                    |
| Blog post       | BlogPosting (+ FAQPage when it has Q&A) |
| Events          | WebPage + Event for each event          |
| Contact         | ContactPage                             |
| Other pages     | WebPage                                 |

- Every blog post needs FAQPage schema when it contains Q&A content
- Every page needs Article or WebPage schema as appropriate
- Definition leads: start each blog section with a direct answer (2-3 sentences) before expanding
- Use question-phrased H2/H3 headings in blog posts
- Include datePublished and dateModified in all schema (dateModified comes from the `updated` frontmatter field, falling back to `date`)
- Keep Person schema consistent for the author entity across all pages (use `siteConfig.author` from `src/config/navigation.ts`)

## Definition of Done

- `npm run build` succeeds with no errors
- No unused imports or components
- All images have alt text
- JSON-LD schema is present and valid (test at the [Schema.org validator](https://validator.schema.org/))
- Page is responsive (check at 375px, 768px, 1280px)
