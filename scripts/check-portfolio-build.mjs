// Checks the finished site in `dist/`. Run it with `npm run check`, which builds first.
import assert from 'node:assert/strict';
import { access, readFile, readdir, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { hasLocation } from '../src/lib/exif.mjs';

const dist = new URL('../dist/', import.meta.url);
const read = (path) => readFile(new URL(path, dist), 'utf8');
const origin = 'https://joequinn.dev';

const files = new Set(
  (await readdir(dist, { recursive: true, withFileTypes: true }))
    .filter((entry) => entry.isFile())
    .map((entry) => `${entry.parentPath}/${entry.name}`.replace(/\/+/g, '/').slice(dist.pathname.length)),
);

// Unlinked files in public/docs are still downloadable by their old URLs.
assert.deepEqual(
  [...files].filter((file) => /^docs\/.*r[eé]sum[eé].*\.(pdf|docx?)$/i.test(file)),
  ['docs/Joe-Quinn-Resume.pdf'],
  'Publish only the current résumé PDF in public/docs',
);

const cases = (await readdir(new URL('projects/', dist), { withFileTypes: true }))
  .filter((entry) => entry.isDirectory())
  .map((entry) => `projects/${entry.name}`)
  .filter((path) => files.has(`${path}/index.html`));
assert.ok(cases.length > 0, 'The portfolio must publish its case studies');

for (const path of ['', 'about', 'life', 'projects', 'resume', ...cases]) {
  const html = await read(path ? `${path}/index.html` : 'index.html');
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  assert.ok(canonical, `Missing canonical on /${path}`);
  assert.equal(canonical.replace(/\/$/, ''), `${origin}/${path}`.replace(/\/$/, ''));
}

const home = await read('index.html');
assert.match(home, /href="https:\/\/quinnsoftwarestudio\.com\/"/);
assert.match(await read('projects/index.html'), /href="https:\/\/quinnsoftwarestudio\.com\/#contact"/);
assert.match(await read('robots.txt'), /Sitemap: https:\/\/joequinn\.dev\/sitemap-index\.xml/);
const sitemap = await read('sitemap-0.xml');
assert.ok(sitemap.includes(origin) && !sitemap.includes('quinnsoftwarestudio.com') && !sitemap.includes('/studio/'));
await access(new URL('sitemap-index.xml', dist));
await access(new URL('rss.xml', dist));

// Everything below looks at every page and collects all the problems before it stops.
const problems = [];
const pages = [...files].filter((file) => file.endsWith('.html'));
const html = Object.fromEntries(await Promise.all(pages.map(async (page) => [page, await read(page)])));
const attribute = (tag, name) => {
  for (const [, key, value = ''] of tag.matchAll(/\s([^\s"=<>/]+)(?:="([^"]*)")?/g)) {
    if (key === name) return value.replaceAll('&amp;', '&').replaceAll('&#38;', '&');
  }
  return undefined;
};
/** Matches whole tags, also when a quoted value contains ">". */
const tags = (names) => new RegExp(`<(?:${names})\\b(?:"[^"]*"|[^">])*>`, 'g');
const idsOf = (page) => new Set([...html[page].matchAll(/\sid="([^"]+)"/g)].map(([, id]) => id));

/** The file in `dist` that an address points at, or undefined for other sites. */
const target = (address, page) => {
  const base = new URL(page.replace(/index\.html$/, '').replace(/\.html$/, ''), `${origin}/`);
  const url = new URL(address, base);
  if (url.origin !== origin || url.pathname.startsWith('/_vercel/')) return undefined;
  const path = decodeURIComponent(url.pathname).replace(/^\//, '');
  const file = [path, `${path.replace(/\/$/, '')}/index.html`.replace(/^\//, ''), `${path}.html`].find((name) => files.has(name));
  return { file, hash: decodeURIComponent(url.hash.slice(1)), path: url.pathname };
};

const titles = new Map();
let links = 0;
let pictures = 0;
for (const page of pages) {
  const source = html[page].replace(/<!--[\s\S]*?-->/g, '');
  const say = (problem) => problems.push(`/${page.replace(/index\.html$/, '')}: ${problem}`);

  // Titles, descriptions and headings
  const title = source.match(/<title>([^<]*)<\/title>/)?.[1];
  if (!title) say('has no title');
  else if (titles.has(title)) say(`has the same title as ${titles.get(title)}`);
  titles.set(title, page);
  const description = source.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '';
  if (description.length < 40 || description.length > 200) say(`has a description of ${description.length} characters`);
  if (!/<html[^>]*\slang="/.test(source)) say('does not say what language it is in');
  const headings = [...source.matchAll(/<h([1-6])[\s>]/g)].map(([, level]) => Number(level));
  if (headings.filter((level) => level === 1).length !== 1) say('needs exactly one main heading');
  headings.forEach((level, i) => {
    if (i && level > headings[i - 1] + 1) say(`skips from heading level ${headings[i - 1]} to ${level}`);
  });

  // Pictures and videos
  for (const [tag] of source.matchAll(tags('img'))) {
    pictures++;
    if (!attribute(tag, 'alt')) say(`has a picture without a description: ${attribute(tag, 'src')}`);
    if (!attribute(tag, 'width') || !attribute(tag, 'height')) say(`has a picture without a size: ${attribute(tag, 'src')}`);
  }
  for (const [tag] of source.matchAll(tags('video'))) {
    if (!attribute(tag, 'aria-label')) say(`has a video without a description: ${attribute(tag, 'src')}`);
  }

  // Links, pictures and scripts that point inside the site
  const addresses = [];
  for (const [tag] of source.matchAll(tags('a|link|img|video|source|script|meta'))) {
    for (const name of ['href', 'src', 'poster', 'data-original']) {
      const value = attribute(tag, name);
      if (value) addresses.push(value);
    }
    const set = attribute(tag, 'srcset');
    if (set) addresses.push(...set.split(',').map((entry) => entry.trim().split(/\s+/)[0]));
    if (/property="og:image"/.test(tag)) addresses.push(attribute(tag, 'content'));
  }
  for (const address of addresses) {
    if (/^(mailto|tel|data|blob):/.test(address)) continue;
    const found = target(address, page);
    if (!found) continue;
    links++;
    if (/^\/(blog|studio)(\/|$)/.test(found.path)) say(`still links to ${found.path}`);
    else if (!found.file) say(`links to ${address}, which does not exist`);
    else if (found.hash && found.file.endsWith('.html') && !idsOf(found.file).has(found.hash)) {
      say(`links to ${address}, but nothing on that page is called "${found.hash}"`);
    }
  }

  // Weight: scripts are the part of a page that slows a phone down the most.
  const scripts = [...source.matchAll(tags('script'))].map(([tag]) => attribute(tag, 'src')).filter(Boolean);
  let weight = 0;
  for (const src of new Set(scripts)) {
    const found = target(src, page);
    if (found?.file) weight += gzipSync(await readFile(new URL(found.file, dist))).length;
  }
  for (const [, code] of source.matchAll(/<script\b(?![^>]*\ssrc=)[^>]*>([\s\S]*?)<\/script>/g)) weight += gzipSync(code).length;
  if (weight > 25_000) say(`loads ${Math.round(weight / 1000)} KB of scripts before anyone does anything`);
  const { size } = await stat(new URL(page, dist));
  if (size > 200_000) say(`is ${Math.round(size / 1000)} KB of HTML`);
}

// Photos from a phone can say exactly where they were taken.
const photos = [...files].filter((file) => /\.(jpe?g|png|webp|avif)$/i.test(file));
await Promise.all(
  Array.from({ length: 8 }, async () => {
    for (let file; (file = photos.pop()); ) {
      if (await hasLocation(fileURLToPath(new URL(file, dist))).catch(() => false)) problems.push(`/${file}: says where it was taken`);
    }
  }),
);

assert.equal(problems.length, 0, `\n${problems.join('\n')}\n`);
console.log(
  `Checked ${pages.length} pages with ${cases.length} case studies, ${pictures} pictures and ${links} links, plus RSS, robots.txt and the sitemap.`,
);
