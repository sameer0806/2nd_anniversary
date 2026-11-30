import 'dotenv/config';
import crypto from 'node:crypto';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import express from 'express';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import jwt from 'jsonwebtoken';
import rateLimit from 'express-rate-limit';
import { letter, highlights } from './letter.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const { LETTER_PASSWORD, SESSION_SECRET } = process.env;
const isProd = process.env.NODE_ENV === 'production';
const PORT = process.env.PORT || 5000;

if (!LETTER_PASSWORD || !SESSION_SECRET) {
  console.error('Missing LETTER_PASSWORD or SESSION_SECRET. Copy .env.example to server/.env and fill both in.');
  process.exit(1);
}

const COOKIE_NAME = 'letter_session';
const SESSION_HOURS = 12;

// Constant-time comparison. Hashing first equalises lengths so timingSafeEqual never throws.
const sha = (v) => crypto.createHash('sha256').update(String(v)).digest();
const passwordMatches = (attempt) =>
  crypto.timingSafeEqual(sha(attempt.trim().toLowerCase()), sha(LETTER_PASSWORD.trim().toLowerCase()));

const app = express();
app.set('trust proxy', 1); // correct client IPs behind Render/Railway/Fly proxies
app.disable('x-powered-by');
app.use(
  helmet({
    contentSecurityPolicy: {
      useDefaults: true,
      directives: {
        // Google Drive thumbnails / usercontent for memory photos
        'img-src': ["'self'", 'data:', 'blob:', 'https://drive.google.com', 'https://*.googleusercontent.com', 'https://lh3.googleusercontent.com'],
        'font-src': ["'self'", 'https://fonts.gstatic.com', 'data:'],
        'style-src': ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        'worker-src': ["'self'", 'blob:'],
        'connect-src': ["'self'"],
      },
    },
    crossOriginEmbedderPolicy: false,
  })
);
app.use(express.json({ limit: '1kb' }));
app.use(cookieParser());

// Brute-force protection: 8 attempts per 15 min per IP. Successful unlocks don't count.
const unlockLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 8,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: { ok: false, error: 'too_many_attempts', message: 'Too many tries. Please wait a little while and try again.' },
});

const requireAuth = (req, res, next) => {
  const token = req.cookies[COOKIE_NAME];
  if (!token) return res.status(401).json({ ok: false, error: 'unauthorized' });
  try {
    jwt.verify(token, SESSION_SECRET, { algorithms: ['HS256'] });
    next();
  } catch {
    res.clearCookie(COOKIE_NAME);
    res.status(401).json({ ok: false, error: 'unauthorized' });
  }
};

app.post('/api/unlock', unlockLimiter, (req, res) => {
  const { password } = req.body || {};
  if (typeof password !== 'string' || password.length === 0 || password.length > 200) {
    return res.status(400).json({ ok: false, error: 'invalid', message: 'Please enter the password.' });
  }
  if (!passwordMatches(password)) {
    return res.status(401).json({ ok: false, error: 'wrong_password', message: "That's not quite it. Try again?" });
  }
  const token = jwt.sign({ sub: 'letter' }, SESSION_SECRET, { algorithm: 'HS256', expiresIn: `${SESSION_HOURS}h` });
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    secure: isProd,
    sameSite: 'strict',
    maxAge: SESSION_HOURS * 3600 * 1000,
    path: '/',
  });
  res.json({ ok: true });
});

// Lets the client skip the password screen if the session is still valid. Reveals nothing else.
app.get('/api/session', (req, res) => {
  try {
    jwt.verify(req.cookies[COOKIE_NAME] || '', SESSION_SECRET, { algorithms: ['HS256'] });
    res.json({ ok: true, authenticated: true });
  } catch {
    res.json({ ok: true, authenticated: false });
  }
});

app.get('/api/letter', requireAuth, (_req, res) => {
  res.set('Cache-Control', 'no-store');
  res.json({ ok: true, letter, highlights });
});

app.use('/api', (_req, res) => res.status(404).json({ ok: false, error: 'not_found' }));

// Serve the built React app from the same origin (this is what makes the cookie session simple).
const dist = path.resolve(__dirname, '../client/dist');
if (fs.existsSync(dist)) {
  app.use(express.static(dist, { maxAge: '1h', index: false }));
  app.get('*', (_req, res) => res.sendFile(path.join(dist, 'index.html')));
}

app.listen(PORT, () => console.log(`Server listening on :${PORT}${fs.existsSync(dist) ? ' (serving client/dist)' : ''}`));
