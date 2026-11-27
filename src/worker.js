import { createPoll, getPollWithResults, submitVote, updatePoll, HttpError } from './db.js';
import { renderPollOgPng } from './og-image.js';
import { renderPage } from './ui.js';

const NOINDEX_HEADERS = {
  'X-Robots-Tag': 'noindex, nofollow, noarchive',
};

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...NOINDEX_HEADERS,
    },
  });
}

function htmlResponse(html, status = 200) {
  return new Response(html, {
    status,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      ...NOINDEX_HEADERS,
    },
  });
}

async function readJson(request) {
  try {
    return await request.json();
  } catch {
    throw new HttpError(400, 'Invalid JSON body.');
  }
}

export async function handleRequest(request, db) {
  const url = new URL(request.url);
  const path = url.pathname;
  const method = request.method.toUpperCase();
  const isGetOrHead = method === 'GET' || method === 'HEAD';

  try {
    if (path === '/robots.txt' && isGetOrHead) {
      return new Response('User-agent: *\nDisallow: /\n', {
        status: 200,
        headers: {
          'Content-Type': 'text/plain; charset=utf-8',
          ...NOINDEX_HEADERS,
        },
      });
    }

    if (path === '/favicon.ico') {
      return new Response(null, { status: 204, headers: NOINDEX_HEADERS });
    }

    // API routes
    if (path === '/api/polls' && method === 'POST') {
      const body = await readJson(request);
      const result = await createPoll(db, body);
      return jsonResponse(result, 201);
    }

    const voteMatch = path.match(/^\/api\/polls\/([a-z0-9-]+)\/vote$/);
    if (voteMatch && method === 'POST') {
      const body = await readJson(request);
      const poll = await submitVote(db, voteMatch[1], body);
      return jsonResponse({ poll }, 200);
    }

    const pollApiMatch = path.match(/^\/api\/polls\/([a-z0-9-]+)$/);
    if (pollApiMatch) {
      const slug = pollApiMatch[1];
      if (method === 'GET') {
        const poll = await getPollWithResults(db, slug);
        if (!poll) throw new HttpError(404, 'Poll not found.');
        return jsonResponse({ poll }, 200);
      }
      if (method === 'PUT') {
        const body = await readJson(request);
        const poll = await updatePoll(db, slug, body);
        return jsonResponse({ poll }, 200);
      }
    }

    // Open Graph PNG image
    const ogMatch = path.match(/^\/og\/([a-z0-9-]+)\.png$/);
    if (ogMatch && isGetOrHead) {
      const poll = await getPollWithResults(db, ogMatch[1]);
      if (!poll) {
        return new Response('Not found', { status: 404, headers: NOINDEX_HEADERS });
      }
      const png = renderPollOgPng(poll);
      return new Response(png, {
        status: 200,
        headers: {
          'Content-Type': 'image/png',
          'Cache-Control': 'public, max-age=60',
          ...NOINDEX_HEADERS,
        },
      });
    }

    // Home page (Create Poll)
    if (path === '/' && isGetOrHead) {
      return htmlResponse(renderPage({ origin: url.origin }));
    }

    // Poll page (/:slug)
    const slugMatch = path.match(/^\/([a-z0-9-]+)$/);
    if (slugMatch && isGetOrHead) {
      const slug = slugMatch[1];
      const poll = await getPollWithResults(db, slug);
      if (!poll) {
        return htmlResponse(renderPage({ origin: url.origin, notFoundSlug: slug }), 404);
      }
      return htmlResponse(renderPage({ origin: url.origin, poll }), 200);
    }

    return new Response('Not found', { status: 404, headers: NOINDEX_HEADERS });
  } catch (err) {
    if (err instanceof HttpError) {
      return jsonResponse({ error: err.message }, err.status);
    }
    console.error(err);
    return jsonResponse({ error: 'Internal server error.' }, 500);
  }
}

export default {
  async fetch(request, env) {
    return handleRequest(request, env.DB);
  },
};
