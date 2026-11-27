import { generateSlug, generateToken, generateOptionId } from './words.js';

export function normalizeName(name) {
  return String(name || '').trim().replace(/\s+/g, ' ').toLowerCase();
}

export function cleanDisplayName(name) {
  return String(name || '').trim().replace(/\s+/g, ' ').slice(0, 60);
}

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function validatePollInput({ question, pollType, options }) {
  const q = String(question || '').trim();
  if (!q) throw new HttpError(400, 'Question is required.');
  if (q.length > 240) throw new HttpError(400, 'Question must be 240 characters or less.');

  if (!['stars', 'single', 'multi'].includes(pollType)) {
    throw new HttpError(400, 'Invalid poll type.');
  }

  let cleanOptions = [];
  if (pollType === 'single' || pollType === 'multi') {
    if (!Array.isArray(options)) {
      throw new HttpError(400, 'Options must be an array.');
    }
    cleanOptions = options
      .map((opt) => {
        if (typeof opt === 'string') {
          return { id: generateOptionId(), text: opt.trim().slice(0, 120) };
        }
        if (opt && typeof opt === 'object') {
          return {
            id: typeof opt.id === 'string' && opt.id.trim() ? opt.id.trim().slice(0, 24) : generateOptionId(),
            text: String(opt.text || '').trim().slice(0, 120),
          };
        }
        return null;
      })
      .filter((o) => o && o.text.length > 0);

    if (cleanOptions.length < 2) {
      throw new HttpError(400, 'Please enter at least 2 options.');
    }
    if (cleanOptions.length > 30) {
      throw new HttpError(400, 'Maximum 30 options allowed.');
    }
  }

  return { question: q, pollType, options: cleanOptions };
}

export async function createPoll(db, payload) {
  const { question, pollType, options } = validatePollInput(payload);
  const creatorName = cleanDisplayName(payload.creatorName);
  if (!creatorName) {
    throw new HttpError(400, 'Your name is required.');
  }
  const creatorNameNorm = normalizeName(creatorName);
  const editToken = generateToken();
  const now = Date.now();

  let slug = '';
  for (let attempt = 0; attempt < 8; attempt++) {
    const candidate = generateSlug(attempt >= 5);
    const existing = await db
      .prepare('SELECT id FROM polls WHERE id = ?')
      .bind(candidate)
      .first();
    if (!existing) {
      slug = candidate;
      break;
    }
  }
  if (!slug) {
    throw new HttpError(500, 'Could not generate a unique link. Please try again.');
  }

  await db
    .prepare(
      `INSERT INTO polls (id, question, poll_type, options_json, creator_name, creator_name_norm, edit_token, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .bind(
      slug,
      question,
      pollType,
      JSON.stringify(options),
      creatorName,
      creatorNameNorm,
      editToken,
      now,
      now
    )
    .run();

  const pollData = await getPollWithResults(db, slug);
  return { poll: pollData, editToken };
}

export async function getPollWithResults(db, slug) {
  const row = await db
    .prepare(
      `SELECT id, question, poll_type, options_json, creator_name, creator_name_norm, created_at, updated_at
       FROM polls WHERE id = ?`
    )
    .bind(slug)
    .first();

  if (!row) return null;

  const options = JSON.parse(row.options_json || '[]');
  const votesResult = await db
    .prepare(
      `SELECT voter_name, voter_name_norm, selection_json, updated_at
       FROM votes WHERE poll_id = ? ORDER BY updated_at DESC`
    )
    .bind(slug)
    .all();

  const voteRows = votesResult?.results || [];
  const voters = [];

  if (row.poll_type === 'stars') {
    const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    let sum = 0;
    let count = 0;
    for (const v of voteRows) {
      const sel = JSON.parse(v.selection_json || '{}');
      const rating = Number(sel.rating);
      if (rating >= 1 && rating <= 5) {
        distribution[rating] = (distribution[rating] || 0) + 1;
        sum += rating;
        count++;
        voters.push({
          name: v.voter_name,
          nameNorm: v.voter_name_norm,
          selection: { rating },
          updatedAt: v.updated_at,
        });
      }
    }
    return {
      id: row.id,
      question: row.question,
      pollType: row.poll_type,
      options: [],
      creatorName: row.creator_name,
      creatorNameNorm: row.creator_name_norm,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      totalVotes: count,
      results: {
        average: count > 0 ? Math.round((sum / count) * 10) / 10 : 0,
        distribution,
      },
      voters,
    };
  }

  // single or multi
  const validIds = new Set(options.map((o) => o.id));
  const counts = {};
  const votersByOption = {};
  for (const o of options) {
    counts[o.id] = 0;
    votersByOption[o.id] = [];
  }

  let totalVotes = 0;
  for (const v of voteRows) {
    const sel = JSON.parse(v.selection_json || '{}');
    const optionIds = Array.isArray(sel.optionIds)
      ? [...new Set(sel.optionIds.filter((id) => validIds.has(id)))]
      : [];
    if (optionIds.length > 0) {
      totalVotes++;
      for (const oid of optionIds) {
        counts[oid] = (counts[oid] || 0) + 1;
        votersByOption[oid].push(v.voter_name);
      }
      voters.push({
        name: v.voter_name,
        nameNorm: v.voter_name_norm,
        selection: { optionIds },
        updatedAt: v.updated_at,
      });
    }
  }

  return {
    id: row.id,
    question: row.question,
    pollType: row.poll_type,
    options,
    creatorName: row.creator_name,
    creatorNameNorm: row.creator_name_norm,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    totalVotes,
    results: {
      counts,
      votersByOption,
    },
    voters,
  };
}

export async function submitVote(db, slug, payload) {
  const row = await db
    .prepare('SELECT id, poll_type, options_json FROM polls WHERE id = ?')
    .bind(slug)
    .first();

  if (!row) {
    throw new HttpError(404, 'Poll not found.');
  }

  const voterName = cleanDisplayName(payload.voterName);
  if (!voterName) {
    throw new HttpError(400, 'Please enter your name or alias.');
  }
  const voterNameNorm = normalizeName(voterName);

  let cleanSelection;
  if (row.poll_type === 'stars') {
    const rating = Number(payload.rating ?? payload.selection?.rating);
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      throw new HttpError(400, 'Please choose a rating between 1 and 5 stars.');
    }
    cleanSelection = { rating };
  } else {
    const options = JSON.parse(row.options_json || '[]');
    const validIds = new Set(options.map((o) => o.id));
    const rawIds = payload.optionIds ?? payload.selection?.optionIds ?? [];
    if (!Array.isArray(rawIds)) {
      throw new HttpError(400, 'Invalid selection.');
    }
    const optionIds = [...new Set(rawIds.filter((id) => validIds.has(id)))];
    if (optionIds.length === 0) {
      throw new HttpError(400, 'Please select at least one option.');
    }
    if (row.poll_type === 'single' && optionIds.length > 1) {
      throw new HttpError(400, 'You can only vote for one option.');
    }
    cleanSelection = { optionIds };
  }

  const now = Date.now();
  await db
    .prepare(
      `INSERT INTO votes (poll_id, voter_name, voter_name_norm, selection_json, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT(poll_id, voter_name_norm) DO UPDATE SET
         voter_name = excluded.voter_name,
         selection_json = excluded.selection_json,
         updated_at = excluded.updated_at`
    )
    .bind(slug, voterName, voterNameNorm, JSON.stringify(cleanSelection), now, now)
    .run();

  return await getPollWithResults(db, slug);
}

export async function updatePoll(db, slug, payload) {
  const row = await db
    .prepare('SELECT id, poll_type, creator_name_norm, edit_token FROM polls WHERE id = ?')
    .bind(slug)
    .first();

  if (!row) {
    throw new HttpError(404, 'Poll not found.');
  }

  const tokenMatch = Boolean(payload.editToken && payload.editToken === row.edit_token);
  const nameMatch = Boolean(
    payload.actorName && normalizeName(payload.actorName) === row.creator_name_norm
  );

  if (!tokenMatch && !nameMatch) {
    throw new HttpError(403, 'Only the poll creator can edit this poll.');
  }

  const { question, pollType, options } = validatePollInput(payload);
  const now = Date.now();

  await db
    .prepare(
      `UPDATE polls
       SET question = ?, poll_type = ?, options_json = ?, updated_at = ?
       WHERE id = ?`
    )
    .bind(question, pollType, JSON.stringify(options), now, slug)
    .run();

  // If switching between stars and choice-based, clear incompatible votes
  if ((row.poll_type === 'stars') !== (pollType === 'stars')) {
    await db.prepare('DELETE FROM votes WHERE poll_id = ?').bind(slug).run();
  }

  return await getPollWithResults(db, slug);
}
