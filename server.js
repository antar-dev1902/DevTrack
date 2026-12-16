import { createServer } from 'node:http';
import { randomBytes, randomUUID, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { Low, Memory } from 'lowdb';
import { createApp } from 'json-server/lib/app.js';
import { normalizeEmail, registerUser } from './src/services/authService.js';
import projects from './src/data/projectsData.js';
import hackathons from './src/data/hackathonsData.js';
import leaderboard from './src/data/leaderboardData.js';
import { DEFAULT_PREFERENCES } from './src/context/learningPreferences.js';

// Temporary class demo. Do not serve the local db.json or expose account records.
const accounts = new Map();
const sessions = new Map();
const deriveKey = promisify(scrypt);
const origin = process.env.FRONTEND_ORIGIN || 'https://dev-track-sooty.vercel.app';

function createWorkspace(id) {
  const data = {
    projects: structuredClone(projects),
    hackathons,
    leaderboard,
    progress: [{ id: 'prog-' + id, userId: id, completedSkillIds: [] }],
    learningPreferences: [{ id: 'pref-' + id, userId: id, ...DEFAULT_PREFERENCES }],
  };
  return createApp(new Low(new Memory(), data), { logger: false });
}

function send(res, status, value) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(value));
}

async function authenticate(req, res, signup) {
  let raw = '';
  req.setEncoding('utf8');
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > 4096) return send(res, 413, { error: 'Form too large' });
  }
  const form = JSON.parse(raw);
  const email = normalizeEmail(form.email);
  const password = String(form.password || '');
  let account = accounts.get(email);
  if (signup) {
    const result = registerUser(form);
    if (!result.success) return send(res, 200, result);
    if (account || accounts.size >= 300) {
      return send(res, 200, { success: false, errors: { email: 'Account unavailable. Try logging in.' } });
    }
    const salt = randomBytes(16);
    const hash = await deriveKey(password, salt, 64);
    if (accounts.has(email)) return send(res, 409, { error: 'Account already exists' });
    const user = { ...result.user, id: randomUUID() };
    account = { user, salt, hash, app: createWorkspace(user.id) };
    accounts.set(email, account);
  } else {
    const hash = await deriveKey(password, account?.salt || randomBytes(16), 64);
    if (!account || !timingSafeEqual(account.hash, hash)) {
      return send(res, 200, { success: false, errors: { form: 'Email or password incorrect. If the demo reset, sign up again.' } });
    }
  }
  sessions.delete(account.token);
  account.token = randomBytes(32).toString('hex');
  sessions.set(account.token, account);
  send(res, 200, { success: true, user: account.user, token: account.token });
}

createServer(async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.headers.origin && req.headers.origin !== origin) {
    return send(res, 403, { error: 'Origin not allowed' });
  }
  res.setHeader('Access-Control-Allow-Origin', origin);
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  if (req.method === 'OPTIONS') return res.writeHead(204).end();

  try {
    const path = req.url.split('?')[0];
    if (path === '/' || path === '/health') return send(res, 200, { status: 'ok' });
    if (req.method === 'POST' && (path === '/login' || path === '/signup')) {
      return await authenticate(req, res, path === '/signup');
    }
    const token = req.headers.authorization?.split(' ')[1];
    const account = sessions.get(token);
    if (!account) return send(res, 401, { error: 'Sign in again' });
    if (req.method === 'POST' && path === '/logout') {
      sessions.delete(token);
      return send(res, 200, { success: true });
    }
    const allowed = /^\/(projects|progress|learningPreferences|hackathons|leaderboard)(\/[\w-]+)?$/;
    if (!allowed.test(path) || (req.method !== 'GET' && /^\/(hackathons|leaderboard)/.test(path))) {
      return send(res, 404, { error: 'Unknown route' });
    }
    // Only the signed-in learner's workspace reaches JSON Server.
    await account.app.attach(req, res);
  } catch {
    if (!res.headersSent) send(res, 400, { error: 'Invalid request' });
  }
}).listen(Number(process.env.PORT || 3001), '0.0.0.0');
