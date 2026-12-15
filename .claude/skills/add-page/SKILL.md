---
name: add-page
description: Add a new page to this Astro Orbit site - a file in src/pages/ on SiteLayout, opening with CinemaHero, its sections taking turns on the two backgrounds, the owner's texts in theme.config.ts and the theme's words in all four dictionaries, the menu and footer links, the share image and llms.txt. Use when asked to create a page such as Services, Uses, Now or Speaking, or to add a route to the site. For a post or a project use add-content; to set up the whole site use start-site.
---

# Add a page

**First, read `AGENTS.md`**, its Text, Language and Accessibility rules above all.

A page in Orbit is one file in `src/pages/`: `src/pages/uses.astro` is `/uses/`. There are no views or language wrappers: the site has one language, and the page reads its words from the settings and the dictionary. `src/pages/about.astro` and `src/pages/contact.astro` are the pages to copy from.

**Never invent facts.** What a page says about the owner (services, prices, clients, tools, dates) comes from the owner. Ask for it; where a fact is still missing, leave the setting empty with a `// TODO: …` comment beside it, and tell the owner.

## 1. The words

Orbit keeps three kinds of text apart. Put each where it belongs, never in the page's markup:

- **About the owner** (the title, the intro, the facts, every paragraph): in `src/config/theme.config.ts`, under `pages` (`pages.uses = { description, title, blurb, … }`), or a setting of its own, with a comment that says what each text is. In longer texts `[text](url)` becomes a link and `**text**` bold, through `rich()` from `@/lib/rich`.
- **The theme's own words** (the menu label, the hero's small label, the facts strip's name for screen readers, button labels): in the dictionaries. Add each line to `src/i18n/en.ts` and to `es.ts`, `fr.ts` and `nl.ts` (and any other language in `src/i18n/`), translated; `pnpm test` fails when one is missing. The menu label goes in `nav` (`nav.uses`), the hero's in `hero` (`hero.uses`, `hero.usesFacts`).
- **A long text the theme itself supplies in every language**, as the privacy page does: one file per language, `src/i18n/<page>/<code>.astro`, loaded as `src/pages/privacy.astro` loads `src/i18n/privacy/` (`import.meta.glob`, the site's language, English when it has none, with a warning in the build log).

Read the words with `import { t, upper } from '@/i18n'`, and set text in capitals with `upper()`, not `.toUpperCase()`.

## 2. The file

```astro
---
import SiteLayout from '@/layouts/SiteLayout.astro';
import CinemaHero from '@/components/site/CinemaHero.astro';
import Cta from '@/components/sections/Cta.astro';
import { pages } from '@/config/theme.config';
import { t, upper } from '@/i18n';
---

<SiteLayout title={t.nav.uses} description={pages.uses.description} navOverMedia>
  <CinemaHero
    label={upper(t.hero.uses)}
    title={pages.uses.title}
    description={pages.uses.blurb}
    facts={pages.uses.facts}
    factsLabel={t.hero.usesFacts}
    icon="wrench"
  />

  <section class="pg">…</section>
  <section class="pg pg--alt">…</section>

  <Cta />
</SiteLayout>
```

- **`SiteLayout`** gives every page its head, the menu and the footer. `title` and `description` are the browser tab and the search result. `navOverMedia` sets the menu in white over the hero until the page scrolls; pass it whenever the page opens with `CinemaHero`. `noindex` keeps a page out of search engines, as the newsletter confirmation does.
- **The hero:** `CinemaHero` (`src/components/site/CinemaHero.astro`) is the hero of About, contact, the projects, the blog and the posts. It takes a small `label`, the `title` (with an optional `accent` word of it in the brand colour), a `description`, one to four `facts` (`{ label, value, href? }`) in the strip at its foot with a `factsLabel`, and on the grid an `icon` (a Lucide name, or `astro` or `claude`), a `mark` or a photo (`image`, `imageAlt`, `imagePosition`). `short` makes it lower, so what follows shows on the first screen, as on contact. Its `<h1>` is the page's only one.
- **The homepage's hero** (`src/components/sections/Hero.astro`) holds the 3D scene the droplet leaves from, and reads the homepage's own texts: it belongs to the homepage. A plain page of text can open as the privacy page does instead: `SectionHead` with `as="h1"`, in a `<header class="shell …">`.
- **The sign-off** (`Cta`) closes most pages, before the footer.

## 3. The sections

- Give the sections a class in the page's own `<style>`, as About does with `.ab` and `.ab--alt`. They take turns on the two backgrounds, `background: var(--background)` and `background: var(--background-secondary)` (the zebra); both are set for light and dark mode in `src/styles/themes/southwell.css`. Use no other colours for a section's ground.
- Inside, `class="shell"` gives the page's width and side margins. `label-mono` is the small mono label; headings start at `<h2>` and go down in order.
- `data-reveal` on a heading, a card or a block makes it arrive as it scrolls into view (`src/scripts/motion/reveal.ts`), with `data-reveal-delay` in seconds for a row; `data-reveal-content` on running text brings in each paragraph on its own. Under reduced motion everything shows at once.
- Brand colour only through the roles and shades of `src/lib/brand.ts` (`var(--orbit-text)`, `var(--orbit-fill)`…), never a colour code; dark-mode rules under `:global(.dark)`.
- Use Orbit's parts and Velocity's components before writing new ones: `.agents/components.md` lists Velocity's, and the `add-component` skill says how to add one.
- If the page ends on a `--background-secondary` section without the `Cta`, as contact does, pass `footerDeep` to `SiteLayout`, so the footer takes the darker ground.
- Pictures go through `astro:assets` from `src/assets/`, each with an `alt` that says what's in it, or `alt=""` when it's decorative.

## 4. Links to it

- **The menu:** add `{ label: t.nav.uses, href: '/uses', order: 5 }` to `navItems` in `src/config/nav.config.ts`; `order` places it.
- **The footer:** add `{ label: t.nav.uses, href: '/uses' }` to the menu column of `footerColumns` in `src/config/footer.config.ts`.
- **The share image:** add `{ slug: 'uses', title: …, description: … }` to `STATIC_PAGES` in `src/pages/og/[...slug].png.ts`. Every page without its own `image` points its link preview at `/og/<path>.png`, and without an entry there that picture doesn't exist.
- **`/llms.txt`:** add a line for the page to the Pages list in `src/pages/llms.txt.ts`; the list is written out there, not found by itself.
- **The sitemap** (`@astrojs/sitemap`) picks up the page by itself. The site's search (Pagefind) indexes only the blog.

## Check your work

1. Run `pnpm lint`, `pnpm check`, `pnpm test --run` and `pnpm build`. All must pass; `pnpm test` fails when a dictionary misses one of the new lines.
2. Run `pnpm check:agent` after the build. It prints each finding with the file, the rule and the fix: a link that leads nowhere, a second `<h1>`, a label key shown as text. Fix every error. After the build, check that `dist/client/og/<page>.png` exists (`dist/og/` in a Netlify build) and that `/llms.txt` lists the page.
3. Look at the page in `pnpm dev` (http://localhost:4321) on a desktop and at a phone's width (about 390px), in dark mode and in light mode (the sun/moon button in the header): the hero, the menu over it, each section's background, the sign-off and the footer. Open it from the menu and from the footer. Turn on reduced motion in the system settings and load it again: everything shows.
