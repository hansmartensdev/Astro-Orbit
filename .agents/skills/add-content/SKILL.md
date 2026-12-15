---
name: add-content
description: Add a blog post or a project to this Astro Orbit site - a post in src/content/blog/<language>/ with valid frontmatter, or a project in src/content/work/ with its pictures in src/assets/work/ - using only facts the owner gave. Use when asked to write, publish or add a post or article, add a project, case study or piece of work to the portfolio, or change one.
---

# Add a post or a project

**First, read `AGENTS.md`.** It says where everything lives and which rules keep a change in line with the theme.

Posts and projects are files in `src/content/`, one file each, with their settings at the top. The fields and what each does are in `src/content.config.ts`, with comments; the demo's post `src/content/blog/en/posts-and-projects.mdx` explains them too.

**Never invent facts.** A project's client, year, services, stack, results and links, and a post's claims about the owner's work, come from the owner. Ask for what's missing. Where something is still missing, leave the field out (most are optional) or put `# TODO: …` on its own line in the frontmatter, and tell the owner. Never write `TODO` into text a visitor reads.

## A post

### 1. The file

Create `src/content/blog/<language>/<slug>.md`, or `.mdx` to use components. `<language>` is `language` in `src/config/theme.config.ts`: `en/` for an English site. The file name is the address, without the folder: `src/content/blog/en/my-first-post.mdx` is `/blog/my-first-post/`. Use lower case and hyphens. Write the post in the site's language.

### 2. The frontmatter

```yaml
---
title: "Why I Build With Astro"            # required, at most 100 characters
description: "One sentence for the card, search results and share previews." # required, at most 200
publishedAt: 2026-12-01T10:00:00Z         # required; the newest posts come first
updatedAt: 2026-12-10T10:00:00Z           # optional
category: "Astro"                         # optional: Astro, Themes or Performance
tags: ["Astro", "Performance"]            # posts that share tags show under each other
icon: "rocket"                            # optional: a Lucide name (lucide.dev/icons), or astro or claude
cardWord: "why astro"                     # optional: a word or two under the icon, up to about 20 characters
featured: false                           # the homepage shows four posts: featured ones first, then the newest
pinned: false                             # true keeps it first on the homepage
draft: false                              # true: shown in pnpm dev, left out of the build
toc: true                                 # false hides the table of contents
---
```

- `author` defaults to `name` in `site.config.ts`; leave it out for the owner's own posts.
- `category` takes only `Astro`, `Themes` or `Performance` (the blog's filters). Performance posts are emerald, the others the brand colour (`src/lib/post-tone.ts`).
- Leave out `locale`: the folder sets the post's language.
- The card picture and the share image are drawn at build time from `icon`, `cardWord` and the brand colour, so a post needs no picture. Without an `icon`, one is picked from the tags. `image` (with `imageAlt`) uses a picture of the owner's instead, and `heroImage` (with `heroImageAlt`) puts a photo in the post's hero only. Their paths are relative to the post: `../../../assets/blog/<file>.jpg`. The files must exist.

### 3. The text

- The title is the page's `<h1>`, so start the text at `##` and don't skip levels. The table of contents lists the `##` and `###` headings, and shows once there are three of them.
- Pictures go in `src/assets/`, not `public/`. In MDX, show one with `PostFigure` (a phone version is optional) and say what's in it:

  ```mdx
  import PostFigure from '@/components/blog/PostFigure.astro';
  import home from '@/assets/blog/home.webp';

  <PostFigure src={home} alt="The homepage on a laptop, in dark mode">The homepage.</PostFigure>
  ```

- Other components are imported by their file path, with the `@/` alias (see `.agents/components.md`). Check the file exists.
- Links to other pages of the site start with `/`, such as `/blog/your-language/`.

The post gets its page, its card on the blog and the homepage, a place in the RSS feed and the search, a reading time and a share image without anything else.

## A project

### 1. The pictures

Put them in `src/assets/work/<project>/`. The demo's pictures show the sizes that fit:

| Field | What it is | The demo's size |
|-------|------------|-----------------|
| `feature` | The card picture on the homepage, the projects page and About | 4800 × 2080 |
| `featureMobile` | The card on a phone, nearly square (about 1.28:1), with room for the label top right and the title at the bottom | 2400 × 1880 |
| `pageHero` | The top of the project page on a desktop (16:10) | 3840 × 2400 |
| `pageHeroMobile` | The top of the project page on a phone or an upright tablet | 2400 × 1880 |

`.webp` keeps them small; the build makes the sizes each screen needs. A project without `feature`, `pageHero` or `cover` shows a striped placeholder on its card and its page, stays out of the sitemap and off the About page, and `pnpm check:agent` warns about it.

### 2. The file

Create `src/content/work/<slug>.md`. The file name is the address: `src/content/work/atelier-nord.md` is `/projects/atelier-nord/`.

```yaml
---
title: "Atelier Nord"                     # required, at most 60 characters
discipline: "Brand website"               # required: the small label on the card, at most 40
description: "One line about the project." # required, at most 200
client: "Atelier Nord"                    # optional; without one the facts show pages.projects.noClient
year: 2026
services: ["Design", "Astro development"]
url: "https://example.com"                # optional: the live site, a button
urlLabel: "Visit the site"                # optional: the button's text
repo: "https://github.com/…"              # optional: the code, a second button
feature: "../../assets/work/atelier-nord/laptop-card.webp"
featureMobile: "../../assets/work/atelier-nord/laptop-hero-mobile.webp"
pageHero: "../../assets/work/atelier-nord/laptop-hero.webp"
pageHeroMobile: "../../assets/work/atelier-nord/laptop-hero-mobile.webp"
coverAlt: "What the picture shows, for screen readers"
challenge: "The first section: why the project was needed."
solution: "The second section: what was built."
technologies: ["Astro", "TypeScript"]
order: 2                                  # lower comes first; the homepage shows the first six
---
```

- `challenge` and `solution` are the first two sections. `sections` adds more, each `{ label, text }`. In these texts a blank line (`\n\n` in a quoted string) starts a paragraph, `[text](url)` is a link and `**text**` bold.
- `gallery` adds pictures, each `{ src, alt }`; `band: 1` or `band: 2` puts one beside the first or the second section, and `frame: true` gives a capture whose edge is the page colour a thin border.
- `video` adds one or more short screen recordings beside the first section: `{ src, poster, alt, width, height }`, with the files in `public/videos/`. They play muted on a loop, and stay on the `poster` under reduced motion.
- `heroImage: false` gives the project page a hero without a picture; the card keeps its picture.
- `nextLayout` is how the next project shows at the foot of the page: `split` (the default) or `cinema`.
- `draft: true` keeps the project off the site.

The homepage's droplet lands as the first project card, so the project with the lowest `order` needs a picture.

## Check your work

1. Run `pnpm lint`, `pnpm check`, `pnpm test --run` and `pnpm build`. All must pass. A wrong field, a text that's too long or a picture that isn't there stops the build with the file and the field named.
2. Run `pnpm check:agent` after the build. It prints each finding with the file, the rule and the fix: broken links, more than one `<h1>`, a project without a picture. Fix every error.
3. Look at it in `pnpm dev` (http://localhost:4321): the post or project page, its card on the homepage and on `/blog/` or `/projects/`, on a desktop and at a phone's width (about 390px), in dark mode and in light mode. Search only works after `pnpm build`, in `pnpm preview`: search for a phrase from a new post there.
