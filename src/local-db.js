import fs from 'node:fs';
import path from 'node:path';

/**
 * Lightweight D1-compatible database adapter for local Node.js dev & testing.
 */
export function createLocalD1(persistPath = null) {
  let state = { polls: {}, votes: [] };

  if (persistPath && fs.existsSync(persistPath)) {
    try {
      state = JSON.parse(fs.readFileSync(persistPath, 'utf8'));
    } catch {
      state = { polls: {}, votes: [] };
    }
  }

  function save() {
    if (!persistPath) return;
    fs.mkdirSync(path.dirname(persistPath), { recursive: true });
    fs.writeFileSync(persistPath, JSON.stringify(state, null, 2));
  }

  return {
    prepare(sql) {
      const normalized = sql.replace(/\s+/g, ' ').trim();
      let params = [];
      const stmt = {
        bind(...args) {
          params = args;
          return stmt;
        },
        async first() {
          if (normalized.startsWith('SELECT id FROM polls WHERE id = ?')) {
            const row = state.polls[params[0]];
            return row ? { id: row.id } : null;
          }
          if (normalized.includes('FROM polls WHERE id = ?')) {
            const row = state.polls[params[0]];
            return row ? { ...row } : null;
          }
          return null;
        },
        async all() {
          if (normalized.includes('FROM votes WHERE poll_id = ?')) {
            const rows = state.votes
              .filter((v) => v.poll_id === params[0])
              .sort((a, b) => b.updated_at - a.updated_at);
            return { results: rows.map((r) => ({ ...r })) };
          }
          return { results: [] };
        },
        async run() {
          if (normalized.startsWith('INSERT INTO polls')) {
            const [
              id,
              question,
              poll_type,
              options_json,
              creator_name,
              creator_name_norm,
              edit_token,
              created_at,
              updated_at,
            ] = params;
            state.polls[id] = {
              id,
              question,
              poll_type,
              options_json,
              creator_name,
              creator_name_norm,
              edit_token,
              created_at,
              updated_at,
            };
            save();
            return { success: true };
          }
          if (normalized.startsWith('INSERT INTO votes')) {
            const [poll_id, voter_name, voter_name_norm, selection_json, created_at, updated_at] = params;
            const existing = state.votes.find(
              (v) => v.poll_id === poll_id && v.voter_name_norm === voter_name_norm
            );
            if (existing) {
              existing.voter_name = voter_name;
              existing.selection_json = selection_json;
              existing.updated_at = updated_at;
            } else {
              state.votes.push({
                id: state.votes.length + 1,
                poll_id,
                voter_name,
                voter_name_norm,
                selection_json,
                created_at,
                updated_at,
              });
            }
            save();
            return { success: true };
          }
          if (normalized.startsWith('UPDATE polls')) {
            const [question, poll_type, options_json, updated_at, id] = params;
            if (state.polls[id]) {
              state.polls[id].question = question;
              state.polls[id].poll_type = poll_type;
              state.polls[id].options_json = options_json;
              state.polls[id].updated_at = updated_at;
              save();
            }
            return { success: true };
          }
          if (normalized.startsWith('DELETE FROM votes WHERE poll_id = ?')) {
            state.votes = state.votes.filter((v) => v.poll_id !== params[0]);
            save();
            return { success: true };
          }
          return { success: true };
        },
      };
      return stmt;
    },
  };
}
