import { COOKIE, TTL_SECONDS, issue, verify, readCookie, timingSafeEqual }
  from '../../scripts/lib/session.mjs';

export default async (request, context) => {
  const password = Netlify.env.get('DECK_INDEX_PASSWORD');
  const isPublic = Netlify.env.get('DECK_INDEX_PUBLIC') === 'true';

  if (isPublic && !password) return context.next();

  if (!password) {
    return new Response(
      'The deck index has no password set.\n\n'
      + 'Set DECK_INDEX_PASSWORD in the Netlify site settings, then redeploy '
      + '(Netlify snapshots the environment into each deploy, so the value is '
      + 'inert until something rebuilds).\n\n'
      + 'To publish the index with no password instead, set DECK_INDEX_PUBLIC=true.',
      { status: 503, headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' } },
    );
  }

  if (request.method === 'POST') {
    let submitted = '';
    try {
      submitted = String((await request.formData()).get('password') ?? '');
    } catch {
      submitted = '';
    }

    if (!timingSafeEqual(submitted, password)) return gate(request, { failed: true });

    return new Response(null, {
      status: 303,
      headers: {
        location: '/',
        'set-cookie': `${COOKIE}=${await issue(password)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${TTL_SECONDS}`,
        'cache-control': 'no-store',
      },
    });
  }

  const token = readCookie(request.headers.get('cookie'), COOKIE);
  if (await verify(password, token)) return context.next();

  return gate(request, { failed: false });
};

async function gate(request, { failed }) {
  const url = new URL('/gate/', request.url);
  const res = await fetch(url);

  if (!res.ok) {
    return new Response('The deck index gate is missing from this deploy.', {
      status: 500, headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' },
    });
  }

  const html = (await res.text()).replace('data-error="false"', `data-error="${failed}"`);

  return new Response(html, {
    status: 401,
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'cache-control': 'no-store',
      'x-robots-tag': 'noindex, nofollow',
    },
  });
}

export const config = { path: '/' };
