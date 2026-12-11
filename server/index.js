import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildLlmsFullTxt,
  buildLlmsTxt,
  buildSystemPrompt,
  getSitemapProjectSlugs,
} from './knowledgeBase.js';
import { createAdminRouter } from './adminRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.set('trust proxy', 1);
const PORT = Number(process.env.PORT || 3001);
const HOST = process.env.HOST || (process.env.NODE_ENV === 'production' ? '0.0.0.0' : '127.0.0.1');
const REQUEST_TIMEOUT_MS = 25_000;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 20;
const MAX_TRACKED_KEYS = 2000;

const ipBuckets = new Map();
const contactIpBuckets = new Map();
const recentContactHashes = new Map();
const CONTACT_RATE_WINDOW_MS = 15 * 60_000;
const CONTACT_RATE_MAX = 10;
const CONTACT_DEDUPE_WINDOW_MS = 60_000;

function pruneTimestampBucketMap(map, windowMs, now) {
  for (const [key, timestamps] of map.entries()) {
    const active = timestamps.filter((ts) => now - ts < windowMs);
    if (active.length === 0) {
      map.delete(key);
    } else if (active.length !== timestamps.length) {
      map.set(key, active);
    }
  }
  while (map.size > MAX_TRACKED_KEYS) {
    const oldest = map.keys().next().value;
    if (!oldest) break;
    map.delete(oldest);
  }
}

// Security headers
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', req.path.startsWith('/api') ? 'DENY' : 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('X-DNS-Prefetch-Control', 'off');
  next();
});

// Mount /api/admin before global 32kb parser so /api/admin/content & PDF upload enforce tailored limits
app.use('/api/admin', createAdminRouter());

app.use(express.json({ limit: '32kb' }));

function parseSafeHttpUrl(rawUrl) {
  if (typeof rawUrl !== 'string' || !rawUrl.trim()) return null;
  try {
    const parsed = new URL(rawUrl.trim());
    if ((parsed.protocol === 'http:' || parsed.protocol === 'https:') && parsed.hostname) {
      return parsed.toString();
    }
  } catch {
    return null;
  }
  return null;
}

function resolveProviderConfig() {
  const explicitProvider = (process.env.AI_PROVIDER || '').toLowerCase().trim();
  const geminiKey = (process.env.GEMINI_API_KEY || '').trim();
  const openAiKey = (process.env.OPENAI_API_KEY || '').trim();
  const provider = explicitProvider || (geminiKey ? 'gemini' : openAiKey ? 'openai' : 'gemini');

  if (provider === 'gemini') {
    const apiKey = geminiKey;
    const model = (process.env.GEMINI_MODEL || 'gemini-2.5-flash').trim();
    return {
      configured: Boolean(apiKey),
      provider: 'gemini',
      model,
      apiKey,
      requiredEnvVars: ['AI_PROVIDER=gemini', 'GEMINI_API_KEY'],
    };
  }

  const apiKey = openAiKey;
  const baseUrl = (
    process.env.OPENAI_BASE_URL ||
    (provider === 'groq' ? 'https://api.groq.com/openai/v1' : 'https://api.openai.com/v1')
  )
    .trim()
    .replace(/\/+$/, '');
  const model = (
    process.env.OPENAI_MODEL ||
    (provider === 'groq' ? 'llama-3.3-70b-versatile' : 'gpt-4o-mini')
  ).trim();

  return {
    configured: Boolean(apiKey),
    provider,
    model,
    baseUrl,
    apiKey,
    requiredEnvVars: [`AI_PROVIDER=${provider}`, 'OPENAI_API_KEY'],
  };
}

function checkRateLimit(ip) {
  const now = Date.now();
  pruneTimestampBucketMap(ipBuckets, RATE_LIMIT_WINDOW_MS, now);
  const entries = (ipBuckets.get(ip) || []).filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
  if (entries.length >= RATE_LIMIT_MAX_REQUESTS) {
    const retryAfterSec = Math.ceil((RATE_LIMIT_WINDOW_MS - (now - entries[0])) / 1000);
    return { allowed: false, retryAfterSec };
  }
  entries.push(now);
  ipBuckets.set(ip, entries);
  return { allowed: true, retryAfterSec: 0 };
}

function validateChatPayload(body) {
  if (!body || typeof body !== 'object') {
    return { ok: false, error: 'Invalid JSON request body.' };
  }
  const message = typeof body.message === 'string' ? body.message.trim() : '';
  if (!message) {
    return { ok: false, error: 'Message cannot be empty.' };
  }
  if (message.length > 1200) {
    return { ok: false, error: 'Message exceeds 1200 character limit.' };
  }

  const rawHistory = Array.isArray(body.history) ? body.history.slice(-10) : [];
  const history = [];
  for (const item of rawHistory) {
    if (
      item &&
      typeof item === 'object' &&
      (item.role === 'user' || item.role === 'assistant') &&
      typeof item.content === 'string'
    ) {
      const content = item.content.trim().slice(0, 2000);
      if (content) history.push({ role: item.role, content });
    }
  }

  return { ok: true, message, history };
}

function beginSseStream(res) {
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders?.();
}

function writeSseEvent(res, payload) {
  res.write(`data: ${JSON.stringify(payload)}\n\n`);
}

function resolveContactTransport() {
  const resendKey = (process.env.RESEND_API_KEY || '').trim();
  const receiverEmail = (process.env.CONTACT_RECEIVER_EMAIL || '').trim();
  const fromEmail = (
    process.env.CONTACT_FROM_EMAIL || 'Portfolio Contact <onboarding@resend.dev>'
  ).trim();
  const webhookUrl = (process.env.CONTACT_WEBHOOK_URL || '').trim();

  if (resendKey && receiverEmail) {
    return {
      configured: true,
      transport: 'resend',
      resendKey,
      receiverEmail,
      fromEmail,
      requiredEnvVars: ['RESEND_API_KEY', 'CONTACT_RECEIVER_EMAIL'],
    };
  }

  const validatedWebhookUrl = parseSafeHttpUrl(webhookUrl);
  if (validatedWebhookUrl) {
    return {
      configured: true,
      transport: 'webhook',
      webhookUrl: validatedWebhookUrl,
      requiredEnvVars: ['CONTACT_WEBHOOK_URL'],
    };
  }

  return {
    configured: false,
    transport: null,
    requiredEnvVars: ['RESEND_API_KEY + CONTACT_RECEIVER_EMAIL', 'or CONTACT_WEBHOOK_URL'],
  };
}

function sanitizeContactField(value, maxLen) {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/[<>]/g, '')
    .trim()
    .slice(0, maxLen);
}

const VALID_INQUIRY_TYPES = new Set([
  'General Inquiry',
  'Internship Opportunity',
  'Collaboration',
  'Project Discussion',
  'Other',
]);

function validateContactPayload(body) {
  if (!body || typeof body !== 'object') {
    return { ok: false, error: 'Invalid request payload.' };
  }

  const fullName = sanitizeContactField(body.fullName, 100);
  const email = sanitizeContactField(body.email, 160);
  const subject = sanitizeContactField(body.subject, 160);
  const message = sanitizeContactField(body.message, 3000);
  const rawType = sanitizeContactField(body.inquiryType || 'General Inquiry', 40);
  const inquiryType = VALID_INQUIRY_TYPES.has(rawType) ? rawType : 'General Inquiry';

  if (fullName.length < 2) {
    return { ok: false, field: 'fullName', error: 'Please enter your full name (at least 2 characters).' };
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!emailRegex.test(email)) {
    return { ok: false, field: 'email', error: 'Please enter a valid email address.' };
  }
  if (subject.length < 3) {
    return { ok: false, field: 'subject', error: 'Please enter a subject (at least 3 characters).' };
  }
  if (message.length < 10) {
    return { ok: false, field: 'message', error: 'Please enter a message of at least 10 characters.' };
  }

  return { ok: true, data: { fullName, email, inquiryType, subject, message } };
}

function checkContactRateLimit(ip) {
  const now = Date.now();
  pruneTimestampBucketMap(contactIpBuckets, CONTACT_RATE_WINDOW_MS, now);
  const entries = (contactIpBuckets.get(ip) || []).filter(
    (ts) => now - ts < CONTACT_RATE_WINDOW_MS,
  );
  if (entries.length >= CONTACT_RATE_MAX) {
    const retryAfterSec = Math.ceil((CONTACT_RATE_WINDOW_MS - (now - entries[0])) / 1000);
    return { allowed: false, retryAfterSec };
  }
  entries.push(now);
  contactIpBuckets.set(ip, entries);
  return { allowed: true, retryAfterSec: 0 };
}

// Public contact form delivery status (exposes ZERO secrets)
app.get('/api/contact/status', (_, res) => {
  const cfg = resolveContactTransport();
  res.json({
    configured: cfg.configured,
    transport: cfg.transport,
    requiredEnvVars: cfg.requiredEnvVars,
  });
});

app.post('/api/contact', async (req, res) => {
  const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
  const rate = checkContactRateLimit(clientIp);
  if (!rate.allowed) {
    res.setHeader('Retry-After', String(rate.retryAfterSec));
    return res.status(429).json({
      errorCode: 'RATE_LIMITED',
      message: `Too many contact submissions. Please wait ${rate.retryAfterSec}s before trying again.`,
    });
  }

  const validation = validateContactPayload(req.body);
  if (!validation.ok) {
    return res.status(400).json({
      errorCode: 'INVALID_INPUT',
      field: validation.field,
      message: validation.error,
    });
  }

  // Prevent accidental duplicate submissions within 60 seconds
  const { fullName, email, inquiryType, subject, message } = validation.data;
  const dedupeKey = `${email.toLowerCase()}::${subject}::${message.slice(0, 120)}`;
  const now = Date.now();
  for (const [k, ts] of recentContactHashes.entries()) {
    if (now - ts >= CONTACT_DEDUPE_WINDOW_MS) recentContactHashes.delete(k);
  }
  const lastSubmittedAt = recentContactHashes.get(dedupeKey);
  if (lastSubmittedAt && now - lastSubmittedAt < CONTACT_DEDUPE_WINDOW_MS) {
    return res.status(409).json({
      errorCode: 'DUPLICATE_SUBMISSION',
      message: 'This message was already submitted a moment ago.',
    });
  }

  const transport = resolveContactTransport();
  if (!transport.configured) {
    return res.status(503).json({
      errorCode: 'CONTACT_NOT_CONFIGURED',
      message:
        'Contact form backend is running, but no email or webhook delivery credentials are configured in `.env` yet.',
      requiredEnvVars: transport.requiredEnvVars,
    });
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15_000);

  try {
    if (transport.transport === 'resend') {
      const upstream = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${transport.resendKey}`,
        },
        body: JSON.stringify({
          from: transport.fromEmail,
          to: [transport.receiverEmail],
          reply_to: email,
          subject: `[Portfolio • ${inquiryType}] ${subject}`,
          text: `Name: ${fullName}\nEmail: ${email}\nInquiry Type: ${inquiryType}\nSubject: ${subject}\n\nMessage:\n${message}`,
        }),
        signal: controller.signal,
      });

      if (!upstream.ok) {
        return res.status(502).json({
          errorCode: 'DELIVERY_FAILED',
          message: 'Email provider could not deliver your message right now.',
        });
      }
    } else if (transport.transport === 'webhook') {
      const upstream = await fetch(transport.webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          fullName,
          email,
          inquiryType,
          subject,
          message,
          submittedAt: new Date().toISOString(),
        }),
        signal: controller.signal,
      });

      if (!upstream.ok) {
        return res.status(502).json({
          errorCode: 'DELIVERY_FAILED',
          message: 'Configured form endpoint rejected or failed to process the submission.',
        });
      }
    }

    recentContactHashes.delete(dedupeKey);
    recentContactHashes.set(dedupeKey, now);
    while (recentContactHashes.size > MAX_TRACKED_KEYS) {
      const oldestKey = recentContactHashes.keys().next().value;
      if (!oldestKey) break;
      recentContactHashes.delete(oldestKey);
    }
    return res.status(200).json({
      ok: true,
      message: 'Your message has been delivered successfully.',
    });
  } catch (err) {
    if (err?.name === 'AbortError') {
      return res.status(504).json({
        errorCode: 'TIMEOUT',
        message: 'The contact delivery request timed out. Please try again.',
      });
    }
    return res.status(500).json({
      errorCode: 'INTERNAL_ERROR',
      message: 'Unexpected server error while sending your message.',
    });
  } finally {
    clearTimeout(timeout);
  }
});

// Public provider readiness endpoint (exposes ZERO secret keys)
app.get('/api/ai/status', (_, res) => {
  const cfg = resolveProviderConfig();
  res.json({
    configured: cfg.configured,
    provider: cfg.configured ? cfg.provider : null,
    model: cfg.configured ? cfg.model : null,
    requiredEnvVars: cfg.requiredEnvVars,
  });
});

app.post('/api/ai/chat', async (req, res) => {
  const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
  const rate = checkRateLimit(clientIp);
  if (!rate.allowed) {
    res.setHeader('Retry-After', String(rate.retryAfterSec));
    return res.status(429).json({
      errorCode: 'RATE_LIMITED',
      message: `Too many requests. Please wait ${rate.retryAfterSec}s before trying again.`,
    });
  }

  const validation = validateChatPayload(req.body);
  if (!validation.ok) {
    return res.status(400).json({
      errorCode: 'INVALID_INPUT',
      message: validation.error,
    });
  }

  const cfg = resolveProviderConfig();
  if (!cfg.configured) {
    return res.status(503).json({
      errorCode: 'AI_NOT_CONFIGURED',
      message:
        'AI assistant backend is running, but no LLM API credentials are configured in environment variables yet.',
      requiredEnvVars: cfg.requiredEnvVars,
    });
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  res.on('close', () => {
    if (!res.writableEnded) controller.abort();
  });

  try {
    const systemPrompt = buildSystemPrompt();

    if (cfg.provider === 'gemini') {
      const contents = [
        ...validation.history.map((m) => ({
          role: m.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: m.content }],
        })),
        { role: 'user', parts: [{ text: validation.message }] },
      ];

      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        cfg.model,
      )}:streamGenerateContent?alt=sse`;

      const upstream = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': cfg.apiKey,
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents,
          generationConfig: {
            temperature: 0.35,
            maxOutputTokens: 800,
          },
        }),
        signal: controller.signal,
      });

      if (!upstream.ok || !upstream.body) {
        const status = upstream.status === 429 ? 429 : 502;
        return res.status(status).json({
          errorCode: 'UPSTREAM_ERROR',
          message: 'The configured Gemini service could not complete the request right now.',
        });
      }

      beginSseStream(res);

      const reader = upstream.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed.startsWith('data:')) continue;
          const jsonStr = trimmed.slice(5).trim();
          if (!jsonStr || jsonStr === '[DONE]') continue;
          try {
            const parsed = JSON.parse(jsonStr);
            const delta = parsed?.candidates?.[0]?.content?.parts?.[0]?.text || '';
            if (delta) writeSseEvent(res, { delta });
          } catch {
            // ignore partial JSON chunks
          }
        }
      }

      writeSseEvent(res, { done: true });
      return res.end();
    }

    // OpenAI / Groq compatible SSE streaming
    const upstream = await fetch(`${cfg.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${cfg.apiKey}`,
      },
      body: JSON.stringify({
        model: cfg.model,
        stream: true,
        temperature: 0.35,
        max_tokens: 800,
        messages: [
          { role: 'system', content: systemPrompt },
          ...validation.history,
          { role: 'user', content: validation.message },
        ],
      }),
      signal: controller.signal,
    });

    if (!upstream.ok || !upstream.body) {
      const status = upstream.status === 429 ? 429 : 502;
      return res.status(status).json({
        errorCode: 'UPSTREAM_ERROR',
        message: `The configured ${cfg.provider} provider could not complete the request right now.`,
      });
    }

    beginSseStream(res);

    const reader = upstream.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed.startsWith('data:')) continue;
        const payload = trimmed.slice(5).trim();
        if (!payload) continue;
        if (payload === '[DONE]') {
          writeSseEvent(res, { done: true });
          return res.end();
        }
        try {
          const parsed = JSON.parse(payload);
          const delta = parsed?.choices?.[0]?.delta?.content || '';
          if (delta) writeSseEvent(res, { delta });
        } catch {
          // ignore malformed line
        }
      }
    }

    writeSseEvent(res, { done: true });
    return res.end();
  } catch (err) {
    if (err?.name === 'AbortError') {
      if (!res.headersSent) {
        return res.status(504).json({
          errorCode: 'TIMEOUT',
          message: 'The AI provider took too long to respond. Please try again.',
        });
      }
      return res.end();
    }
    if (!res.headersSent) {
      return res.status(500).json({
        errorCode: 'INTERNAL_ERROR',
        message: 'Unexpected server error while processing your request.',
      });
    }
    return res.end();
  } finally {
    clearTimeout(timeout);
  }
});

app.get('/api/health', (_, res) => {
  const ai = resolveProviderConfig();
  const contact = resolveContactTransport();
  res.json({
    ok: true,
    status: 'healthy',
    aiConfigured: ai.configured,
    contactConfigured: contact.configured,
    timestamp: new Date().toISOString(),
  });
});

function escapeXml(text) {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

async function resolveSitemapLastmodState() {
  const perRoute = {};
  let fallback = '';
  try {
    const manifestUrl = new URL('./sitemapLastmod.json', import.meta.url);
    const parsedManifest = JSON.parse(fs.readFileSync(manifestUrl, 'utf8'));
    if (parsedManifest && parsedManifest.routes && typeof parsedManifest.routes === 'object') {
      for (const [k, v] of Object.entries(parsedManifest.routes)) {
        if (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v)) {
          perRoute[k] = v;
        }
      }
    }
  } catch {
    // ignore if sitemapLastmod.json not generated yet
  }

  let overridesDate = '';
  try {
    const minValidTs = Date.UTC(2025, 0, 1);
    const candidates = [];
    try {
      const overridesUrl = new URL('../src/data/overrides.json', import.meta.url);
      const raw = fs.readFileSync(overridesUrl, 'utf8');
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.updatedAt === 'string') {
        const ts = Date.parse(parsed.updatedAt);
        if (Number.isFinite(ts) && ts > minValidTs) candidates.push(ts);
      }
      const ovMtime = fs.statSync(overridesUrl).mtimeMs;
      if (Number.isFinite(ovMtime) && ovMtime > minValidTs) candidates.push(ovMtime);
    } catch {
      // ignore if overrides.json is missing
    }
    try {
      const serverMtime = fs.statSync(new URL(import.meta.url)).mtimeMs;
      if (Number.isFinite(serverMtime) && serverMtime > minValidTs) candidates.push(serverMtime);
    } catch {
      // ignore
    }
    if (candidates.length > 0) {
      overridesDate = new Date(Math.max(...candidates)).toISOString().slice(0, 10);
    }
  } catch {
    // omit cleanly if unreadable
  }

  fallback = overridesDate;
  return { perRoute, fallback };
}

function resolveRequestOrigin(req) {
  const rawHost = String(req.get('host') || 'localhost').replace(/[^a-zA-Z0-9.:-]/g, '');
  const isLocalHost = /^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(rawHost);
  const configuredOrigin = String(process.env.SITE_URL || process.env.VITE_SITE_URL || '')
    .trim()
    .replace(/\/+$/, '');
  if (!isLocalHost && /^https?:\/\//i.test(configuredOrigin)) {
    return configuredOrigin;
  }
  return `${req.protocol === 'https' ? 'https' : 'http'}://${rawHost}`;
}

// Support dynamic IndexNow verification via INDEXNOW_KEY env var in addition to static public/<key>.txt
app.use((req, res, next) => {
  const idxKey = String(process.env.INDEXNOW_KEY || '').trim();
  if (idxKey && /^[a-f0-9-]{8,128}$/i.test(idxKey) && req.method === 'GET' && req.path === `/${idxKey}.txt`) {
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    return res.send(idxKey);
  }
  next();
});

// Dynamic LLM discovery documents grounded in effective verified portfolio knowledge base
app.get('/llms.txt', (req, res) => {
  const origin = resolveRequestOrigin(req);
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=3600');
  res.send(buildLlmsTxt(origin));
});

app.get('/llms-full.txt', (req, res) => {
  const origin = resolveRequestOrigin(req);
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=3600');
  res.send(buildLlmsFullTxt(origin));
});

// Dynamic XML sitemap using sanitized request origin (zero fabricated domains)
app.get('/sitemap.xml', async (req, res) => {
  const origin = resolveRequestOrigin(req);
  const { perRoute, fallback } = await resolveSitemapLastmodState();
  const pickLastmodXml = (routePath) => {
    const val = perRoute[routePath] || fallback;
    return val ? `\n    <lastmod>${escapeXml(val)}</lastmod>` : '';
  };
  const projectEntries = getSitemapProjectSlugs().map((slug) => ({
    path: `/projects/${encodeURIComponent(slug)}`,
    changefreq: 'monthly',
    priority: '0.8',
  }));
  const entries = [
    { path: '/', changefreq: 'weekly', priority: '1.0' },
    { path: '/about', changefreq: 'monthly', priority: '0.8' },
    { path: '/projects', changefreq: 'weekly', priority: '0.9' },
    ...projectEntries,
    { path: '/skills', changefreq: 'monthly', priority: '0.8' },
    { path: '/skills/achievements', changefreq: 'monthly', priority: '0.8' },
    { path: '/education', changefreq: 'monthly', priority: '0.8' },
    { path: '/experience', changefreq: 'monthly', priority: '0.8' },
    { path: '/journey', changefreq: 'monthly', priority: '0.8' },
    { path: '/ask-ai', changefreq: 'monthly', priority: '0.7' },
    { path: '/contact', changefreq: 'monthly', priority: '0.7' },
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries
    .map(
      (entry) =>
        `  <url>\n    <loc>${escapeXml(`${origin}${entry.path}`)}</loc>${pickLastmodXml(entry.path)}\n    <changefreq>${entry.changefreq}</changefreq>\n    <priority>${entry.priority}</priority>\n  </url>`,
    )
    .join('\n')}\n</urlset>`;
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=3600');
  res.send(xml);
});

// JSON 404 handler for unmapped /api/* routes so they never fall through to SPA HTML
app.use('/api', (_, res) => {
  res.status(404).json({
    errorCode: 'NOT_FOUND',
    message: 'Requested API endpoint does not exist.',
  });
});

// Serve static production build outside Vercel (Vercel CDN serves dist/ and handles SPA rewrites)
if (process.env.NODE_ENV === 'production' && !process.env.VERCEL) {
  const distDir = path.resolve(__dirname, '../dist');
  app.use(
    '/assets',
    express.static(path.join(distDir, 'assets'), {
      maxAge: '1y',
      immutable: true,
    }),
  );
  app.use(
    express.static(distDir, {
      index: false,
      maxAge: '1h',
    }),
  );
  app.get('*', (req, res) => {
    res.setHeader('Cache-Control', 'no-cache');
    const cleanPath = req.path.length > 1 ? req.path.replace(/\/+$/, '') : '/';
    if (cleanPath === '/admin' || cleanPath.startsWith('/admin/')) {
      res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    }
    if (cleanPath !== '/') {
      const seoCandidate = path.resolve(distDir, '_seo', `${cleanPath.slice(1)}.html`);
      const seoRoot = path.resolve(distDir, '_seo');
      if (seoCandidate.startsWith(`${seoRoot}${path.sep}`) && fs.existsSync(seoCandidate)) {
        return res.sendFile(seoCandidate);
      }
    }
    return res.sendFile(path.join(distDir, 'index.html'));
  });
}

if (process.argv[1] === __filename) {
  app.listen(PORT, HOST, () => {
    const cfg = resolveProviderConfig();
    console.log(
      `[Portfolio API] Listening on http://${HOST}:${PORT} | AI configured: ${cfg.configured} (${cfg.provider})`,
    );
  });
}

export { app };
