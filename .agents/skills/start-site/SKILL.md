---
name: start-site
description: Set up this Astro Orbit site for its owner, replacing the demo person, the made-up designer Alex Morgan, everywhere - name, mark, email, links, every text in theme.config.ts, the services, the author, brand colour, language, dark mode only, the demo's projects and posts, the favicon, the contact addresses and the privacy page - without inventing a single fact. Use when asked to make the theme yours, set up or start the site for someone, personalise it, or replace the demo content. For only a new colour, mark or name use rebrand.
---

# Set up the site for its owner

**First, read `AGENTS.md`.** It says where everything lives and which rules keep a change in line with the theme. This skill follows it.

The demo is filled in for Alex Morgan, a designer who doesn't exist. The clients, the years, the projects, the services, the tools and the posts are made up or describe the theme itself. When you're done, nothing about Alex Morgan is left, and everything about the owner came from the owner.

## Never invent facts

Every fact about the owner comes from the owner: their name, where they are, their clients, years, projects, services, tools, prices and quotes. Don't fill a gap with something plausible.

- **Ask** for what's missing (step 1). Drafting a text from facts the owner gave is fine; show it to them.
- **Where a fact is still missing**, leave the setting empty or take the item out (the About page's `facts`, for example, can have fewer than four), and put a comment beside it: `// TODO: the year you started building websites`. `pnpm check:agent` lists every `TODO` and `[[placeholder: …]]` in `src/` as a warning, so nothing is forgotten.
- **Never put `TODO` in text a visitor reads.** A `[[placeholder: …]]` marker shows on the page, so use it only in a draft that won't be published.
- At the end, list for the owner every fact that is still missing.

## 1. Ask the owner

Ask in one message, grouped, and say they can answer in parts:

- **Who they are:** full name; a sentence for search engines; the mark (`am/` in the demo: a few letters and a slash); email; where they are; a WhatsApp link (`https://wa.me/<number>`) or none; their LinkedIn, GitHub or other profiles; the site's address (such as `https://example.com`).
- **The texts:** the homepage headline and intro, what drives them (the droplet's card), their services, the years on the About page, how they work, their tools, the sign-off, the footer line. Offer to draft these from their facts.
- **Choices:** a brand colour (a hex code, or the theme's violet), the language (`en`, `es`, `fr`, `nl` or another), dark mode only or with the light/dark button.
- **Projects:** for each, the name, the client (if any), the year, what they did, the stack, a link to the live site or the code, and pictures.
- **Posts:** whether to keep any of the demo's posts (they are guides to the theme), and posts of their own.
- **A photo** for the About page, or none (the hero then shows the mark).
- **Where the site will run** (Vercel, Netlify, Cloudflare or a Node server), for the privacy page.

## 2. Who they are: `src/config/site.config.ts`

Change `name`, `description`, `author`, `email`, `location`, `mark`, `whatsapp` (empty hides the WhatsApp buttons and the privacy page's WhatsApp lines), `socialLinks` (the structured data's `sameAs`) and `branding.logo.alt`. Replace the comment `// Demo details: …` too.

- **The mark** unfolds into the name on hover when each letter before the slash is the first letter of a word of the name, as many letters as words (`am/` → Alex Morgan, in `src/components/site/Nav.astro`). Otherwise it stays as it is.
- **The site's address:** `url` falls back to `https://orbit.hansmartens.dev`, and so does `site` in `astro.config.mjs`. Set `SITE_URL` on the host, or change both fallbacks. The sitemap, the canonical links, the share images' addresses, the structured data and the newsletter's confirmation link use it.
- Leave `phoneHref` empty and `branding.colors` as they are (the page ground, not the brand colour). The `TODO` about a street address is the theme's own note: leave it unless the owner gives an address.

## 3. Their texts: `src/config/theme.config.ts` and the other settings

Go through every export of `theme.config.ts` and replace each text: `home` (the tab title, the hero, `reel`, `statement`, the titles above the projects and posts), `about` (the hero and its `facts`, `timeline`, `craft`, `work`, `tools`), `pages` (the descriptions and lines of the projects, blog and contact pages, and `projects.noClient`, the demo's "The Astro Community"), `signOff`, `newsletter` and `footer`.

- Keep the shapes: `line2` has `before`, `accent` and `after`; a statement phrase with `accent: true` is set in the brand colour; the contact page's `accent` is set in the brand colour only where it appears in its `title`.
- In the longer texts, `[text](url)` becomes a link and `**text**` bold.
- Write the texts in the site's language.
- Set `showcase = false` unless the owner wants `/components` on their site (it stays in `pnpm dev`).

Then the other settings with the owner's facts:

- `src/config/services.config.ts`: the services on the homepage (`show: false` removes them).
- `src/config/stack.config.ts`: the tools in the About page's marquee, with their logos.
- `src/config/footer.config.ts`: the footer's social links are the bare `https://www.linkedin.com/` and `https://github.com/`; point them at the owner's profiles, or remove them.
- `src/config/nav.config.ts`: the menu, if the owner wants it different.

## 4. Their choices

- **Brand colour:** `brandColor` in `theme.config.ts`. Follow the `rebrand` skill.
- **Language:** `language` in `theme.config.ts`. For a language other than `en`, `es`, `fr` and `nl`, follow the `add-locale` skill. Posts go in `src/content/blog/<language>/`.
- **Dark mode only:** `darkOnly = true` removes the light/dark button, and the site stores nothing in the visitor's browser.

## 5. The author, the photo and the favicon

- Rename `src/content/authors/alex-morgan.json` after the owner and put their name, bio and links in it.
- A photo for the About page goes in `src/assets/about/`; import it in `src/pages/about.astro` in place of the demo's stock photo, `alex-morgan.jpg` (the comment there shows how), and describe it in `about.hero.photoAlt`. Then set `footer.photoCredit` in `theme.config.ts` to `null`: the footer's "Photo from unsplash.com" is the demo photo's credit. Without a photo of their own, set `portrait` to `undefined` and the hero shows the mark.
- `public/favicon.svg` draws the demo's `am/` as text: put the owner's mark in it, or their own drawn favicon.

## 6. Projects and posts

- **Projects** (`src/content/work/`): the demo's Atelier Nord, Compile, Kern Foundry, Lumen and Relay are made up, and Portfolio and blog describes the theme itself, with its videos in `public/videos/`. Add the owner's projects with the `add-content` skill, then delete the demo's files, their pictures in `src/assets/work/<project>/` and the videos no project uses. The homepage's droplet lands as the first project card, so keep at least one project with a picture.
- **Posts** (`src/content/blog/<language>/`): the demo's posts are guides to the theme, signed Alex Morgan. Delete those the owner doesn't keep, and add theirs with the `add-content` skill. After removing posts, look at the homepage and `/blog/`.

## 7. What stays

The hero's stills (`src/assets/hero-poster*.png`) are grey captures of the 3D scene, with no name, colour or text in them: keep them. They need capturing again only if the scene itself changes.

## 8. The forms and the privacy page

- In `astro.config.mjs`, `CONTACT_TO` falls back to `hello@example.com` and `CONTACT_FROM` to `Alex Morgan <hello@example.com>`. Change both fallbacks to the owner's addresses, or set the variables on the host. The `connect-forms` skill sets up sending.
- Read the privacy page, `src/i18n/privacy/<language>.astro`, with the owner and change what doesn't match their site. It names the Dutch data protection authority; outside the Netherlands, name the owner's own. In `src/pages/privacy.astro`, set `host` to where the site runs and `updated` to the date of the change.

## Check your work

1. Run `pnpm lint`, `pnpm check`, `pnpm test --run` and `pnpm build`. All must pass.
2. Run `pnpm check:agent` after the build. It reads the built pages and the source, and prints each finding with the file, the rule and the fix. Fix every error. No `identity/demo` warning should be left; each `content/todo` warning is a fact still missing, and goes in your list for the owner.
3. Search the project for `Alex`, `Morgan` and `example.com` (outside `node_modules` and `dist`) and deal with what's left.
4. Look at every page in `pnpm dev` (http://localhost:4321): the homepage, About, the projects, a project, the blog, a post, contact and privacy. Look on a desktop and at a phone's width (about 390px), in dark mode and in light mode (the sun/moon button in the header; dark only with `darkOnly`). Hover the mark in the header.
5. Tell the owner what you changed, and list every fact that is still missing.
