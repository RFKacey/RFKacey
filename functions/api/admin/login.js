// Admin login: exchanges the ADMIN_TOKEN secret for an httpOnly session cookie.

const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 days

function json(data, status, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...headers },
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

export async function onRequestPost({ request, env }) {
  if (!env.ADMIN_TOKEN) return json({ error: 'Admin login is not configured' }, 500);

  let token;
  try {
    ({ token } = await request.json());
  } catch {
    return json({ error: 'Invalid JSON' }, 400);
  }

  if (typeof token !== 'string' || !token || !(await safeEqual(token, env.ADMIN_TOKEN))) {
    return json({ error: 'Invalid token' }, 401);
  }

  const cookie = [
    `admin_session=${encodeURIComponent(token)}`,
    'HttpOnly',
    'Secure',
    'SameSite=Strict',
    'Path=/api/admin',
    `Max-Age=${SESSION_MAX_AGE}`,
  ].join('; ');

  return json({ success: true }, 200, { 'Set-Cookie': cookie });
}
