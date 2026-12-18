// Admin comments API: list all comments, approve/unapprove, delete. Requires the admin_session cookie.

function json(data, status) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
}

// Compare SHA-256 digests in constant time so response timing doesn't leak the token.
async function safeEqual(a, b) {
  const encode = (value) => crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  const [x, y] = (await Promise.all([encode(a), encode(b)])).map((d) => new Uint8Array(d));
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}

function getCookie(request, name) {
  for (const part of (request.headers.get('Cookie') ?? '').split(';')) {
    const [key, ...rest] = part.trim().split('=');
    if (key === name) {
      try {
        return decodeURIComponent(rest.join('='));
      } catch {
        return null;
      }
    }
  }
  return null;
}

async function isAuthorized(request, env) {
  const session = getCookie(request, 'admin_session');
  return Boolean(env.ADMIN_TOKEN && session && (await safeEqual(session, env.ADMIN_TOKEN)));
}

// Requiring a JSON body blocks cross-site form posts (CSRF) on top of the SameSite cookie.
async function readJson(request) {
  if (!(request.headers.get('Content-Type') ?? '').includes('application/json')) return null;
  try {
    return await request.json();
  } catch {
    return null;
  }
}

const isValidId = (id) => Number.isInteger(id) && id > 0;

export async function onRequest({ request, env }) {
  if (!(await isAuthorized(request, env))) return json({ error: 'Unauthorized' }, 401);

  switch (request.method) {
    case 'GET': {
      const { results } = await env.DB.prepare(
        `SELECT id, post, parent_id, author, email, body, approved, created_at
           FROM comments
          ORDER BY created_at DESC, id DESC`
      ).all();
      return json(results, 200);
    }

    case 'PUT': {
      const data = await readJson(request);
      if (!data || !isValidId(data.id) || ![0, 1, true, false].includes(data.approved)) {
        return json({ error: 'Expected { id, approved }' }, 400);
      }
      const { meta } = await env.DB.prepare('UPDATE comments SET approved = ? WHERE id = ?')
        .bind(data.approved ? 1 : 0, data.id)
        .run();
      if (!meta.changes) return json({ error: 'Comment not found' }, 404);
      return json({ success: true }, 200);
    }

    case 'DELETE': {
      const data = await readJson(request);
      if (!data || !isValidId(data.id)) return json({ error: 'Expected { id }' }, 400);
      // Replies are removed too (ON DELETE CASCADE in schema.sql).
      const { meta } = await env.DB.prepare('DELETE FROM comments WHERE id = ?')
        .bind(data.id)
        .run();
      if (!meta.changes) return json({ error: 'Comment not found' }, 404);
      return json({ success: true }, 200);
    }

    default:
      return new Response(null, { status: 405, headers: { Allow: 'GET, PUT, DELETE' } });
  }
}
