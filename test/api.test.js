import test from 'node:test';
import assert from 'node:assert/strict';
import { handleRequest } from '../src/worker.js';
import { createLocalD1 } from '../src/local-db.js';

function makeReq(path, options = {}) {
  const url = `https://polls.nik.me${path}`;
  return new Request(url, {
    method: options.method || 'GET',
    headers: options.body ? { 'Content-Type': 'application/json' } : {},
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
}

test('robots.txt and noindex headers on all routes', async () => {
  const db = createLocalD1();

  const robotsRes = await handleRequest(makeReq('/robots.txt'), db);
  assert.equal(robotsRes.status, 200);
  assert.equal(robotsRes.headers.get('x-robots-tag'), 'noindex, nofollow, noarchive');
  const robotsText = await robotsRes.text();
  assert.match(robotsText, /Disallow:\s*\//);

  const homeRes = await handleRequest(makeReq('/'), db);
  assert.equal(homeRes.status, 200);
  assert.equal(homeRes.headers.get('x-robots-tag'), 'noindex, nofollow, noarchive');
  const homeHtml = await homeRes.text();
  assert.match(homeHtml, /<meta name="robots" content="noindex, nofollow, noarchive"/);
});

test('create single-choice poll, vote, overwrite vote by same name, and check OG PNG', async () => {
  const db = createLocalD1();

  const createRes = await handleRequest(
    makeReq('/api/polls', {
      method: 'POST',
      body: {
        question: 'Tacos or Ramen?',
        pollType: 'single',
        options: ['Tacos', 'Ramen'],
        creatorName: 'Nik',
      },
    }),
    db
  );
  assert.equal(createRes.status, 201);
  assert.equal(createRes.headers.get('x-robots-tag'), 'noindex, nofollow, noarchive');
  const created = await createRes.json();
  assert.match(created.poll.id, /^[a-z]+-[a-z]+-[a-z]+$/);
  assert.ok(created.editToken);
  assert.equal(created.poll.options.length, 2);

  const slug = created.poll.id;
  const [optTacos, optRamen] = created.poll.options;

  // Reject multi-selection on single-choice poll
  const badVoteRes = await handleRequest(
    makeReq(`/api/polls/${slug}/vote`, {
      method: 'POST',
      body: { voterName: 'Alex', optionIds: [optTacos.id, optRamen.id] },
    }),
    db
  );
  assert.equal(badVoteRes.status, 400);

  // Vote for Tacos as "Alex"
  const vote1 = await handleRequest(
    makeReq(`/api/polls/${slug}/vote`, {
      method: 'POST',
      body: { voterName: 'Alex', optionIds: [optTacos.id] },
    }),
    db
  );
  assert.equal(vote1.status, 200);
  const v1Data = await vote1.json();
  assert.equal(v1Data.poll.totalVotes, 1);
  assert.equal(v1Data.poll.results.counts[optTacos.id], 1);

  // Overwrite vote with "  alex " -> Ramen
  const vote2 = await handleRequest(
    makeReq(`/api/polls/${slug}/vote`, {
      method: 'POST',
      body: { voterName: '  alex ', optionIds: [optRamen.id] },
    }),
    db
  );
  assert.equal(vote2.status, 200);
  const v2Data = await vote2.json();
  assert.equal(v2Data.poll.totalVotes, 1);
  assert.equal(v2Data.poll.results.counts[optTacos.id], 0);
  assert.equal(v2Data.poll.results.counts[optRamen.id], 1);

  // Poll HTML page has OG tags and noindex
  const pageRes = await handleRequest(makeReq(`/${slug}`), db);
  assert.equal(pageRes.status, 200);
  const pageHtml = await pageRes.text();
  assert.match(pageHtml, new RegExp(`https://polls\\.nik\\.me/og/${slug}\\.png`));
  assert.match(pageHtml, /<meta name="robots" content="noindex, nofollow, noarchive"/);

  // OG PNG image is valid PNG
  const ogRes = await handleRequest(makeReq(`/og/${slug}.png`), db);
  assert.equal(ogRes.status, 200);
  assert.equal(ogRes.headers.get('content-type'), 'image/png');
  assert.equal(ogRes.headers.get('x-robots-tag'), 'noindex, nofollow, noarchive');
  const bytes = new Uint8Array(await ogRes.arrayBuffer());
  assert.deepEqual(Array.from(bytes.slice(0, 8)), [137, 80, 78, 71, 13, 10, 26, 10]);
});

test('stars poll and creator edit permissions', async () => {
  const db = createLocalD1();

  const createRes = await handleRequest(
    makeReq('/api/polls', {
      method: 'POST',
      body: {
        question: 'Rate the movie',
        pollType: 'stars',
        creatorName: 'Nik',
      },
    }),
    db
  );
  assert.equal(createRes.status, 201);
  const { poll, editToken } = await createRes.json();

  await handleRequest(
    makeReq(`/api/polls/${poll.id}/vote`, {
      method: 'POST',
      body: { voterName: 'Sam', rating: 5 },
    }),
    db
  );
  const v2 = await handleRequest(
    makeReq(`/api/polls/${poll.id}/vote`, {
      method: 'POST',
      body: { voterName: 'Jordan', rating: 3 },
    }),
    db
  );
  const v2Json = await v2.json();
  assert.equal(v2Json.poll.totalVotes, 2);
  assert.equal(v2Json.poll.results.average, 4);

  // Non-creator cannot edit
  const forbidden = await handleRequest(
    makeReq(`/api/polls/${poll.id}`, {
      method: 'PUT',
      body: {
        question: 'Hacked question',
        pollType: 'stars',
        actorName: 'Sam',
      },
    }),
    db
  );
  assert.equal(forbidden.status, 403);

  // Creator can edit by matching name
  const byName = await handleRequest(
    makeReq(`/api/polls/${poll.id}`, {
      method: 'PUT',
      body: {
        question: 'Rate Dune 2',
        pollType: 'stars',
        actorName: 'nik',
      },
    }),
    db
  );
  assert.equal(byName.status, 200);
  const updated1 = await byName.json();
  assert.equal(updated1.poll.question, 'Rate Dune 2');

  // Creator can also edit by editToken
  const byToken = await handleRequest(
    makeReq(`/api/polls/${poll.id}`, {
      method: 'PUT',
      body: {
        question: 'Rate Dune Part Two',
        pollType: 'stars',
        editToken,
      },
    }),
    db
  );
  assert.equal(byToken.status, 200);
  const updated2 = await byToken.json();
  assert.equal(updated2.poll.question, 'Rate Dune Part Two');
});
