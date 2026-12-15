---
name: add-locale
description: Switch this Astro Orbit site to another language, or add a language the theme doesn't have yet - a dictionary in src/i18n/<code>.ts with every line translated, the privacy page in src/i18n/privacy/<code>.astro, language in theme.config.ts and the posts in src/content/blog/<code>/. Use when asked to translate the site, change its language, or add a language such as German or Italian.
---

# Change or add the language

**First, read `AGENTS.md`**, its Language rules above all.

An Orbit site has one language: `language` in `src/config/theme.config.ts`. It picks the theme's own words (the menu, labels, buttons, the forms' messages, the confirmation email, the privacy page), how dates are written, `<html lang>`, the RSS feed's language and the folder posts are read from. The theme comes with English (`en`), Spanish (`es`), French (`fr`) and Dutch (`nl`).

The owner's own texts (`theme.config.ts`, `services.config.ts`, the posts and the projects) aren't translated by the theme: they are written in the site's language.

## A language the theme has

1. Set `export const language = 'nl';` (or `es`, `fr`, `en`) in `theme.config.ts`.
2. Move or write the posts in `src/content/blog/<code>/`. The folder doesn't appear in the address: `src/content/blog/nl/hallo.mdx` is `/blog/hallo/`. If that folder is empty while another has posts, the build says so.
3. Write the owner's texts in that language: every text in `theme.config.ts`, the services in `services.config.ts`, and the projects in `src/content/work/`. Ask the owner for translations, or translate and have them read it; don't add facts that weren't in the original.

## A new language

Use the language's code, such as `de` for German or `zh` for Chinese.

1. **The dictionary.** Copy `src/i18n/nl.ts` to `src/i18n/<code>.ts`: it has the shape of every translation (`import type { Dictionary } from './en'`, `const <code>: Dictionary = { … }`, `export default <code>;`). Rename the constant, then translate every text from `en.ts`, which says what each line is:
   - `name` is the language's name in itself (`Deutsch`).
   - A line that is a function takes the values that go into the sentence (`minRead: (n) => …`). Keep the values and put them where the language's grammar wants them; `fr.ts` shows a helper for "de" before a vowel.
   - The `ui` section holds the labels of Velocity's components (`a11y.close`, `media.play`). Translate them too: a key without a line shows as the raw key, and `pnpm check:agent` reports it.
   - Keep every line, and leave none empty. `src/i18n/index.ts` loads every file in the folder named after a language code by itself.
2. **The privacy page.** Copy `src/i18n/privacy/en.astro` to `src/i18n/privacy/<code>.astro` and translate it, keeping its conditions (WhatsApp, the newsletter, `darkOnly`) as they are. Without it the privacy page stays in English and the build says so, and `pnpm test` fails.
3. **The setting.** Set `language = '<code>'` in `theme.config.ts`.
4. **The posts and texts.** As in steps 2 and 3 above.

Dates are written with the language data built into Node and the browsers, so they need nothing from you. The reading time counts characters instead of words for Chinese and Japanese (`readingMinutes` in `src/i18n/index.ts`).

The share images and the blog covers are drawn at build time with Outfit and Archivo, which have the Latin alphabet. For a language in another script, the pages show its letters, but those images can't draw the titles. Tell the owner.

## Rules

- Text in capitals goes through `upper(text)` from `@/i18n`, not `.toUpperCase()`, so each language's rules apply.
- A new label goes in `en.ts` and in every other dictionary; `pnpm test` fails when one is missing a line.
- Leave `locale` out of posts: the folder sets their language.

## Check your work

1. Run `pnpm lint`, `pnpm check`, `pnpm test --run` and `pnpm build`. All must pass. The tests check that every dictionary has the same lines as English, none of them empty, and a privacy page.
2. Run `pnpm check:agent` after the build. It prints each finding with the file, the rule and the fix; a label key shown as text (`i18n/raw-key`) means a missing line in the `ui` section. Fix every error.
3. Look at the site in `pnpm dev` (http://localhost:4321): the menu, the homepage, a post (its date and reading time), a project, the contact form's labels and messages, the newsletter signup under a post and the privacy page. Look on a desktop and at a phone's width (about 390px), in dark mode and in light mode: a longer word in another language can break a line or a button differently.
