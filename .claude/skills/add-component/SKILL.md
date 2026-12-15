---
name: add-component
description: Use one of the Velocity components that come with this Astro Orbit site (read .agents/components.md first), or add a component of the site's own in src/components/site/ or src/components/sections/ - with the brand roles from src/lib/brand.ts, the theme's words from the dictionaries through t, dark and light mode, reduced motion, and the /components page when showcase is on. Use when asked to create a component, a reusable element or a section, or to use a button, dialog, tabs, accordion or another UI component.
---

# Use or add a component

**First, read `AGENTS.md`**, its Language, Colour, Dark and light mode and Accessibility rules above all.

## 1. Look for one first

1. **Read `.agents/components.md`.** It lists the 52 design-system components in `component-registry.json` (Velocity's, in `src/components/ui/`, `src/components/patterns/`, `src/components/layout/` and `src/components/hero/`), each with its import, description, what to use instead and an example. In `pnpm dev`, `/components` shows them live.
2. **Look at Orbit's own parts:** `src/components/site/` (the menu, the footer, `CinemaHero`, `ArrowFillButton`, `PillButton`, `StatementCard`, `Placeholder`, the theme toggle) and `src/components/sections/` (the homepage's and the pages' sections, `SectionHead` and the sign-off, `Cta`). Each explains itself at the top of its file.
3. Use what fits. Write a new component only when nothing does.

## 2. Use a Velocity component

- Import it by its file path, as in its example: `import Button from '@/components/ui/form/Button/Button.astro';`.
- **Don't edit Velocity's files** to fit Orbit. Read the component's `Props` and pass what it takes, or wrap it in a component of the site's own. `AGENTS.md` lists the three fixes Orbit made to them; keep those.
- **Words:** pass the visible text in from the settings (about the owner) or the dictionary (the theme's own words), not as literal text. The components' own labels, such as a dialog's Close, come from the `ui` section of each dictionary through `useTranslations(getLocale(Astro))`; if one is missing, add it to `ui` in every dictionary, and `pnpm check:agent` reports a key shown as text.
- **Colour:** in Orbit, Velocity's `brand-50` to `brand-900` scale is set to the theme's ice and ink greys (`src/styles/themes/southwell.css`), and `bg-brand-fill` is the brand colour's fill role (`--orbit-fill`), which Button's `brand` variant uses.

## 3. Add a component of the site's own

Put it in `src/components/site/` (a part used across pages) or `src/components/sections/` (a section of a page), as one `.astro` file named in PascalCase, with a comment at the top that says what it is and where it's used, as the others have.

- **Text.** Nothing a visitor reads is written in the component. About the owner: a setting in `src/config/theme.config.ts` (or `site.config.ts`), with a comment, passed in as a prop or imported. The theme's own words (labels, buttons, aria labels): `import { t, upper } from '@/i18n'`, with each new line in `src/i18n/en.ts` and every other dictionary, translated; `pnpm test` fails when one is missing. Text a client script writes goes into the markup as a `data-` attribute filled from the dictionary (`data-sending={t.contact.sending}`), and the script reads it there.
- **Colour.** Never a colour code for the brand colour. Use the roles, which keep their contrast in both modes whatever `brandColor` is: `--orbit-text` (accent text on the light page), `--orbit-on-dark`, `--orbit-on-ink`, `--orbit-mark-dark` (lines on the dark page), `--orbit-fill` and `--orbit-fill-hover` (grounds under white text), `--orbit-card-1` to `--orbit-card-4`; or the shades `var(--orbit-50)` to `var(--orbit-950)`. A new use of the colour needs a role chosen by contrast (4.5:1 for text, 3:1 for large text and lines). Greys and grounds come from the tokens in `southwell.css` (`var(--background)`, `var(--foreground)`…).
- **Dark and light mode.** Style it for light, and put dark-mode rules under `:global(.dark) .thing` in the component's `<style>`. It must work in both, and in dark mode only (`darkOnly`).
- **Motion.** Arrivals use the site's reveals: `data-reveal` on the card or block (`src/scripts/motion/reveal.ts`), which shows everything at once under reduced motion. Any animation or transition of the component's own goes off under `@media (prefers-reduced-motion: reduce)`, and a script reads `window.matchMedia('(prefers-reduced-motion: reduce)')` before moving anything, as `BackToTop.astro` does.
- **Scripts.** The site moves between pages with Astro's `ClientRouter` (in `BaseLayout`), so a component's `<script>` runs once. Put the setup in a function, call it, and call it again on `astro:after-swap`, marking each element it has set up so it isn't set up twice:

  ```ts
  function initThing() {
    for (const el of document.querySelectorAll<HTMLElement>('[data-thing]')) {
      if (el.dataset.thingInit) continue;
      el.dataset.thingInit = 'true';
      // …
    }
  }
  initThing();
  document.addEventListener('astro:after-swap', initThing);
  ```

  Add listeners with `addEventListener`, never `onclick=` in the markup: `pnpm check:agent` fails on it.
- **Accessibility.** A real `<button>` or `<a>` for anything that can be clicked, with a visible focus; an `alt` on every picture (`alt=""` when decorative); headings in order, never a second `<h1>`. Pictures go through `astro:assets` from `src/assets/`.
- **Imports** use the `@/` alias for `src/`. three.js stays in the hero's scene scripts.

## 4. On the /components page

`/components` (`src/pages/[showcase].astro`) is built when `showcase` is `true` in `theme.config.ts`, and always in `pnpm dev`. It shows the components listed in `component-registry.json`, live. To put a new reusable component on it:

1. Add an entry to `component-registry.json`, under a key in kebab-case, with `name`, `description`, `category`, `files`, `dependencies`, `premium` and `example`, as the others have (`component-registry.schema.json` lists what's required). Add `useInstead` lines where another component would be the better choice.
2. Add the key to a group's `keys` in `src/lib/showcase.ts`.
3. In `src/pages/[showcase].astro`, import the component and add `<Specimen id="<key>">` with a live example in that group's section. The name, description and code under it come from the registry.
4. Run `pnpm generate:components` to write the entry into `.agents/components.md`.

A part made for one page or section of this site, such as a homepage section, doesn't go on the page or in the registry.

## Check your work

1. Run `pnpm lint`, `pnpm check`, `pnpm test --run` and `pnpm build`. All must pass. A `<Specimen>` whose key isn't in the registry stops the build.
2. Run `pnpm check:agent` after the build. It prints each finding with the file, the rule and the fix: an inline event handler, a label key shown as text, a second `<h1>`, a link that leads nowhere. Fix every error.
3. Look at every page that uses the component in `pnpm dev` (http://localhost:4321), and on `/components` if you put it there: on a desktop and at a phone's width (about 390px), in dark mode and in light mode, with the keyboard (Tab to it, Enter or Space), and with reduced motion turned on in the system settings. Move to another page and back, and check it still works.
