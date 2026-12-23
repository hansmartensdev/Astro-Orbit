---
name: rebrand
description: Change this Astro Orbit site's brand - the brand colour (brandColor in theme.config.ts, with its contrast-checked shades from src/lib/brand.ts), the mark in the header and the favicon, and the owner's name wherever the site shows it. Use when asked to change the colour, the accent, the mark, the logo, the favicon or the site's name. To set up the whole site for its owner use start-site.
---

# Change the colour, the mark or the name

**First, read `AGENTS.md`**, its Colour rules above all.

## The brand colour

Orbit has one brand colour, the theme's violet by default. One setting changes it everywhere: the accent words, the travelling ball and the droplet in the hero, the cards, the buttons, the blog covers and the share images.

1. Ask the owner for the colour as a hex code, such as `#2563eb`. Don't pick one for them.
2. Set it in `src/config/theme.config.ts`:

   ```ts
   export const brandColor: string = '#2563eb';
   ```

   `'default'` is the theme's violet, `#7c3aed`, with the shades it was designed with.
3. That's all the code needs. `src/lib/brand.ts` works out eleven shades (`--orbit-50` to `--orbit-950`, and `--orbit-ink`) and gives each use its own shade, stepping darker or lighter until it reaches its WCAG contrast: accent text on the light and the dark page (4.5:1), small text on dark cards (4.5:1), lines on the dark page (3:1) and fills under white text (4.5:1). `BaseLayout` writes them on `:root`, and the share images read them at build time.

Rules for any change that uses the colour:

- Never write a colour code for the brand colour in a component or a stylesheet. Use the shades (`var(--orbit-600)`) and, for text and surfaces, the roles: `--orbit-text`, `--orbit-on-dark`, `--orbit-on-ink`, `--orbit-mark-dark`, `--orbit-fill`, `--orbit-fill-hover`, `--orbit-card-1` to `--orbit-card-4`.
- A new use of the colour needs a role chosen by contrast, not a fixed shade.

What doesn't change:

- **Pictures** in `src/assets/` keep their own colours, the demo's project pictures among them; they go when the owner's projects replace the demo's. The hero's stills are grey.
- **Performance posts** stay emerald on their covers (`src/lib/post-tone.ts`, and `.tone-emerald` in `src/styles/global.css`). If the new brand colour is close to emerald, tell the owner.
- **The page grounds and greys** come from `src/styles/themes/southwell.css`, and `branding.colors` in `site.config.ts` is the page ground for the browser's toolbar, not the brand colour.

## The mark

The mark is the wordmark in the header (`mark` in `src/config/site.config.ts`, `am/` in the demo); the site has no logo file. On hover it unfolds into the name when each letter before the slash is the first letter of a word of `name`, as many letters as words (`src/components/site/Nav.astro`); otherwise it stays as it is. It also shows in the footer and on the share images and covers, and in the About page's hero when there's no photo.

1. Ask the owner for their mark, and set `mark`.
2. `public/favicon.svg` draws the demo's `am/` as text on an ink square: put the new mark in its `<text>`, or replace the file with the owner's own favicon. The four files in `src/assets/branding/` (`logomark.svg`, `logomark-dark.svg`, `logo-full.svg`, `logo-full-dark.svg`) draw the same mark for Velocity's `Logo`, which the `Header` and `Footer` samples on `/components` show: change them the same way, or put the owner's logo files there.

## The name

The name is `name` in `site.config.ts`. The header's mark, the footer, the share images, the RSS feed, the web app manifest, the structured data and the newsletter's confirmation email read it from there. Change with it:

- `author` and `branding.logo.alt` in `site.config.ts`, and `description`;
- every text in `theme.config.ts` that names the owner (search it for the old name);
- the author file in `src/content/authors/`, and the `author` of the owner's posts, where it's set;
- `CONTACT_FROM`'s fallback in `astro.config.mjs` (the sender's name), or the variable on the host.

## Fonts

The fonts are Outfit (titles and the mark), Archivo (text) and IBM Plex Mono (labels): loaded from `@fontsource` in `src/styles/global.css`, named in `src/styles/themes/southwell.css`, and drawn into the share images and covers in `src/lib/og.ts`. Changing them touches all three files; tell the owner before you start, and look at every page afterwards.

## Check your work

1. Run `pnpm lint`, `pnpm check`, `pnpm test --run` and `pnpm build`. All must pass. A `brandColor` that isn't a hex code stops the build with a message.
2. Run `pnpm check:agent` after the build. It prints each finding with the file, the rule and the fix; an `identity/demo` warning means the demo's name, mark or address is still somewhere. Fix every error.
3. Look at it in `pnpm dev` (http://localhost:4321) on a desktop and at a phone's width (about 390px), in dark mode and in light mode: the homepage hero (the ball and the droplet), the droplet's card, the project cards, the services, the buttons, a post's cover and the sign-off. Hover the mark. After the build, open a share image from `dist/client/og/` and a blog cover from `dist/client/covers/` (`dist/og/` and `dist/covers/` in a Netlify build).
