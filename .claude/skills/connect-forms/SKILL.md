---
name: connect-forms
description: Make this Astro Orbit site's contact form and newsletter signup send for real through Resend - RESEND_API_KEY, CONTACT_TO, CONTACT_FROM and NEWSLETTER_SEGMENT_ID on the host, a verified sending domain, and SITE_URL for the confirmation link - keeping the newsletter double opt-in and the privacy pages in step. Use when asked to make the contact form work, connect the newsletter, set up email or Resend, or when a form says it couldn't send.
---

# Connect the forms

**First, read `AGENTS.md`**, its Pages and structure rules above all.

Both forms send through [Resend](https://resend.com), with `fetch` to Resend's REST API (no SDK), so they run on every host the theme deploys to. The pages stay static: only the two endpoints run on the server (`export const prerender = false`).

- **Contact** (`src/pages/api/contact.ts`): the contact page's form posts to `/api/contact`, which checks the fields and a hidden honeypot field, and mails the message to `CONTACT_TO` from `CONTACT_FROM`, with the visitor's address as the reply-to. Nothing is stored.
- **Newsletter** (`src/pages/api/newsletter.ts`, with `src/lib/newsletter.ts`): double opt-in. The signup under every post mails a link to `/newsletter/?t=<token>`, signed with `RESEND_API_KEY` and valid for three days, and stores nothing. Only the Confirm button on `/newsletter/` adds the address to Resend's contacts, in the segment `NEWSLETTER_SEGMENT_ID` when it's set.

Without `RESEND_API_KEY`, `pnpm dev` logs what it would have sent and accepts it; a production build refuses it with an error. Keep both: a form that drops a message without saying so is worse than one that shows an error.

## 1. What the owner sets up in Resend

Ask the owner to do these, or to give you the values; never ask them to paste a key into the chat or a file that's committed.

1. An account at resend.com, and their domain verified there, so mail can be sent from an address on it.
2. An API key. The newsletter adds contacts and puts them in a segment, which a key limited to sending can't do; give it full access.
3. For the newsletter, a segment for the subscribers, and its id.

## 2. The variables

They are declared in `env.schema` in `astro.config.mjs` and read from `astro:env/server`, never from `import.meta.env` or `process.env`.

| Variable | What it is |
|----------|------------|
| `RESEND_API_KEY` | The key. Secret. Without it, production refuses both forms. |
| `CONTACT_TO` | Where contact messages go. Falls back to `hello@example.com`. |
| `CONTACT_FROM` | The sender of the contact messages and the confirmation email, on the verified domain, such as `Jane Doe <hello@janedoe.com>`. Falls back to `Alex Morgan <hello@example.com>`. |
| `NEWSLETTER_SEGMENT_ID` | The segment confirmed subscribers go into, the list the owner sends broadcasts to. Optional: without it they're added to the contacts only. |
| `SITE_URL` | The site's address. The confirmation link is built from it; without it the link points to the demo's `https://orbit.hansmartens.dev`. |

- **On the host** (Vercel, Netlify or Cloudflare): the project's environment variables, then deploy again. A Node server reads them from its environment.
- **Locally:** a `.env` file at the project's root, which git ignores. To send for real from `pnpm dev`, set `RESEND_API_KEY` there; without it, dev only logs.
- Change the fallbacks for `CONTACT_TO` and `CONTACT_FROM` in `astro.config.mjs` to the owner's addresses too, so a host without the variables doesn't send to `hello@example.com`.

## 3. Keep

- **Double opt-in.** An address goes on the list only after its owner clicks the link and confirms. Don't add contacts in the signup step, and don't skip the confirmation page. `tests/newsletter-endpoint.test.ts` checks this.
- **The honeypot**, and the refusal in production without a key.
- **The privacy page in step** with what the forms do. Its text is in `src/i18n/privacy/<language>.astro`, one file per language: it says the contact form's message is mailed through Resend and not stored, and that a newsletter address goes on the list kept at Resend only after the click. If you change what the forms send, store or where, change every language's file. In `src/pages/privacy.astro`, `host` names where the site runs.
- **The words** of the form's messages and the confirmation email are in the `contact` and `newsletter` sections of each dictionary in `src/i18n/`: change them there, in every language, never in the endpoints.

The owner sends the newsletter itself from Resend, as a broadcast to the segment, with an unsubscribe link. `newsletter.show: false` in `theme.config.ts` removes the signup.

## Check your work

1. Run `pnpm lint`, `pnpm check`, `pnpm test --run` and `pnpm build`. All must pass; the tests cover the newsletter's signup, confirmation and signed link.
2. Run `pnpm check:agent` after the build. It prints each finding with the file, the rule and the fix; an `identity/demo` warning on `astro.config.mjs` means the forms' fallback addresses are still the demo's. Fix every error.
3. Send for real once the variables are set: a message from the contact page (it arrives at `CONTACT_TO`), and a signup under a post (the confirmation email arrives, its link opens `/newsletter/` on the owner's domain, Confirm adds the address to the segment in Resend). Never report a form as working without a real send.
4. Look at the contact page and the newsletter signup in `pnpm dev` (http://localhost:4321), on a desktop and at a phone's width (about 390px), in dark mode and in light mode, with a message that's too short and an address that isn't one.
