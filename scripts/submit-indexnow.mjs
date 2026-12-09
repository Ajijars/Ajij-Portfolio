import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const CACHE_PATH = path.join(ROOT_DIR, '.indexnow-cache.json');

const args = new Set(process.argv.slice(2));
const dryRun = args.has('--dry-run');
const force = args.has('--force');

function getArgValue(prefix) {
  const match = process.argv.slice(2).find((arg) => arg.startsWith(prefix));
  return match ? match.slice(prefix.length).trim() : '';
}

function resolveSiteUrl() {
  const raw =
    getArgValue('--site=') ||
    process.env.SITE_URL ||
    process.env.VITE_SITE_URL ||
    'https://ajij-shaikh-portfolio.vercel.app';
  return raw.replace(/\/+$/, '');
}

function resolveIndexNowKey() {
  const envKey = (getArgValue('--key=') || process.env.INDEXNOW_KEY || '').trim();
  if (/^[a-f0-9-]{8,128}$/i.test(envKey)) {
    return envKey;
  }

  if (fs.existsSync(PUBLIC_DIR)) {
    const entries = fs.readdirSync(PUBLIC_DIR);
    for (const file of entries) {
      const match = /^([a-f0-9]{32,64})\.txt$/i.exec(file);
      if (!match) continue;
      const stem = match[1];
      const body = fs.readFileSync(path.join(PUBLIC_DIR, file), 'utf8').trim();
      if (body === stem) {
        return stem;
      }
    }
  }

  throw new Error(
    'IndexNow key not found. Set INDEXNOW_KEY in environment or place a valid <key>.txt verification file in public/.',
  );
}

function decodeXml(text) {
  return String(text || '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'");
}

function parseSitemapEntries(xmlText, expectedOrigin) {
  const entries = [];
  const seen = new Set();
  const urlBlockRegex = /<url>\s*([\s\S]*?)<\/url>/gi;
  let match;

  while ((match = urlBlockRegex.exec(xmlText)) !== null) {
    const block = match[1];
    const locMatch = /<loc>([\s\S]*?)<\/loc>/i.exec(block);
    if (!locMatch) continue;
    const rawLoc = decodeXml(locMatch[1].trim());
    let parsed;
    try {
      parsed = new URL(rawLoc);
    } catch {
      continue;
    }

    if (`${parsed.protocol}//${parsed.host}` !== expectedOrigin) continue;
    if (
      parsed.pathname.startsWith('/admin') ||
      parsed.pathname.startsWith('/api') ||
      parsed.pathname === '/404'
    ) {
      continue;
    }
    if (seen.has(parsed.href)) continue;
    seen.add(parsed.href);

    const lastmodMatch = /<lastmod>([\s\S]*?)<\/lastmod>/i.exec(block);
    const lastmod = lastmodMatch ? decodeXml(lastmodMatch[1].trim()) : '';
    entries.push({ url: parsed.href, lastmod });
  }

  return entries;
}

function readCache() {
  try {
    if (!fs.existsSync(CACHE_PATH)) return { submitted: {} };
    const parsed = JSON.parse(fs.readFileSync(CACHE_PATH, 'utf8'));
    return parsed && typeof parsed.submitted === 'object' ? parsed : { submitted: {} };
  } catch {
    return { submitted: {} };
  }
}

function writeCache(cache) {
  fs.writeFileSync(CACHE_PATH, `${JSON.stringify(cache, null, 2)}\n`, 'utf8');
}

async function main() {
  const siteUrl = resolveSiteUrl();
  const parsedSite = new URL(siteUrl);
  const expectedOrigin = `${parsedSite.protocol}//${parsedSite.host}`;
  const key = resolveIndexNowKey();
  const keyLocation = `${expectedOrigin}/${key}.txt`;

  const sitemapRes = await fetch(`${expectedOrigin}/sitemap.xml`, {
    headers: { Accept: 'application/xml, text/xml' },
  });
  if (!sitemapRes.ok) {
    throw new Error(`Failed to fetch sitemap at ${expectedOrigin}/sitemap.xml (HTTP ${sitemapRes.status})`);
  }
  const sitemapXml = await sitemapRes.text();
  const entries = parseSitemapEntries(sitemapXml, expectedOrigin);
  if (entries.length === 0) {
    throw new Error('No eligible indexable URLs found in sitemap.xml.');
  }

  const cache = readCache();
  const toSubmit = force
    ? entries
    : entries.filter((entry) => {
        const prev = cache.submitted[entry.url];
        if (!prev) return true;
        return entry.lastmod && prev.lastmod !== entry.lastmod;
      });

  if (toSubmit.length === 0) {
    console.log(
      JSON.stringify(
        {
          ok: true,
          skipped: true,
          reason: 'All sitemap URLs match cached submission state. Pass --force to re-submit.',
          totalDiscovered: entries.length,
        },
        null,
        2,
      ),
    );
    return;
  }

  const keyCheckRes = await fetch(keyLocation);
  const keyCheckBody = keyCheckRes.ok ? (await keyCheckRes.text()).trim() : '';
  if (!keyCheckRes.ok || keyCheckBody !== key) {
    throw new Error(
      `IndexNow key verification URL check failed at ${keyLocation} (HTTP ${keyCheckRes.status}). Deploy or set INDEXNOW_KEY first.`,
    );
  }

  const payload = {
    host: parsedSite.host,
    key,
    keyLocation,
    urlList: toSubmit.map((item) => item.url),
  };

  if (dryRun) {
    console.log(
      JSON.stringify(
        {
          ok: true,
          dryRun: true,
          keyVerified: true,
          keyLocation,
          host: payload.host,
          submitCount: payload.urlList.length,
          urlList: payload.urlList,
        },
        null,
        2,
      ),
    );
    return;
  }

  const submitRes = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(payload),
  });

  if (submitRes.status !== 200 && submitRes.status !== 202) {
    const errText = await submitRes.text().catch(() => '');
    throw new Error(`IndexNow API returned HTTP ${submitRes.status}: ${errText}`);
  }

  const submittedAt = new Date().toISOString();
  for (const item of toSubmit) {
    cache.submitted[item.url] = { lastmod: item.lastmod, submittedAt };
  }
  writeCache(cache);

  console.log(
    JSON.stringify(
      {
        ok: true,
        status: submitRes.status,
        submittedCount: toSubmit.length,
        keyLocation,
        urlList: payload.urlList,
      },
      null,
      2,
    ),
  );
}

main().catch((err) => {
  console.error('[IndexNow]', err instanceof Error ? err.message : String(err));
  process.exit(1);
});
