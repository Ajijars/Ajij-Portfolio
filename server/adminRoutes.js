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

const SESSION_COOKIE_NAME = 'ajij_admin_session';
const SESSION_TTL_MS = 24 * 60 * 60 * 1000;
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_MAX_FAILS = 5;
const loginFailBuckets = new Map();

function resolveAdminConfig() {
  const username = (process.env.ADMIN_USERNAME || '').trim();
  const passwordHash = (process.env.ADMIN_PASSWORD_HASH || '').trim();
  const plainPassword = (process.env.ADMIN_PASSWORD || '').trim();
  const githubToken = (process.env.GITHUB_TOKEN || '').trim();
  const githubOwner = (process.env.GITHUB_OWNER || 'Ajijars').trim();
  const githubRepo = (process.env.GITHUB_REPO || 'Ajij-Portfolio').trim();
  const githubBranch = (process.env.GITHUB_BRANCH || 'main').trim();

  const authConfigured = Boolean(username && (passwordHash || plainPassword));
  const githubConfigured = Boolean(githubToken && githubOwner && githubRepo);

  const explicitSecret = (process.env.ADMIN_SESSION_SECRET || '').trim();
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
  const cookies = {};
  if (!cookieHeader || typeof cookieHeader !== 'string') return cookies;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) cookies[key] = decodeURIComponent(val);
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

function checkLoginLimit(ip) {
  const now = Date.now();
  const entries = (loginFailBuckets.get(ip) || []).filter((ts) => now - ts < LOGIN_WINDOW_MS);
  if (entries.length >= LOGIN_MAX_FAILS) {
    const retryAfterSec = Math.ceil((LOGIN_WINDOW_MS - (now - entries[0])) / 1000);
    return { allowed: false, retryAfterSec };
  }
  return { allowed: true, retryAfterSec: 0 };
}

function recordLoginFail(ip) {
  const now = Date.now();
  const entries = (loginFailBuckets.get(ip) || []).filter((ts) => now - ts < LOGIN_WINDOW_MS);
  entries.push(now);
  loginFailBuckets.set(ip, entries);
}

function clearLoginFail(ip) {
  loginFailBuckets.delete(ip);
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
    const errText = await res.text().catch(() => '');
    throw new Error(`GitHub read failed (${res.status}): ${errText.slice(0, 200)}`);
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
      const errBody = await res.json().catch(() => ({}));
      throw new Error(errBody.message || `GitHub commit failed (${res.status})`);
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

  router.post('/login', express.json({ limit: '16kb' }), (req, res) => {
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

  router.post('/logout', (req, res) => {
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

  router.put('/content', requireAdmin, express.json({ limit: '256kb' }), async (req, res) => {
    const cfg = req.adminConfig;
    if (!cfg.githubConfigured) {
      return res.status(503).json({
        errorCode: 'GITHUB_NOT_CONFIGURED',
        message:
          'GITHUB_TOKEN is not configured yet. Add a GitHub Personal Access Token (Contents: Read & Write for Ajijars/Ajij-Portfolio) in Vercel Environment Variables to publish updates.',
        requiredEnvVars: ['GITHUB_TOKEN'],
      });
    }

    const overrides = req.body?.overrides;
    if (!overrides || typeof overrides !== 'object' || Array.isArray(overrides)) {
      return res.status(400).json({
        errorCode: 'INVALID_INPUT',
        message: 'Expected a valid overrides JSON object.',
      });
    }

    const rawCommitMessage =
      typeof req.body?.commitMessage === 'string' ? req.body.commitMessage.trim() : '';
    const commitMessage =
      rawCommitMessage.slice(0, 120) || 'chore(admin): update portfolio content via /admin';

    const nextPayload = {
      ...overrides,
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

  router.post('/upload-resume', requireAdmin, express.json({ limit: '4mb' }), async (req, res) => {
    const cfg = req.adminConfig;
    if (!cfg.githubConfigured) {
      return res.status(503).json({
        errorCode: 'GITHUB_NOT_CONFIGURED',
        message:
          'GITHUB_TOKEN is not configured yet. Add GITHUB_TOKEN in Vercel Environment Variables to upload PDFs directly.',
      });
    }

    const rawBase64 = typeof req.body?.base64 === 'string' ? req.body.base64.trim() : '';
    const cleanedBase64 = rawBase64.replace(/^data:application\/pdf;base64,/i, '');
    if (!cleanedBase64) {
      return res.status(400).json({
        errorCode: 'INVALID_INPUT',
        message: 'Missing PDF base64 payload.',
      });
    }

    let pdfBuffer;
    try {
      pdfBuffer = Buffer.from(cleanedBase64, 'base64');
    } catch {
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

  return router;
}
