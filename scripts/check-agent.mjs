#!/usr/bin/env node
/**
 * The check for AI assistants (and people): what lint, `astro check` and the
 * build let through. Run it after a build:
 *
 *   pnpm build && pnpm check:agent
 *   pnpm check:agent -- --json      # the findings as JSON
 *
 * Every finding names the file, the rule (with the section of AGENTS.md it
 * comes from) and the fix. Errors exit 1; warnings are printed and pass.
 *
 * Errors, in the built pages (dist/client, or dist for Netlify):
 *   links/broken        a link, picture or script to a page or file of this
 *                       site that isn't there, or to a #anchor that isn't on
 *                       the page
 *   a11y/one-h1         a page with more than one <h1>
 *   i18n/raw-key        a label key such as a11y.close printed as text: the
 *                       dictionary's `ui` section has no line for it
 *   html/inline-handler an onclick=, onload= or other on…= attribute
 *
 * Warnings, in the source:
 *   identity/demo       the demo's Alex Morgan, am/ or hello@example.com
 *                       still in the settings, the author file, the
 *                       favicon or the contact form's default addresses
 *   content/todo        a TODO or [[placeholder: …]] marker in src/
 *   content/no-picture  a project without a picture of its own: it shows a
 *                       striped placeholder and stays out of the sitemap
 *
 * Node only, no dependencies.
 */
import fs from 'node:fs';
import path from 'node:path';

const GUIDE = 'AGENTS.md';

const KIT = 'Skills and the check';
const RULES = {
  'links/broken': { severity: 'error', ref: KIT },
  'a11y/one-h1': { severity: 'error', ref: 'Rules → Accessibility' },
  'i18n/raw-key': { severity: 'error', ref: 'Rules → Language' },
  'html/inline-handler': { severity: 'error', ref: KIT },
  'identity/demo': { severity: 'warning', ref: KIT },
  'content/todo': { severity: 'warning', ref: KIT },
  'content/no-picture': { severity: 'warning', ref: KIT },
};

const root = process.cwd();
const findings = [];

function report(rule, { file, line, message, fix }) {
  findings.push({ rule, severity: RULES[rule].severity, file, line, message, fix, ref: `${GUIDE} → ${RULES[rule].ref}` });
}

// ---------------------------------------------------------------------------
// Files

/** Paths under `dir` (relative to the project) that pass `keep`, sorted. */
function walk(dir, keep = () => true) {
  const abs = path.join(root, dir);
  if (!fs.existsSync(abs)) return [];
  return fs
    .readdirSync(abs, { withFileTypes: true })
    .sort((a, b) => a.name.localeCompare(b.name))
    .flatMap((entry) => {
      const rel = `${dir}/${entry.name}`;
      if (entry.isDirectory()) return walk(rel, keep);
      return keep(rel) ? [rel] : [];
    });
}

const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');
const lineOf = (text, index) => text.slice(0, index).split('\n').length;

// ---------------------------------------------------------------------------
// The build

const buildDir = ['dist/client', 'dist'].find((dir) => fs.existsSync(path.join(root, dir, 'index.html')));

/** The address a built file is served at: dist/client/about/index.html → /about/. */
function urlOf(file) {
  const rel = file.slice(buildDir.length);
  return rel.endsWith('/index.html') ? rel.slice(0, -'index.html'.length) : rel;
}

/** Server routes (prerender = false) and redirects: addresses that are fine without a built file. */
function liveRoutes() {
  const routes = [];
  for (const file of walk('src/pages', (f) => /\.(astro|ts|js|mjs)$/.test(f))) {
    if (!/export\s+const\s+prerender\s*=\s*false/.test(read(file))) continue;
    const route = file
      .slice('src/pages'.length)
      .replace(/\.(astro|ts|js|mjs)$/, '')
      .replace(/\/index$/, '/');
    // A dynamic route ([slug]) is fine for anything under it.
    routes.push(route.includes('[') ? { prefix: route.slice(0, route.indexOf('[')) } : { exact: route });
  }
  const config = fs.existsSync(path.join(root, 'astro.config.mjs')) ? read('astro.config.mjs') : '';
  const block = config.match(/redirects:\s*\{([^}]*)\}/);
  if (block) {
    for (const [, from] of block[1].matchAll(/['"]([^'"]+)['"]\s*:/g)) {
      routes.push(from.includes('[') ? { prefix: from.slice(0, from.indexOf('[')) } : { exact: from });
    }
  }
  return routes;
}

const trim = (p) => (p.length > 1 ? p.replace(/\/+$/, '') : p);

function isLive(pathname, routes) {
  return routes.some((r) => (r.exact !== undefined ? trim(r.exact) === trim(pathname) : pathname.startsWith(r.prefix)));
}

/** The built file an address is served from, or undefined. */
function fileFor(pathname) {
  const clean = decodeURIComponent(pathname);
  const candidates = clean.endsWith('/')
    ? [`${clean}index.html`]
    : [clean, `${clean}.html`, `${clean}/index.html`];
  return candidates.map((c) => path.join(buildDir, c)).find((c) => fs.existsSync(path.join(root, c)) && fs.statSync(path.join(root, c)).isFile());
}

const decode = (value) =>
  value
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');

/** The page without the parts that hold code or text not shown as such. */
const visible = (html) =>
  html.replace(/<(script|style|pre|code|template)\b[\s\S]*?<\/\1>/gi, (m) => m.replace(/[^\n]/g, ' '));

/**
 * The page without the live examples on /components (Specimen.astro's
 * .spec__stage): they show each component as it is, such as PageHeader with
 * its own <h1> and Pagination with made-up page links, so their headings and
 * links aren't the page's.
 */
let examplesSkipped = 0;
function withoutExamples(html) {
  let out = html;
  const open = /<div\b[^>]*\bclass="spec__stage[^"]*"[^>]*>/g;
  let m;
  while ((m = open.exec(out))) {
    let depth = 1;
    const tags = /<div\b|<\/div>/g;
    tags.lastIndex = m.index + m[0].length;
    let t;
    while (depth > 0 && (t = tags.exec(out))) depth += t[0] === '</div>' ? -1 : 1;
    if (!t) break;
    const end = t.index + t[0].length;
    out = out.slice(0, m.index) + out.slice(m.index, end).replace(/[^\n]/g, ' ') + out.slice(end);
    examplesSkipped += 1;
    open.lastIndex = end;
  }
  return out;
}

/** The ids on a page, read once. */
const idCache = new Map();
function idsOf(file) {
  if (!idCache.has(file)) {
    const html = read(file);
    idCache.set(file, new Set([...html.matchAll(/\s(?:id|name)\s*=\s*["']([^"']+)["']/g)].map((m) => decode(m[1]))));
  }
  return idCache.get(file);
}

/** The keys Velocity's components ask useTranslations for: t('a11y.close'). */
function labelKeys() {
  const keys = new Set();
  for (const file of walk('src', (f) => /\.(astro|ts|tsx)$/.test(f))) {
    const text = read(file);
    if (!text.includes('useTranslations')) continue;
    for (const m of text.matchAll(/\bt\(\s*['"]([a-zA-Z][\w-]*(?:\.[\w-]+)+)['"]/g)) keys.add(m[1]);
  }
  return [...keys];
}

function checkBuild() {
  const pages = walk(buildDir, (f) => f.endsWith('.html') && !f.startsWith(`${buildDir}/pagefind/`));
  const routes = liveRoutes();
  const keys = labelKeys();

  for (const file of pages) {
    const html = read(file);
    const shown = visible(html);
    const own = withoutExamples(html);
    const page = urlOf(file);

    // One <h1> per page.
    const h1s = (visible(own).match(/<h1[\s>]/gi) ?? []).length;
    if (h1s > 1) {
      report('a11y/one-h1', {
        file,
        message: `${page} has ${h1s} <h1> headings.`,
        fix: 'Keep one <h1>, the page title, and make the others <h2> or lower, in order.',
      });
    }

    // Tags, with their attributes; what's inside <script> and <style> is code, not tags.
    const markup = html.replace(
      /(<(script|style)\b[^>]*>)([\s\S]*?)(<\/\2>)/gi,
      (_, open, _name, body, close) => open + body.replace(/[^\n]/g, ' ') + close,
    );
    for (const tag of markup.matchAll(/<([a-zA-Z][\w-]*)(\s[^<>]*?)?\/?>/g)) {
      const [, name, attrs = ''] = tag;
      const line = lineOf(html, tag.index);

      const handler = attrs.match(/\s(on[a-z]+)\s*=/i);
      if (handler) {
        report('html/inline-handler', {
          file,
          line,
          message: `${page}: <${name} ${handler[1]}="…"> is an inline event handler.`,
          fix: `Remove ${handler[1]} and add the listener with addEventListener in the component's <script>.`,
        });
      }

      const linkAttrs = {
        a: ['href'],
        link: ['href'],
        img: ['src'],
        script: ['src'],
        source: ['src'],
        video: ['src', 'poster'],
        audio: ['src'],
        iframe: ['src'],
      }[name.toLowerCase()];
      if (!linkAttrs || own[tag.index] !== '<') continue;
      if (name.toLowerCase() === 'link' && /rel\s*=\s*["']?(preconnect|dns-prefetch)/i.test(attrs)) continue;

      for (const attr of linkAttrs) {
        const found = attrs.match(new RegExp(`\\s${attr}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i'));
        if (!found) continue;
        const value = decode((found[1] ?? found[2] ?? found[3] ?? '').trim());
        if (!value || value === '#' || value === '#top') continue;

        // A #anchor on the same page.
        if (value.startsWith('#')) {
          if (!idsOf(file).has(decodeURIComponent(value.slice(1)))) {
            report('links/broken', {
              file,
              line,
              message: `${page} links to ${value}, but nothing on the page has that id.`,
              fix: 'Point the link at an id that is on the page, or give the target that id.',
            });
          }
          continue;
        }

        // Only addresses on this site: /about/, not //cdn… or https://…
        if (!value.startsWith('/') || value.startsWith('//')) continue;
        const [beforeHash, hash] = value.split('#');
        const pathname = beforeHash.split('?')[0];
        const target = fileFor(pathname);

        if (!target) {
          if (isLive(pathname, routes)) continue;
          report('links/broken', {
            file,
            line,
            message: `${page} links to ${value}, which isn't in the build.`,
            fix: 'Fix the address, or add the page or file it points to (pictures go in src/assets/, other files in public/).',
          });
          continue;
        }
        if (hash && target.endsWith('.html') && !idsOf(target).has(decodeURIComponent(hash))) {
          report('links/broken', {
            file,
            line,
            message: `${page} links to ${value}, but ${urlOf(target)} has no id "${hash}".`,
            fix: 'Point the link at an id that is on that page.',
          });
        }
      }
    }

    // A label key printed as it is: useTranslations found no line for it.
    for (const key of keys) {
      const escaped = key.replace(/[.*+?^${}()|[\]\\-]/g, '\\$&');
      const raw = new RegExp(`>\\s*${escaped}\\s*<|=\\s*["']${escaped}["']`);
      const hit = shown.match(raw);
      if (hit) {
        report('i18n/raw-key', {
          file,
          line: lineOf(html, hit.index),
          message: `${page} shows the key "${key}" instead of a label.`,
          fix: `Add ${key} to the \`ui\` section of src/i18n/en.ts and of every other dictionary in src/i18n/.`,
        });
      }
    }
  }
  return pages.length;
}

// ---------------------------------------------------------------------------
// The source

function checkSource() {
  // The demo person, still in place.
  const demo = [
    { file: 'src/config/site.config.ts', pattern: /Alex Morgan|hello@example\.com|mark:\s*['"]am\/['"]/g },
    { file: 'src/config/theme.config.ts', pattern: /Alex Morgan/g },
    { file: 'src/content/authors/alex-morgan.json', pattern: /Alex Morgan/g },
    { file: 'astro.config.mjs', pattern: /hello@example\.com/g },
    { file: 'public/favicon.svg', pattern: />\s*am\/\s*</g },
    ...['logomark', 'logomark-dark', 'logo-full', 'logo-full-dark'].map((name) => ({
      file: `src/assets/branding/${name}.svg`,
      pattern: />\s*am\/\s*</g,
    })),
  ];
  for (const { file, pattern } of demo) {
    if (!fs.existsSync(path.join(root, file))) continue;
    const text = read(file);
    // Code only: a comment that names the demo is fine.
    const hits = [...text.matchAll(pattern)].filter((m) => {
      const start = text.lastIndexOf('\n', m.index) + 1;
      return !/^\s*(\/\/|\/\*|\*)/.test(text.slice(start, m.index));
    });
    if (hits.length === 0) continue;
    const words = [...new Set(hits.map((m) => m[0].replace(/^>\s*|\s*<$/g, '').replace(/^mark:\s*['"]?|['"]$/g, '')))].join(', ');
    report('identity/demo', {
      file,
      line: lineOf(text, hits[0].index),
      message: `The demo's ${words} is still here (${hits.length}×).`,
      fix:
        file === 'astro.config.mjs'
          ? "Change CONTACT_TO's and CONTACT_FROM's defaults to your own addresses, or set both on the host."
          : file === 'public/favicon.svg'
            ? 'Put your own mark in the favicon.'
            : file.startsWith('src/assets/branding/')
              ? 'Put your own logo in src/assets/branding/ (the Logo component, and the Header and Footer samples on /components, show it).'
            : file.startsWith('src/content/authors/')
              ? 'Rename the file after yourself and put your own name, bio and links in it.'
              : 'Put your own details here (the start-site skill lists them all).',
    });
  }

  // Markers left for later.
  for (const file of walk('src', (f) => /\.(astro|ts|tsx|js|mjs|md|mdx|json|css)$/.test(f))) {
    const text = read(file);
    for (const m of text.matchAll(/\bTODO\b|\[\[placeholder:[^\]]*\]\]/g)) {
      report('content/todo', {
        file,
        line: lineOf(text, m.index),
        message: `${m[0].startsWith('[[') ? m[0] : 'TODO'}: ${text.slice(m.index, text.indexOf('\n', m.index)).replace(/^\W*TODO:?\s*/, '').slice(0, 90)}`,
        fix: 'Fill in what the marker asks for with a fact from the owner, then remove the marker.',
      });
    }
  }

  // Projects without a picture: the same test astro.config.mjs uses for the sitemap.
  for (const file of walk('src/content/work', (f) => /\.mdx?$/.test(f))) {
    const text = read(file);
    if (/^draft:\s*true/m.test(text)) continue;
    if (!/^(pageHero|feature|cover):/m.test(text)) {
      report('content/no-picture', {
        file,
        message: 'This project has no picture yet: its card and hero show a striped placeholder, and it stays out of the sitemap.',
        fix: 'Add `feature` (and `pageHero`) with a picture in src/assets/work/<project>/, or set `draft: true`.',
      });
    }
  }
}

// ---------------------------------------------------------------------------

function format(pages) {
  const lines = [];
  const groups = new Map();
  for (const f of findings) groups.set(f.rule, [...(groups.get(f.rule) ?? []), f]);
  for (const [rule, items] of groups) {
    const mark = items[0].severity === 'error' ? '✖' : '⚠';
    lines.push('', `${mark} ${rule} (${items.length})  ${items[0].ref}`);
    const shown = items.slice(0, 20);
    for (const f of shown) lines.push(`  ${f.file}${f.line ? `:${f.line}` : ''}  ${f.message}`);
    if (items.length > shown.length) lines.push(`  …and ${items.length - shown.length} more (--json lists all)`);
    for (const fix of new Set(items.map((f) => f.fix))) lines.push(`  fix: ${fix}`);
  }
  const errors = findings.filter((f) => f.severity === 'error').length;
  const warnings = findings.length - errors;
  if (examplesSkipped) {
    lines.push('', `ℹ The live examples on /components (${examplesSkipped}) were left out of the heading and link checks.`);
  }
  lines.push(
    '',
    errors
      ? `✖ check:agent: ${errors} error(s), ${warnings} warning(s) in ${pages} built page(s)`
      : `✔ check:agent passed: ${pages} built page(s), ${warnings} warning(s)`,
  );
  return { text: lines.join('\n'), errors };
}

if (!buildDir) {
  process.stderr.write('check:agent: no build found in dist/client or dist. Run `pnpm build` first.\n');
  process.exitCode = 1;
} else {
  const pages = checkBuild();
  checkSource();
  const { text, errors } = format(pages);
  process.stdout.write(
    (process.argv.includes('--json') ? JSON.stringify({ ok: errors === 0, pages, findings }, null, 2) : text) + '\n',
  );
  // Set the code rather than calling process.exit(), which can cut off output
  // still being written to a pipe.
  process.exitCode = errors ? 1 : 0;
}
