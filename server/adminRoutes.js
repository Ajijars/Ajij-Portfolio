import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const OVERRIDES_FILE_PATH = path.resolve(__dirname, '../src/data/overrides.json');
const REPO_OVERRIDES_PATH = 'src/data/overrides.json';
const REPO_RESUME_PDF_PATH = 'public/assets/Ajij-Shaikh-Resume.pdf';
const REPO_PHOTO_PREFIX = 'public/assets/ajij-portrait';
const REPO_CERTIFICATES_DIR = 'public/certificates';
const PUBLIC_DIR = path.resolve(__dirname, '../public');

const SESSION_COOKIE_NAME = 'ajij_admin_session';
const SESSION_TTL_MS = 24 * 60 * 60 * 1000;
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_MAX_FAILS = 5;
const MAX_LOGIN_BUCKETS = 1000;
const GITHUB_TIMEOUT_MS = 15_000;
const UNSAFE_OBJECT_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const loginFailBuckets = new Map();

function resolveAdminConfig() {
  const username = (process.env.ADMIN_USERNAME || '').trim();
  const passwordHash = (process.env.ADMIN_PASSWORD_HASH || '').trim();
  const plainPassword = (process.env.ADMIN_PASSWORD || '').trim();
  const githubToken = (process.env.GITHUB_TOKEN || '').trim();
  const githubOwner = (process.env.GITHUB_OWNER || 'Ajijars').trim();
  const githubRepo = (process.env.GITHUB_REPO || 'Ajij-Portfolio').trim();
  const githubBranch = (process.env.GITHUB_BRANCH || 'main').trim();

  const usingPasswordHash = Boolean(passwordHash && passwordHash.startsWith('scrypt:'));
  const usingPlaintextPassword = Boolean(!usingPasswordHash && plainPassword);
  const authConfigured = Boolean(username && (usingPasswordHash || usingPlaintextPassword));
  const githubConfigured = Boolean(githubToken && githubOwner && githubRepo);

  const explicitSecret = (process.env.ADMIN_SESSION_SECRET || '').trim();
  const usingExplicitSessionSecret = Boolean(explicitSecret);
  const sessionSecret = explicitSecret
    ? explicitSecret
    : authConfigured
      ? crypto
          .createHmac('sha256', passwordHash || plainPassword)
          .update(`ajij-admin-session:${username}`)
          .digest('hex')
      : '';

  return {
    username,
    passwordHash,
    plainPassword,
    usingPasswordHash,
    usingPlaintextPassword,
    usingExplicitSessionSecret,
    authConfigured,
    githubToken,
    githubOwner,
    githubRepo,
    githubBranch,
    githubConfigured,
    sessionSecret,
  };
}

function sha256Buffer(text) {
  return crypto.createHash('sha256').update(String(text)).digest();
}

function verifyPassword(inputPassword, cfg) {
  if (typeof inputPassword !== 'string' || !inputPassword) return false;

  if (cfg.passwordHash && cfg.passwordHash.startsWith('scrypt:')) {
    const parts = cfg.passwordHash.split(':');
    if (parts.length !== 3) return false;
    const salt = Buffer.from(parts[1], 'hex');
    const expected = Buffer.from(parts[2], 'hex');
    if (salt.length === 0 || expected.length !== 64) return false;
    const derived = crypto.scryptSync(inputPassword, salt, 64);
    return crypto.timingSafeEqual(derived, expected);
  }

  if (cfg.plainPassword) {
    return crypto.timingSafeEqual(sha256Buffer(inputPassword), sha256Buffer(cfg.plainPassword));
  }

  return false;
}

function signSessionToken(username, secret) {
  const payload = {
    sub: username,
    exp: Date.now() + SESSION_TTL_MS,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sigB64 = crypto
    .createHmac('sha256', secret)
    .update(payloadB64)
    .digest('base64url');
  return `${payloadB64}.${sigB64}`;
}

function verifySessionToken(token, cfg) {
  if (!token || !cfg.sessionSecret || !cfg.authConfigured) return null;
  const parts = String(token).split('.');
  if (parts.length !== 2) return null;
  const [payloadB64, sigB64] = parts;
  const expectedSig = crypto
    .createHmac('sha256', cfg.sessionSecret)
    .update(payloadB64)
    .digest();

  let actualSig;
  try {
    actualSig = Buffer.from(sigB64, 'base64url');
  } catch {
    return null;
  }

  if (actualSig.length !== expectedSig.length || !crypto.timingSafeEqual(actualSig, expectedSig)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
    if (!parsed || typeof parsed.sub !== 'string' || typeof parsed.exp !== 'number') {
      return null;
    }
    if (Date.now() > parsed.exp) return null;
    if (parsed.sub.toLowerCase() !== cfg.username.toLowerCase()) return null;
    return parsed;
  } catch {
    return null;
  }
}

function parseCookies(cookieHeader) {
  const cookies = Object.create(null);
  if (!cookieHeader || typeof cookieHeader !== 'string') return cookies;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    if (!key || UNSAFE_OBJECT_KEYS.has(key)) continue;
    const rawVal = part.slice(idx + 1).trim();
    try {
      cookies[key] = decodeURIComponent(rawVal);
    } catch {
      cookies[key] = rawVal;
    }
  }
  return cookies;
}

function setSessionCookie(res, req, token, maxAgeSec = Math.floor(SESSION_TTL_MS / 1000)) {
  const isHttps = req.protocol === 'https' || req.headers['x-forwarded-proto'] === 'https';
  const attrs = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'HttpOnly',
    'Path=/',
    'SameSite=Lax',
    `Max-Age=${maxAgeSec}`,
  ];
  if (isHttps) attrs.push('Secure');
  res.setHeader('Set-Cookie', attrs.join('; '));
}

function pruneLoginFailBuckets(now) {
  for (const [key, timestamps] of loginFailBuckets.entries()) {
    const active = timestamps.filter((ts) => now - ts < LOGIN_WINDOW_MS);
    if (active.length === 0) {
      loginFailBuckets.delete(key);
    } else if (active.length !== timestamps.length) {
      loginFailBuckets.set(key, active);
    }
  }
  while (loginFailBuckets.size > MAX_LOGIN_BUCKETS) {
    const oldestKey = loginFailBuckets.keys().next().value;
    if (!oldestKey) break;
    loginFailBuckets.delete(oldestKey);
  }
}

function checkLoginLimit(ip) {
  const now = Date.now();
  pruneLoginFailBuckets(now);
  const entries = (loginFailBuckets.get(ip) || []).filter((ts) => now - ts < LOGIN_WINDOW_MS);
  if (entries.length >= LOGIN_MAX_FAILS) {
    const retryAfterSec = Math.ceil((LOGIN_WINDOW_MS - (now - entries[0])) / 1000);
    return { allowed: false, retryAfterSec };
  }
  return { allowed: true, retryAfterSec: 0 };
}

function recordLoginFail(ip) {
  const now = Date.now();
  pruneLoginFailBuckets(now);
  const entries = (loginFailBuckets.get(ip) || []).filter((ts) => now - ts < LOGIN_WINDOW_MS);
  entries.push(now);
  loginFailBuckets.set(ip, entries);
}

function clearLoginFail(ip) {
  loginFailBuckets.delete(ip);
}

function isAllowedHrefOrPath(value) {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function sanitizeSafeUrl(value, fallback = '') {
  if (typeof value !== 'string') return fallback;
  const trimmed = value.trim();
  if (!trimmed) return '';
  return isAllowedHrefOrPath(trimmed) ? trimmed.slice(0, 1024) : fallback;
}

const URL_KEYS = new Set([
  'avatarUrl',
  'resumeUrl',
  'liveUrl',
  'githubUrl',
  'verificationUrl',
  'certificateFilePath',
  'url',
  'github',
  'linkedin',
  'hackerrank',
  'unstop',
  'website',
  'link',
  'youtube',
  'institutionLogoUrl',
]);

const STRICT_BASE64_REGEX = /^[A-Za-z0-9+/]+={0,2}$/;

function decodeStrictBase64(cleanedBase64) {
  const compact = cleanedBase64.replace(/\s+/g, '');
  if (!compact || compact.length % 4 === 1 || !STRICT_BASE64_REGEX.test(compact)) {
    return null;
  }
  try {
    return Buffer.from(compact, 'base64');
  } catch {
    return null;
  }
}

function deepSanitizeOverrides(input, depth = 0) {
  if (depth > 8) return undefined;
  if (input === null) return null;
  if (typeof input === 'string') {
    return input.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').slice(0, 8000);
  }
  if (typeof input === 'number') {
    return Number.isFinite(input) ? input : 0;
  }
  if (typeof input === 'boolean') return input;
  if (Array.isArray(input)) {
    return input
      .slice(0, 200)
      .map((item) => deepSanitizeOverrides(item, depth + 1))
      .filter((item) => item !== undefined);
  }
  if (typeof input === 'object') {
    const out = {};
    for (const [key, val] of Object.entries(input)) {
      if (!key || UNSAFE_OBJECT_KEYS.has(key)) continue;
      if (URL_KEYS.has(key) && typeof val === 'string') {
        const cleaned = sanitizeSafeUrl(val, '');
        if (val.trim() && !cleaned) {
          throw new Error(`Invalid URL scheme in field "${key}". Only http(s) or relative "/" paths are allowed.`);
        }
        out[key] = cleaned;
        continue;
      }
      if (key === 'screenshots' && Array.isArray(val)) {
        out[key] = val
          .slice(0, 12)
          .map((item) => sanitizeSafeUrl(item, ''))
          .filter(Boolean);
        continue;
      }
      const nextVal = deepSanitizeOverrides(val, depth + 1);
      if (nextVal !== undefined) {
        out[key] = nextVal;
      }
    }
    return out;
  }
  return undefined;
}

function verifyAdminCsrf(req, res, next) {
  const forwardedHost = req.get('x-forwarded-host');
  const host = String(forwardedHost || req.get('host') || '')
    .split(',')[0]
    .trim()
    .toLowerCase();
  const origin = req.headers.origin;
  const referer = req.headers.referer;
  const fetchSite = String(req.headers['sec-fetch-site'] || '').toLowerCase();

  if (fetchSite && fetchSite !== 'same-origin' && fetchSite !== 'none') {
    return res.status(403).json({
      errorCode: 'CSRF_FORBIDDEN',
      message: 'Cross-site requests to admin actions are blocked.',
    });
  }

  if (origin) {
    try {
      const originHost = new URL(origin).host.toLowerCase();
      if (host && originHost !== host) {
        return res.status(403).json({
          errorCode: 'CSRF_ORIGIN_MISMATCH',
          message: 'Origin mismatch on admin request.',
        });
      }
    } catch {
      return res.status(403).json({
        errorCode: 'CSRF_ORIGIN_INVALID',
        message: 'Invalid Origin header on admin request.',
      });
    }
  } else if (referer) {
    try {
      const refHost = new URL(referer).host.toLowerCase();
      if (host && refHost !== host) {
        return res.status(403).json({
          errorCode: 'CSRF_REFERER_MISMATCH',
          message: 'Referer mismatch on admin request.',
        });
      }
    } catch {
      return res.status(403).json({
        errorCode: 'CSRF_REFERER_INVALID',
        message: 'Invalid Referer header on admin request.',
      });
    }
  }

  if (req.get('x-admin-action') !== '1') {
    return res.status(403).json({
      errorCode: 'CSRF_HEADER_REQUIRED',
      message: 'Missing required X-Admin-Action confirmation header.',
    });
  }

  return next();
}

function readLocalOverrides() {
  try {
    const raw = fs.readFileSync(OVERRIDES_FILE_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function encodeRepoPath(filePath) {
  return filePath
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');
}

async function fetchGitHubFile(cfg, repoPath) {
  const url = `https://api.github.com/repos/${encodeURIComponent(cfg.githubOwner)}/${encodeURIComponent(
    cfg.githubRepo,
  )}/contents/${encodeRepoPath(repoPath)}?ref=${encodeURIComponent(cfg.githubBranch)}`;

  const res = await fetch(url, {
    signal: AbortSignal.timeout(GITHUB_TIMEOUT_MS),
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${cfg.githubToken}`,
      'User-Agent': 'Ajij-Portfolio-Admin/1.0',
      'X-GitHub-Api-Version': '2022-11-28',
    },
  });

  if (res.status === 404) {
    return { exists: false, sha: null, contentText: null };
  }
  if (!res.ok) {
    throw new Error(`GitHub read failed (${res.status}). Check repository access and GITHUB_TOKEN scope.`);
  }

  const data = await res.json();
  const contentText = data.content
    ? Buffer.from(String(data.content).replace(/\n/g, ''), 'base64').toString('utf8')
    : '';
  return { exists: true, sha: data.sha || null, contentText };
}

async function commitFileToGitHub(cfg, repoPath, contentBase64, commitMessage) {
  const url = `https://api.github.com/repos/${encodeURIComponent(cfg.githubOwner)}/${encodeURIComponent(
    cfg.githubRepo,
  )}/contents/${encodeRepoPath(repoPath)}`;

  for (let attempt = 0; attempt < 2; attempt += 1) {
    const current = await fetchGitHubFile(cfg, repoPath);
    const body = {
      message: commitMessage,
      content: contentBase64,
      branch: cfg.githubBranch,
    };
    if (current.sha) {
      body.sha = current.sha;
    }

    const res = await fetch(url, {
      method: 'PUT',
      signal: AbortSignal.timeout(GITHUB_TIMEOUT_MS),
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${cfg.githubToken}`,
        'Content-Type': 'application/json',
        'User-Agent': 'Ajij-Portfolio-Admin/1.0',
        'X-GitHub-Api-Version': '2022-11-28',
      },
      body: JSON.stringify(body),
    });

    if (res.status === 409 && attempt === 0) {
      continue;
    }

    if (!res.ok) {
      throw new Error(`GitHub commit failed with status ${res.status}.`);
    }

    const result = await res.json();
    return {
      commitSha: result.commit?.sha || null,
      commitUrl: result.commit?.html_url || null,
      fileSha: result.content?.sha || null,
    };
  }

  throw new Error('GitHub commit conflict after retry.');
}

async function deleteGitHubFileIfExists(cfg, repoPath, commitMessage) {
  const current = await fetchGitHubFile(cfg, repoPath);
  if (!current.exists || !current.sha) {
    return { deleted: false };
  }
  const url = `https://api.github.com/repos/${encodeURIComponent(cfg.githubOwner)}/${encodeURIComponent(
    cfg.githubRepo,
  )}/contents/${encodeRepoPath(repoPath)}`;
  const res = await fetch(url, {
    method: 'DELETE',
    signal: AbortSignal.timeout(GITHUB_TIMEOUT_MS),
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${cfg.githubToken}`,
      'Content-Type': 'application/json',
      'User-Agent': 'Ajij-Portfolio-Admin/1.0',
      'X-GitHub-Api-Version': '2022-11-28',
    },
    body: JSON.stringify({
      message: commitMessage,
      sha: current.sha,
      branch: cfg.githubBranch,
    }),
  });
  if (!res.ok) {
    throw new Error(`GitHub delete failed with status ${res.status}.`);
  }
  const result = await res.json();
  return {
    deleted: true,
    commitSha: result.commit?.sha || null,
    commitUrl: result.commit?.html_url || null,
  };
}

function detectImageType(buffer) {
  if (!buffer || buffer.length < 12) return null;
  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { ext: 'jpg', mime: 'image/jpeg' };
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return { ext: 'png', mime: 'image/png' };
  }
  // WebP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return { ext: 'webp', mime: 'image/webp' };
  }
  return null;
}

export function createAdminRouter() {
  const router = express.Router();

  const requireAdmin = (req, res, next) => {
    const cfg = resolveAdminConfig();
    if (!cfg.authConfigured) {
      return res.status(503).json({
        errorCode: 'ADMIN_NOT_CONFIGURED',
        message:
          'Admin credentials are not configured yet. Add ADMIN_USERNAME and ADMIN_PASSWORD (or ADMIN_PASSWORD_HASH) in Vercel Environment Variables.',
      });
    }
    const cookies = parseCookies(req.headers.cookie);
    const session = verifySessionToken(cookies[SESSION_COOKIE_NAME], cfg);
    if (!session) {
      return res.status(401).json({
        errorCode: 'UNAUTHORIZED',
        message: 'Authentication required. Please sign in to continue.',
      });
    }
    req.adminUser = session.sub;
    req.adminConfig = cfg;
    return next();
  };

  router.get('/status', (req, res) => {
    const cfg = resolveAdminConfig();
    const cookies = parseCookies(req.headers.cookie);
    const session = verifySessionToken(cookies[SESSION_COOKIE_NAME], cfg);
    res.json({
      authConfigured: cfg.authConfigured,
      githubConfigured: cfg.githubConfigured,
      configured: cfg.authConfigured && cfg.githubConfigured,
      authenticated: Boolean(session),
      username: session ? session.sub : null,
      security: {
        usingPasswordHash: cfg.usingPasswordHash,
        usingPlaintextPasswordFallback: cfg.usingPlaintextPassword,
        usingExplicitSessionSecret: cfg.usingExplicitSessionSecret,
        cookieHttpOnly: true,
        cookieSameSite: 'Lax',
        csrfProtection: 'Origin + X-Admin-Action',
      },
      githubTarget: {
        owner: cfg.githubOwner,
        repo: cfg.githubRepo,
        branch: cfg.githubBranch,
      },
      requiredEnvVars: [
        'ADMIN_USERNAME',
        'ADMIN_PASSWORD (or ADMIN_PASSWORD_HASH)',
        'ADMIN_SESSION_SECRET',
        'GITHUB_TOKEN',
      ],
    });
  });

  router.get('/diagnostics', requireAdmin, (req, res) => {
    const cfg = req.adminConfig;
    const overridesStat = fs.existsSync(OVERRIDES_FILE_PATH) ? fs.statSync(OVERRIDES_FILE_PATH) : null;
    const resumeFilePath = path.join(PUBLIC_DIR, 'assets', 'Ajij-Shaikh-Resume.pdf');
    const resumeStat = fs.existsSync(resumeFilePath) ? fs.statSync(resumeFilePath) : null;
    const certDir = path.join(PUBLIC_DIR, 'certificates');
    const certFiles = fs.existsSync(certDir)
      ? fs.readdirSync(certDir).filter((f) => !f.startsWith('.')).length
      : 0;

    const explicitProvider = (process.env.AI_PROVIDER || '').toLowerCase().trim();
    const geminiKey = (process.env.GEMINI_API_KEY || '').trim();
    const openAiKey = (process.env.OPENAI_API_KEY || '').trim();
    const aiProvider = explicitProvider || (geminiKey ? 'gemini' : openAiKey ? 'openai' : 'gemini');
    const aiConfigured = aiProvider === 'gemini' ? Boolean(geminiKey) : Boolean(openAiKey);
    const resendConfigured = Boolean(
      (process.env.RESEND_API_KEY || '').trim() && (process.env.CONTACT_RECEIVER_EMAIL || '').trim(),
    );
    const rawWebhookUrl = (process.env.CONTACT_WEBHOOK_URL || '').trim();
    let webhookConfigured = false;
    if (rawWebhookUrl) {
      try {
        const parsedWebhook = new URL(rawWebhookUrl);
        webhookConfigured =
          (parsedWebhook.protocol === 'http:' || parsedWebhook.protocol === 'https:') &&
          Boolean(parsedWebhook.hostname);
      } catch {
        webhookConfigured = false;
      }
    }

    return res.json({
      ok: true,
      timestamp: new Date().toISOString(),
      runtime: {
        nodeVersion: process.version,
        vercelEnv: Boolean(process.env.VERCEL),
        vercelRegion: process.env.VERCEL_REGION || null,
      },
      integrations: {
        aiProvider,
        aiConfigured,
        contactConfigured: resendConfigured || webhookConfigured,
        contactTransport: resendConfigured ? 'resend' : webhookConfigured ? 'webhook' : null,
        githubConfigured: cfg.githubConfigured,
        githubTarget: `${cfg.githubOwner}/${cfg.githubRepo}@${cfg.githubBranch}`,
      },
      security: {
        usingPasswordHash: cfg.usingPasswordHash,
        usingPlaintextPasswordFallback: cfg.usingPlaintextPassword,
        usingExplicitSessionSecret: cfg.usingExplicitSessionSecret,
        csrfProtection: 'Origin + X-Admin-Action',
        cookieFlags: ['HttpOnly', 'SameSite=Lax', 'Path=/', ...(req.protocol === 'https' || req.headers['x-forwarded-proto'] === 'https' ? ['Secure'] : [])],
      },
      assets: {
        overridesBytes: overridesStat ? overridesStat.size : 0,
        resumePdfExists: Boolean(resumeStat),
        resumePdfBytes: resumeStat ? resumeStat.size : 0,
        certificateFilesCount: certFiles,
      },
    });
  });

  router.post('/login', verifyAdminCsrf, express.json({ limit: '16kb' }), (req, res) => {
    const cfg = resolveAdminConfig();
    if (!cfg.authConfigured) {
      return res.status(503).json({
        errorCode: 'ADMIN_NOT_CONFIGURED',
        message:
          'Admin login is running, but ADMIN_USERNAME and ADMIN_PASSWORD / ADMIN_PASSWORD_HASH are not configured in environment variables.',
        requiredEnvVars: ['ADMIN_USERNAME', 'ADMIN_PASSWORD (or ADMIN_PASSWORD_HASH)'],
      });
    }

    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    const rate = checkLoginLimit(clientIp);
    if (!rate.allowed) {
      res.setHeader('Retry-After', String(rate.retryAfterSec));
      return res.status(429).json({
        errorCode: 'RATE_LIMITED',
        message: `Too many failed login attempts. Please wait ${rate.retryAfterSec}s before retrying.`,
      });
    }

    const username = typeof req.body?.username === 'string' ? req.body.username.trim() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    const usernameMatch = crypto.timingSafeEqual(
      sha256Buffer(username.toLowerCase()),
      sha256Buffer(cfg.username.toLowerCase()),
    );
    const passwordMatch = verifyPassword(password, cfg);

    if (!usernameMatch || !passwordMatch) {
      recordLoginFail(clientIp);
      return res.status(401).json({
        errorCode: 'INVALID_CREDENTIALS',
        message: 'Invalid username or password.',
      });
    }

    clearLoginFail(clientIp);
    const token = signSessionToken(cfg.username, cfg.sessionSecret);
    setSessionCookie(res, req, token);
    return res.json({
      ok: true,
      username: cfg.username,
      githubConfigured: cfg.githubConfigured,
    });
  });

  router.post('/logout', verifyAdminCsrf, (req, res) => {
    setSessionCookie(res, req, '', 0);
    res.json({ ok: true });
  });

  router.get('/content', requireAdmin, async (req, res) => {
    const cfg = req.adminConfig;
    if (!cfg.githubConfigured) {
      return res.json({
        source: 'local',
        githubConfigured: false,
        overrides: readLocalOverrides(),
      });
    }

    try {
      const ghFile = await fetchGitHubFile(cfg, REPO_OVERRIDES_PATH);
      if (!ghFile.exists) {
        return res.json({
          source: 'github',
          githubConfigured: true,
          sha: null,
          overrides: readLocalOverrides(),
        });
      }
      const parsed = JSON.parse(ghFile.contentText || '{}');
      return res.json({
        source: 'github',
        githubConfigured: true,
        sha: ghFile.sha,
        overrides: parsed && typeof parsed === 'object' ? parsed : {},
      });
    } catch (err) {
      return res.status(502).json({
        errorCode: 'GITHUB_READ_ERROR',
        message: err?.message || 'Unable to load overrides from GitHub.',
      });
    }
  });

  router.put('/content', requireAdmin, verifyAdminCsrf, express.json({ limit: '512kb' }), async (req, res) => {
    const cfg = req.adminConfig;
    const overrides = req.body?.overrides;
    if (!overrides || typeof overrides !== 'object' || Array.isArray(overrides)) {
      return res.status(400).json({
        errorCode: 'INVALID_INPUT',
        message: 'Expected a valid overrides JSON object.',
      });
    }

    let sanitizedOverrides;
    try {
      sanitizedOverrides = deepSanitizeOverrides(overrides);
    } catch (validationErr) {
      return res.status(400).json({
        errorCode: 'INVALID_INPUT',
        message: validationErr?.message || 'Overrides payload failed safety validation.',
      });
    }

    if (!sanitizedOverrides || typeof sanitizedOverrides !== 'object') {
      return res.status(400).json({
        errorCode: 'INVALID_INPUT',
        message: 'Sanitized overrides payload is empty.',
      });
    }

    if (!cfg.githubConfigured) {
      return res.status(503).json({
        errorCode: 'GITHUB_NOT_CONFIGURED',
        message:
          'GITHUB_TOKEN is not configured yet. Add a GitHub Personal Access Token (Contents: Read & Write for Ajijars/Ajij-Portfolio) in Vercel Environment Variables to publish updates.',
        requiredEnvVars: ['GITHUB_TOKEN'],
      });
    }

    const rawCommitMessage =
      typeof req.body?.commitMessage === 'string' ? req.body.commitMessage.trim() : '';
    const commitMessage =
      rawCommitMessage.replace(/[\r\n\u0000-\u001F\u007F]/g, ' ').slice(0, 120) ||
      'chore(admin): update portfolio content via /admin';

    const nextPayload = {
      ...sanitizedOverrides,
      updatedAt: new Date().toISOString(),
    };

    const jsonString = `${JSON.stringify(nextPayload, null, 2)}\n`;
    const contentBase64 = Buffer.from(jsonString, 'utf8').toString('base64');

    try {
      const commit = await commitFileToGitHub(cfg, REPO_OVERRIDES_PATH, contentBase64, commitMessage);
      return res.json({
        ok: true,
        message: 'Committed portfolio changes to GitHub. Vercel will deploy the updated build automatically.',
        ...commit,
        overrides: nextPayload,
      });
    } catch (err) {
      return res.status(502).json({
        errorCode: 'GITHUB_COMMIT_ERROR',
        message: err?.message || 'Failed to commit updates to GitHub.',
      });
    }
  });

  router.post('/upload-resume', requireAdmin, verifyAdminCsrf, express.json({ limit: '4mb' }), async (req, res) => {
    const cfg = req.adminConfig;
    const rawBase64 = typeof req.body?.base64 === 'string' ? req.body.base64.trim() : '';
    const cleanedBase64 = rawBase64.replace(/^data:application\/pdf;base64,/i, '');
    if (!cleanedBase64) {
      return res.status(400).json({
        errorCode: 'INVALID_INPUT',
        message: 'Missing PDF base64 payload.',
      });
    }

    const pdfBuffer = decodeStrictBase64(cleanedBase64);
    if (!pdfBuffer) {
      return res.status(400).json({
        errorCode: 'INVALID_INPUT',
        message: 'Invalid base64 encoding.',
      });
    }

    if (pdfBuffer.length < 100 || pdfBuffer.length > 2.5 * 1024 * 1024) {
      return res.status(400).json({
        errorCode: 'INVALID_INPUT',
        message: 'PDF size must be between 100 bytes and 2.5 MB.',
      });
    }

    if (pdfBuffer.subarray(0, 5).toString('ascii') !== '%PDF-') {
      return res.status(400).json({
        errorCode: 'INVALID_INPUT',
        message: 'Uploaded file is not a valid PDF document.',
      });
    }

    if (!cfg.githubConfigured) {
      return res.status(503).json({
        errorCode: 'GITHUB_NOT_CONFIGURED',
        message:
          'GITHUB_TOKEN is not configured yet. Add GITHUB_TOKEN in Vercel Environment Variables to upload PDFs directly.',
      });
    }

    try {
      const commit = await commitFileToGitHub(
        cfg,
        REPO_RESUME_PDF_PATH,
        pdfBuffer.toString('base64'),
        'chore(admin): update resume PDF via /admin',
      );
      return res.json({
        ok: true,
        bytes: pdfBuffer.length,
        message: 'Resume PDF committed to GitHub. Vercel will publish it automatically.',
        ...commit,
      });
    } catch (err) {
      return res.status(502).json({
        errorCode: 'GITHUB_COMMIT_ERROR',
        message: err?.message || 'Failed to commit Resume PDF to GitHub.',
      });
    }
  });

  router.post('/upload-photo', requireAdmin, verifyAdminCsrf, express.json({ limit: '3mb' }), async (req, res) => {
    const cfg = req.adminConfig;
    const rawBase64 = typeof req.body?.base64 === 'string' ? req.body.base64.trim() : '';
    const cleanedBase64 = rawBase64.replace(/^data:image\/(jpeg|jpg|png|webp);base64,/i, '');
    if (!cleanedBase64) {
      return res.status(400).json({
        errorCode: 'INVALID_INPUT',
        message: 'Missing image base64 payload. Only JPEG, PNG, or WebP images are supported.',
      });
    }

    const imgBuffer = decodeStrictBase64(cleanedBase64);
    if (!imgBuffer) {
      return res.status(400).json({
        errorCode: 'INVALID_INPUT',
        message: 'Invalid base64 encoding.',
      });
    }

    if (imgBuffer.length < 100 || imgBuffer.length > 1.5 * 1024 * 1024) {
      return res.status(400).json({
        errorCode: 'INVALID_INPUT',
        message: 'Profile photo binary size must be between 100 bytes and 1.5 MB.',
      });
    }

    const detected = detectImageType(imgBuffer);
    if (!detected) {
      return res.status(400).json({
        errorCode: 'INVALID_INPUT',
        message: 'Unsupported or corrupted image signature. Upload a genuine JPEG, PNG, or WebP file.',
      });
    }

    if (!cfg.githubConfigured) {
      return res.status(503).json({
        errorCode: 'GITHUB_NOT_CONFIGURED',
        message:
          'GITHUB_TOKEN is not configured yet. Add GITHUB_TOKEN in Vercel Environment Variables to upload a profile photo directly.',
      });
    }

    const repoPath = `${REPO_PHOTO_PREFIX}.${detected.ext}`;
    const cacheTag = Date.now();
    const avatarUrl = `/assets/ajij-portrait.${detected.ext}?v=${cacheTag}`;

    try {
      const commit = await commitFileToGitHub(
        cfg,
        repoPath,
        imgBuffer.toString('base64'),
        'chore(admin): update profile portrait via /admin',
      );
      return res.json({
        ok: true,
        avatarUrl,
        mime: detected.mime,
        bytes: imgBuffer.length,
        message: 'Profile portrait committed to GitHub. Publish overrides to activate the new cache-busted photo URL.',
        ...commit,
      });
    } catch (err) {
      return res.status(502).json({
        errorCode: 'GITHUB_COMMIT_ERROR',
        message: err?.message || 'Failed to commit profile portrait to GitHub.',
      });
    }
  });

  router.delete('/photo', requireAdmin, verifyAdminCsrf, async (req, res) => {
    const cfg = req.adminConfig;
    if (!cfg.githubConfigured) {
      return res.status(503).json({
        errorCode: 'GITHUB_NOT_CONFIGURED',
        message: 'GITHUB_TOKEN is not configured yet.',
      });
    }

    try {
      const results = [];
      for (const ext of ['jpg', 'png', 'webp']) {
        const resDel = await deleteGitHubFileIfExists(
          cfg,
          `${REPO_PHOTO_PREFIX}.${ext}`,
          `chore(admin): remove profile portrait (${ext}) via /admin`,
        );
        if (resDel.deleted) results.push(ext);
      }
      return res.json({
        ok: true,
        deletedVariants: results,
        message:
          results.length > 0
            ? 'Removed portrait asset(s) from GitHub. Save overrides with empty avatar URL to switch back to abstract portrait art.'
            : 'No uploaded portrait file existed in GitHub.',
      });
    } catch (err) {
      return res.status(502).json({
        errorCode: 'GITHUB_COMMIT_ERROR',
        message: err?.message || 'Failed to delete portrait file from GitHub.',
      });
    }
  });

  router.post('/upload-certificate', requireAdmin, verifyAdminCsrf, express.json({ limit: '4mb' }), async (req, res) => {
    const cfg = req.adminConfig;
    const rawName = typeof req.body?.fileName === 'string' ? req.body.fileName.trim() : '';
    const baseName = path
      .basename(rawName)
      .replace(/\.[^.]+$/, '')
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 64);
    const safeSlug = baseName || `certificate-${Date.now().toString(36)}`;

    const rawBase64 = typeof req.body?.base64 === 'string' ? req.body.base64.trim() : '';
    const cleanedBase64 = rawBase64.replace(
      /^data:(image\/(jpeg|jpg|png|webp)|application\/pdf);base64,/i,
      '',
    );
    if (!cleanedBase64) {
      return res.status(400).json({
        errorCode: 'INVALID_INPUT',
        message: 'Missing certificate base64 payload.',
      });
    }

    const fileBuffer = decodeStrictBase64(cleanedBase64);
    if (!fileBuffer) {
      return res.status(400).json({
        errorCode: 'INVALID_INPUT',
        message: 'Invalid base64 encoding.',
      });
    }

    if (fileBuffer.length < 100 || fileBuffer.length > 2 * 1024 * 1024) {
      return res.status(400).json({
        errorCode: 'INVALID_INPUT',
        message: 'Certificate size must be between 100 bytes and 2 MB.',
      });
    }

    const isPdf = fileBuffer.subarray(0, 5).toString('ascii') === '%PDF-';
    const imgType = isPdf ? null : detectImageType(fileBuffer);
    if (!isPdf && !imgType) {
      return res.status(400).json({
        errorCode: 'INVALID_INPUT',
        message: 'Invalid certificate file signature. Only PDF, JPEG, PNG, or WebP are accepted.',
      });
    }

    if (!cfg.githubConfigured) {
      return res.status(503).json({
        errorCode: 'GITHUB_NOT_CONFIGURED',
        message: 'GITHUB_TOKEN is not configured yet. Add GITHUB_TOKEN in Vercel Environment Variables to upload certificates.',
      });
    }

    const ext = isPdf ? 'pdf' : imgType.ext;
    const repoPath = `${REPO_CERTIFICATES_DIR}/${safeSlug}.${ext}`;
    const publicPath = `/certificates/${safeSlug}.${ext}`;

    try {
      const commit = await commitFileToGitHub(
        cfg,
        repoPath,
        fileBuffer.toString('base64'),
        `chore(admin): upload certificate asset ${safeSlug}.${ext} via /admin`,
      );
      return res.json({
        ok: true,
        filePath: publicPath,
        fileType: isPdf ? 'pdf' : 'image',
        bytes: fileBuffer.length,
        message: 'Certificate uploaded to GitHub. Save & Publish overrides to link it.',
        ...commit,
      });
    } catch (err) {
      return res.status(502).json({
        errorCode: 'GITHUB_COMMIT_ERROR',
        message: err?.message || 'Failed to upload certificate asset to GitHub.',
      });
    }
  });

  return router;
}
