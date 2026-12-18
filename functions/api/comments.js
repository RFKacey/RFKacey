// Public comments API: GET approved comments for a post, POST a new comment (held for moderation).

const DEFAULT_ALLOWED_ORIGINS = ['https://www.rfkacey.com', 'https://rfkacey.com'];
const MAX_LINKS = 3;
const RATE_LIMIT_COUNT = 3;
const RATE_LIMIT_WINDOW = '-10 minutes';
const MIN_FILL_TIME_MS = 3000;
const MAX_AUTHOR_LENGTH = 100;
const MAX_EMAIL_LENGTH = 254;
const MAX_BODY_LENGTH = 5000;
const SUCCESS = { success: true, message: 'Comment submitted for review' };

function corsHeaders(request, env) {
  const extra = (env.ALLOWED_ORIGINS ?? '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
  const allowed = [...DEFAULT_ALLOWED_ORIGINS, ...extra];
  const origin = request.headers.get('Origin');
  return {
    'Access-Control-Allow-Origin': origin && allowed.includes(origin) ? origin : allowed[0],
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    Vary: 'Origin',
  };
}

function json(data, status, request, env) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
      ...corsHeaders(request, env),
    },
  });
}

async function hashIp(ip, salt) {
  const bytes = new TextEncoder().encode(`${salt}:${ip}`);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

const asText = (value) => (typeof value === 'string' ? value.trim() : '');

export function onRequestOptions({ request, env }) {
  return new Response(null, { status: 204, headers: corsHeaders(request, env) });
}

export async function onRequestGet({ request, env }) {
  const post = new URL(request.url).searchParams.get('post');
  if (!post) return json({ error: 'Missing post parameter' }, 400, request, env);

  // Only public fields: email and ip_hash are never returned.
  const { results } = await env.DB.prepare(
    `SELECT id, parent_id, author, body, created_at
       FROM comments
      WHERE post = ? AND approved = 1
      ORDER BY created_at ASC, id ASC`
  )
    .bind(post)
    .all();

  return json(results, 200, request, env);
}

export async function onRequestPost({ request, env }) {
  let data;
  try {
    data = await request.json();
  } catch {
    return json({ error: 'Invalid JSON' }, 400, request, env);
  }
  if (!data || typeof data !== 'object') return json({ error: 'Invalid JSON' }, 400, request, env);

  // Honeypot filled or submitted implausibly fast: answer like a success so bots learn nothing.
  if (asText(data.website)) return json(SUCCESS, 200, request, env);
  if (typeof data.elapsed === 'number' && data.elapsed < MIN_FILL_TIME_MS) {
    return json(SUCCESS, 200, request, env);
  }

  const post = asText(data.post);
  const author = asText(data.author);
  const email = asText(data.email);
  const body = asText(data.body);

  if (!post) return json({ error: 'Missing post' }, 400, request, env);
  if (!author || !body) {
    return json({ error: 'Name and comment are required' }, 400, request, env);
  }
  if (author.length > MAX_AUTHOR_LENGTH || body.length > MAX_BODY_LENGTH) {
    return json({ error: 'Name or comment is too long' }, 400, request, env);
  }
  if (email && (email.length > MAX_EMAIL_LENGTH || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) {
    return json({ error: 'Please enter a valid email address' }, 400, request, env);
  }
  if ((body.match(/https?:\/\//gi) ?? []).length > MAX_LINKS) {
    return json({ error: 'Too many links' }, 400, request, env);
  }

  const ip = request.headers.get('CF-Connecting-IP') ?? 'unknown';
  const ipHash = await hashIp(ip, env.IP_SALT ?? '');

  const recent = await env.DB.prepare(
    `SELECT COUNT(*) AS count FROM comments
      WHERE ip_hash = ? AND created_at > datetime('now', ?)`
  )
    .bind(ipHash, RATE_LIMIT_WINDOW)
    .first();
  if ((recent?.count ?? 0) >= RATE_LIMIT_COUNT) {
    return json(
      { error: 'Too many comments. Please wait a few minutes and try again.' },
      429,
      request,
      env
    );
  }

  await env.DB.prepare(
    `INSERT INTO comments (post, author, email, body, approved, ip_hash)
     VALUES (?, ?, ?, ?, 0, ?)`
  )
    .bind(post, author, email || null, body, ipHash)
    .run();

  return json(SUCCESS, 201, request, env);
}
