function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function renderPage({ origin, poll = null, notFoundSlug = null }) {
  const title = poll ? `${poll.question} — Quick Poll` : 'Quick Poll';
  const description = poll
    ? `Poll by ${poll.creatorName} • ${poll.totalVotes} ${poll.totalVotes === 1 ? 'vote' : 'votes'} • Tap to vote`
    : 'Create a super quick poll in seconds.';
  const ogImage = poll ? `${origin}/og/${encodeURIComponent(poll.id)}.png` : '';
  const pageUrl = poll ? `${origin}/${encodeURIComponent(poll.id)}` : origin;

  const initialData = JSON.stringify({
    poll,
    notFoundSlug,
  }).replace(/</g, '\\u003c');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
  <meta name="robots" content="noindex, nofollow, noarchive" />
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}" />
  <meta property="og:title" content="${escapeHtml(poll ? poll.question : 'Quick Poll')}" />
  <meta property="og:description" content="${escapeHtml(description)}" />
  <meta property="og:type" content="website" />
  <meta property="og:url" content="${escapeHtml(pageUrl)}" />
  ${ogImage ? `<meta property="og:image" content="${escapeHtml(ogImage)}" />
  <meta property="og:image:width" content="800" />
  <meta property="og:image:height" content="420" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:image" content="${escapeHtml(ogImage)}" />` : ''}
  <style>
    :root {
      --bg: #f2f2f7;
      --card: #ffffff;
      --card-elevated: #f9f9fb;
      --text: #1c1c1e;
      --text-secondary: #6c6c70;
      --border: rgba(60, 60, 67, 0.14);
      --accent: #007aff;
      --accent-hover: #0066d6;
      --accent-soft: rgba(0, 122, 255, 0.12);
      --green: #34c759;
      --star: #ffb800;
      --danger: #ff3b30;
      --shadow: 0 8px 30px rgba(0, 0, 0, 0.07);
      --radius: 20px;
    }

    @media (prefers-color-scheme: dark) {
      :root {
        --bg: #000000;
        --card: #1c1c1e;
        --card-elevated: #2c2c2e;
        --text: #f2f2f7;
        --text-secondary: #98989f;
        --border: rgba(235, 235, 245, 0.14);
        --accent: #0a84ff;
        --accent-hover: #409cff;
        --accent-soft: rgba(10, 132, 255, 0.18);
        --green: #30d158;
        --star: #ffd60a;
        --danger: #ff453a;
        --shadow: 0 10px 34px rgba(0, 0, 0, 0.45);
      }
    }

    * {
      box-sizing: border-box;
      -webkit-tap-highlight-color: transparent;
    }

    html, body {
      margin: 0;
      padding: 0;
      background: var(--bg);
      color: var(--text);
      font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      -webkit-font-smoothing: antialiased;
      min-height: 100dvh;
    }

    body {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: max(16px, env(safe-area-inset-top)) 14px max(28px, env(safe-area-inset-bottom));
    }

    .app {
      width: 100%;
      max-width: 480px;
    }

    .brand-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 4px 4px 12px;
    }

    .brand-link {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      text-decoration: none;
      color: var(--text);
      font-weight: 700;
      font-size: 15px;
      letter-spacing: -0.01em;
    }

    .brand-dot {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: var(--accent);
      display: inline-block;
    }

    .card {
      background: var(--card);
      border-radius: var(--radius);
      box-shadow: var(--shadow);
      border: 1px solid var(--border);
      padding: 20px;
    }

    .poll-header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 12px;
      margin-bottom: 16px;
    }

    .poll-meta {
      font-size: 13px;
      color: var(--text-secondary);
      margin-top: 4px;
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 6px;
    }

    .pill {
      display: inline-flex;
      align-items: center;
      padding: 2px 8px;
      border-radius: 999px;
      background: var(--accent-soft);
      color: var(--accent);
      font-size: 11px;
      font-weight: 600;
      letter-spacing: 0.01em;
    }

    h1 {
      margin: 0;
      font-size: 22px;
      line-height: 1.25;
      font-weight: 700;
      letter-spacing: -0.02em;
      word-break: break-word;
    }

    .icon-actions {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-shrink: 0;
    }

    .icon-btn {
      width: 38px;
      height: 38px;
      border-radius: 12px;
      border: 1px solid var(--border);
      background: var(--card-elevated);
      color: var(--text);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: transform 0.12s ease, background 0.15s ease, border-color 0.15s ease;
    }

    .icon-btn:active {
      transform: scale(0.94);
    }

    .icon-btn.active {
      background: var(--accent-soft);
      color: var(--accent);
      border-color: transparent;
    }

    .icon-btn svg {
      width: 18px;
      height: 18px;
    }

    label.field-label {
      display: block;
      font-size: 12px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: var(--text-secondary);
      margin: 14px 0 6px;
    }

    label.field-label:first-child {
      margin-top: 0;
    }

    input[type="text"], textarea {
      width: 100%;
      font-family: inherit;
      font-size: 16px;
      line-height: 1.4;
      color: var(--text);
      background: var(--card-elevated);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 12px 14px;
      outline: none;
      transition: border-color 0.15s ease, box-shadow 0.15s ease;
    }

    input[type="text"]:focus, textarea:focus {
      border-color: var(--accent);
      box-shadow: 0 0 0 3px var(--accent-soft);
    }

    textarea {
      resize: none;
      min-height: 68px;
    }

    .segmented {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 4px;
      background: var(--card-elevated);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 4px;
    }

    .seg-btn {
      border: none;
      background: transparent;
      color: var(--text-secondary);
      font-family: inherit;
      font-size: 13px;
      font-weight: 600;
      padding: 9px 6px;
      border-radius: 10px;
      cursor: pointer;
      transition: background 0.15s ease, color 0.15s ease, box-shadow 0.15s ease;
    }

    .seg-btn.active {
      background: var(--card);
      color: var(--text);
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
    }

    .options-editor {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .option-row-edit {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .remove-opt-btn {
      width: 34px;
      height: 34px;
      border-radius: 10px;
      border: none;
      background: transparent;
      color: var(--text-secondary);
      font-size: 20px;
      line-height: 1;
      cursor: pointer;
      flex-shrink: 0;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }

    .remove-opt-btn:hover {
      color: var(--danger);
      background: rgba(255, 59, 48, 0.1);
    }

    .add-opt-hint {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-top: 6px;
      font-size: 12px;
      color: var(--text-secondary);
    }

    .text-btn {
      border: none;
      background: transparent;
      color: var(--accent);
      font-family: inherit;
      font-size: 13px;
      font-weight: 600;
      padding: 4px 6px;
      cursor: pointer;
    }

    .btn-primary {
      width: 100%;
      margin-top: 16px;
      padding: 14px 18px;
      border: none;
      border-radius: 14px;
      background: var(--accent);
      color: #ffffff;
      font-family: inherit;
      font-size: 16px;
      font-weight: 600;
      cursor: pointer;
      transition: transform 0.12s ease, background 0.15s ease, opacity 0.15s ease;
    }

    .btn-primary:hover {
      background: var(--accent-hover);
    }

    .btn-primary:active {
      transform: scale(0.985);
    }

    .btn-primary:disabled {
      opacity: 0.55;
      cursor: not-allowed;
    }

    .btn-secondary {
      width: 100%;
      margin-top: 10px;
      padding: 12px 16px;
      border: 1px solid var(--border);
      border-radius: 14px;
      background: var(--card-elevated);
      color: var(--text);
      font-family: inherit;
      font-size: 15px;
      font-weight: 600;
      cursor: pointer;
    }

    /* Voting options */
    .vote-list {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .vote-option {
      display: flex;
      align-items: center;
      gap: 12px;
      width: 100%;
      text-align: left;
      padding: 14px 16px;
      border-radius: 14px;
      border: 1.5px solid var(--border);
      background: var(--card-elevated);
      color: var(--text);
      font-family: inherit;
      font-size: 16px;
      font-weight: 500;
      cursor: pointer;
      transition: border-color 0.15s ease, background 0.15s ease, transform 0.1s ease;
    }

    .vote-option:active {
      transform: scale(0.99);
    }

    .vote-option.selected {
      border-color: var(--accent);
      background: var(--accent-soft);
    }

    .indicator {
      width: 22px;
      height: 22px;
      border-radius: 50%;
      border: 2px solid var(--text-secondary);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      transition: all 0.15s ease;
    }

    .indicator.square {
      border-radius: 7px;
    }

    .vote-option.selected .indicator {
      border-color: var(--accent);
      background: var(--accent);
      color: #fff;
    }

    /* Star rating */
    .stars-picker {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      padding: 14px 0 8px;
    }

    .star-btn {
      border: none;
      background: transparent;
      padding: 6px;
      cursor: pointer;
      color: var(--border);
      transition: transform 0.12s ease, color 0.15s ease;
    }

    .star-btn svg {
      width: 42px;
      height: 42px;
      fill: currentColor;
    }

    .star-btn.lit {
      color: var(--star);
    }

    .star-btn:active {
      transform: scale(1.15);
    }

    .star-caption {
      text-align: center;
      font-size: 13px;
      color: var(--text-secondary);
      min-height: 18px;
      margin-bottom: 4px;
    }

    /* Results */
    .results-list {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .result-item {
      position: relative;
      overflow: hidden;
      border-radius: 14px;
      border: 1px solid var(--border);
      background: var(--card-elevated);
      padding: 12px 14px;
    }

    .result-bar {
      position: absolute;
      inset: 0 auto 0 0;
      background: var(--accent-soft);
      transition: width 0.35s cubic-bezier(0.22, 1, 0.36, 1);
      pointer-events: none;
    }

    .result-content {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }

    .result-title {
      font-size: 15px;
      font-weight: 600;
      word-break: break-word;
    }

    .result-stats {
      font-size: 13px;
      font-weight: 600;
      color: var(--text-secondary);
      white-space: nowrap;
    }

    .voter-chips {
      position: relative;
      display: flex;
      flex-wrap: wrap;
      gap: 5px;
      margin-top: 8px;
    }

    .voter-chip {
      font-size: 11px;
      font-weight: 500;
      padding: 2px 8px;
      border-radius: 999px;
      background: var(--card);
      border: 1px solid var(--border);
      color: var(--text-secondary);
    }

    .star-summary {
      text-align: center;
      padding: 8px 0 16px;
    }

    .star-avg {
      font-size: 40px;
      font-weight: 800;
      letter-spacing: -0.03em;
      line-height: 1;
    }

    .star-avg-sub {
      font-size: 13px;
      color: var(--text-secondary);
      margin-top: 6px;
    }

    /* Share bar */
    .share-strip {
      margin-top: 14px;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .share-btn {
      flex: 1;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      padding: 11px 12px;
      border-radius: 12px;
      border: 1px solid var(--border);
      background: var(--card-elevated);
      color: var(--text);
      font-family: inherit;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
    }

    .share-btn svg {
      width: 16px;
      height: 16px;
    }

    .error-msg {
      margin-top: 10px;
      padding: 10px 12px;
      border-radius: 12px;
      background: rgba(255, 59, 48, 0.12);
      color: var(--danger);
      font-size: 13px;
      font-weight: 500;
    }

    .toast {
      position: fixed;
      bottom: max(24px, env(safe-area-inset-bottom));
      left: 50%;
      transform: translateX(-50%) translateY(16px);
      background: var(--text);
      color: var(--bg);
      padding: 10px 16px;
      border-radius: 999px;
      font-size: 13px;
      font-weight: 600;
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.2s ease, transform 0.2s ease;
      z-index: 99;
    }

    .toast.show {
      opacity: 1;
      transform: translateX(-50%) translateY(0);
    }
  </style>
</head>
<body>
  <div class="app">
    <div class="brand-bar">
      <a href="/" class="brand-link" id="home-link">
        <span class="brand-dot"></span>
        <span>Quick Poll</span>
      </a>
      <span id="slug-badge" style="font-size:12px;color:var(--text-secondary);font-weight:500;"></span>
    </div>
    <div class="card" id="app-root"></div>
  </div>
  <div class="toast" id="toast"></div>

  <script>
    const INITIAL = ${initialData};
    const NAME_KEY = 'qp_user_name';
    const TOKENS_KEY = 'qp_edit_tokens';

    function getCookie(name) {
      const m = document.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]*)'));
      return m ? decodeURIComponent(m[1]) : '';
    }

    function setStoredName(name) {
      const clean = (name || '').trim();
      try { localStorage.setItem(NAME_KEY, clean); } catch {}
      document.cookie = NAME_KEY + '=' + encodeURIComponent(clean) + '; path=/; max-age=31536000; SameSite=Lax';
    }

    function getStoredName() {
      try {
        const ls = localStorage.getItem(NAME_KEY);
        if (ls) return ls;
      } catch {}
      return getCookie(NAME_KEY) || '';
    }

    function saveEditToken(slug, token) {
      try {
        const map = JSON.parse(localStorage.getItem(TOKENS_KEY) || '{}');
        map[slug] = token;
        localStorage.setItem(TOKENS_KEY, JSON.stringify(map));
      } catch {}
    }

    function getEditToken(slug) {
      try {
        const map = JSON.parse(localStorage.getItem(TOKENS_KEY) || '{}');
        return map[slug] || '';
      } catch {
        return '';
      }
    }

    function normName(s) {
      return String(s || '').trim().replace(/\\s+/g, ' ').toLowerCase();
    }

    function showToast(msg) {
      const el = document.getElementById('toast');
      el.textContent = msg;
      el.classList.add('show');
      clearTimeout(window.__toastTimer);
      window.__toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
    }

    async function copyLink(url) {
      try {
        await navigator.clipboard.writeText(url);
        showToast('Link copied!');
      } catch {
        const ta = document.createElement('textarea');
        ta.value = url;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
        showToast('Link copied!');
      }
    }

    const ICONS = {
      results: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 20V10"/><path d="M12 20V4"/><path d="M6 20v-6"/></svg>',
      edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
      copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
      share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" y1="2" x2="12" y2="15"/></svg>',
      star: '<svg viewBox="0 0 24 24"><path d="M12 2.5l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.3l-5.8 3.1 1.1-6.5L2.6 9.3l6.5-.9z"/></svg>',
      check: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>'
    };

    const root = document.getElementById('app-root');
    const slugBadge = document.getElementById('slug-badge');

    // State
    let state = {
      poll: INITIAL.poll,
      notFoundSlug: INITIAL.notFoundSlug,
      view: INITIAL.poll ? 'vote' : 'create', // 'create' | 'vote' | 'results' | 'edit'
      // Create/Edit form state
      question: '',
      pollType: 'single',
      options: [{ id: '', text: '' }, { id: '', text: '' }],
      creatorName: getStoredName(),
      // Vote state
      voterName: getStoredName(),
      selectedIds: new Set(),
      selectedRating: 0,
      error: '',
      busy: false,
    };

    function syncVoteSelectionFromPoll() {
      if (!state.poll) return;
      const n = normName(state.voterName);
      const existing = state.poll.voters.find((v) => v.nameNorm === n);
      if (existing) {
        if (state.poll.pollType === 'stars') {
          state.selectedRating = existing.selection.rating || 0;
        } else {
          state.selectedIds = new Set(existing.selection.optionIds || []);
        }
      }
    }

    function hasVotedWithCurrentName() {
      if (!state.poll) return false;
      const n = normName(state.voterName);
      if (!n) return false;
      return state.poll.voters.some((v) => v.nameNorm === n);
    }

    function canEditPoll() {
      if (!state.poll) return false;
      if (getEditToken(state.poll.id)) return true;
      const n = normName(state.voterName || getStoredName());
      return Boolean(n && n === state.poll.creatorNameNorm);
    }

    function enterEditMode() {
      state.view = 'edit';
      state.question = state.poll.question;
      state.pollType = state.poll.pollType;
      state.options = state.poll.options.length
        ? state.poll.options.map((o) => ({ id: o.id, text: o.text }))
        : [{ id: '', text: '' }, { id: '', text: '' }];
      state.error = '';
      render();
    }

    function renderCreateOrEdit(isEdit) {
      slugBadge.textContent = isEdit ? '/' + state.poll.id : 'New Poll';
      root.innerHTML = '';

      const h1 = document.createElement('h1');
      h1.textContent = isEdit ? 'Edit Poll' : 'Make a Poll';
      h1.style.marginBottom = '14px';
      root.appendChild(h1);

      // Question
      const qLabel = document.createElement('label');
      qLabel.className = 'field-label';
      qLabel.textContent = 'Question';
      root.appendChild(qLabel);

      const qInput = document.createElement('textarea');
      qInput.placeholder = 'Where should we grab dinner?';
      qInput.value = state.question;
      qInput.maxLength = 240;
      qInput.addEventListener('input', (e) => { state.question = e.target.value; });
      root.appendChild(qInput);

      // Type selector
      const tLabel = document.createElement('label');
      tLabel.className = 'field-label';
      tLabel.textContent = 'Response Type';
      root.appendChild(tLabel);

      const seg = document.createElement('div');
      seg.className = 'segmented';
      const types = [
        { id: 'single', label: 'Pick One' },
        { id: 'multi', label: 'Pick Many' },
        { id: 'stars', label: '1–5 Stars' },
      ];
      types.forEach((t) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'seg-btn' + (state.pollType === t.id ? ' active' : '');
        btn.textContent = t.label;
        btn.addEventListener('click', () => {
          state.pollType = t.id;
          render();
        });
        seg.appendChild(btn);
      });
      root.appendChild(seg);

      // Options editor (if single or multi)
      if (state.pollType !== 'stars') {
        const oLabel = document.createElement('label');
        oLabel.className = 'field-label';
        oLabel.textContent = 'Options';
        root.appendChild(oLabel);

        const list = document.createElement('div');
        list.className = 'options-editor';

        state.options.forEach((opt, idx) => {
          const row = document.createElement('div');
          row.className = 'option-row-edit';

          const inp = document.createElement('input');
          inp.type = 'text';
          inp.placeholder = 'Option ' + (idx + 1);
          inp.value = opt.text;
          inp.maxLength = 120;
          inp.dataset.optIdx = String(idx);
          inp.addEventListener('input', (e) => {
            state.options[idx].text = e.target.value;
          });
          inp.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              if (state.options.length < 30) {
                state.options.splice(idx + 1, 0, { id: '', text: '' });
                render();
                const next = root.querySelector('input[data-opt-idx="' + (idx + 1) + '"]');
                if (next) next.focus();
              }
            }
          });
          row.appendChild(inp);

          if (state.options.length > 2) {
            const rm = document.createElement('button');
            rm.type = 'button';
            rm.className = 'remove-opt-btn';
            rm.innerHTML = '&times;';
            rm.title = 'Remove option';
            rm.addEventListener('click', () => {
              state.options.splice(idx, 1);
              render();
            });
            row.appendChild(rm);
          }

          list.appendChild(row);
        });
        root.appendChild(list);

        const hint = document.createElement('div');
        hint.className = 'add-opt-hint';
        hint.innerHTML = '<span>Press Enter to add another</span>';
        const addBtn = document.createElement('button');
        addBtn.type = 'button';
        addBtn.className = 'text-btn';
        addBtn.textContent = '+ Add option';
        addBtn.addEventListener('click', () => {
          if (state.options.length < 30) {
            state.options.push({ id: '', text: '' });
            render();
            const next = root.querySelector('input[data-opt-idx="' + (state.options.length - 1) + '"]');
            if (next) next.focus();
          }
        });
        hint.appendChild(addBtn);
        root.appendChild(hint);
      }

      // Creator Name (only on create)
      if (!isEdit) {
        const nLabel = document.createElement('label');
        nLabel.className = 'field-label';
        nLabel.textContent = 'Your Name (to edit later)';
        root.appendChild(nLabel);

        const nInput = document.createElement('input');
        nInput.type = 'text';
        nInput.placeholder = 'Nik';
        nInput.value = state.creatorName;
        nInput.maxLength = 60;
        nInput.addEventListener('input', (e) => { state.creatorName = e.target.value; });
        root.appendChild(nInput);
      }

      if (state.error) {
        const err = document.createElement('div');
        err.className = 'error-msg';
        err.textContent = state.error;
        root.appendChild(err);
      }

      const submitBtn = document.createElement('button');
      submitBtn.type = 'button';
      submitBtn.className = 'btn-primary';
      submitBtn.disabled = state.busy;
      submitBtn.textContent = state.busy
        ? (isEdit ? 'Saving...' : 'Creating...')
        : (isEdit ? 'Save Changes' : 'Create Poll');
      submitBtn.addEventListener('click', async () => {
        state.error = '';
        state.busy = true;
        render();
        try {
          if (isEdit) {
            const res = await fetch('/api/polls/' + encodeURIComponent(state.poll.id), {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                question: state.question,
                pollType: state.pollType,
                options: state.options,
                editToken: getEditToken(state.poll.id),
                actorName: state.voterName || getStoredName(),
              }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Could not update poll.');
            state.poll = data.poll;
            state.view = 'vote';
            syncVoteSelectionFromPoll();
            showToast('Poll updated!');
          } else {
            const res = await fetch('/api/polls', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                question: state.question,
                pollType: state.pollType,
                options: state.options,
                creatorName: state.creatorName,
              }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Could not create poll.');
            setStoredName(state.creatorName);
            saveEditToken(data.poll.id, data.editToken);
            state.poll = data.poll;
            state.voterName = state.creatorName;
            state.selectedIds = new Set();
            state.selectedRating = 0;
            state.view = 'vote';
            history.pushState({}, '', '/' + data.poll.id);
            copyLink(location.origin + '/' + data.poll.id);
          }
        } catch (err) {
          state.error = err.message;
        } finally {
          state.busy = false;
          render();
        }
      });
      root.appendChild(submitBtn);

      if (isEdit) {
        const cancelBtn = document.createElement('button');
        cancelBtn.type = 'button';
        cancelBtn.className = 'btn-secondary';
        cancelBtn.textContent = 'Cancel';
        cancelBtn.addEventListener('click', () => {
          state.view = 'vote';
          state.error = '';
          render();
        });
        root.appendChild(cancelBtn);
      }
    }

    function renderPollHeader() {
      const p = state.poll;
      const header = document.createElement('div');
      header.className = 'poll-header';

      const left = document.createElement('div');
      const h1 = document.createElement('h1');
      h1.textContent = p.question;
      left.appendChild(h1);

      const meta = document.createElement('div');
      meta.className = 'poll-meta';
      const typeLabel =
        p.pollType === 'stars' ? '1–5 Stars' : p.pollType === 'multi' ? 'Pick Many' : 'Pick One';
      const voteWord = p.totalVotes === 1 ? 'vote' : 'votes';
      meta.innerHTML = '<span class="pill">' + typeLabel + '</span>' +
        '<span>by ' + p.creatorName.replace(/</g, '&lt;') + '</span>' +
        '<span>&bull; ' + p.totalVotes + ' ' + voteWord + '</span>';
      left.appendChild(meta);
      header.appendChild(left);

      const actions = document.createElement('div');
      actions.className = 'icon-actions';

      // Results toggle button
      const resBtn = document.createElement('button');
      resBtn.type = 'button';
      resBtn.className = 'icon-btn' + (state.view === 'results' ? ' active' : '');
      resBtn.title = state.view === 'results' ? 'Back to vote' : 'See results';
      resBtn.innerHTML = ICONS.results;
      resBtn.addEventListener('click', () => {
        state.view = state.view === 'results' ? 'vote' : 'results';
        state.error = '';
        render();
      });
      actions.appendChild(resBtn);

      // Edit button (if creator)
      if (canEditPoll()) {
        const editBtn = document.createElement('button');
        editBtn.type = 'button';
        editBtn.className = 'icon-btn';
        editBtn.title = 'Edit poll';
        editBtn.innerHTML = ICONS.edit;
        editBtn.addEventListener('click', enterEditMode);
        actions.appendChild(editBtn);
      }

      header.appendChild(actions);
      return header;
    }

    function renderShareStrip() {
      const url = location.origin + '/' + state.poll.id;
      const strip = document.createElement('div');
      strip.className = 'share-strip';

      const copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className = 'share-btn';
      copyBtn.innerHTML = ICONS.copy + '<span>Copy Link</span>';
      copyBtn.addEventListener('click', () => copyLink(url));
      strip.appendChild(copyBtn);

      if (navigator.share) {
        const shareBtn = document.createElement('button');
        shareBtn.type = 'button';
        shareBtn.className = 'share-btn';
        shareBtn.innerHTML = ICONS.share + '<span>Share</span>';
        shareBtn.addEventListener('click', async () => {
          try {
            await navigator.share({
              title: state.poll.question,
              text: state.poll.question,
              url,
            });
          } catch {}
        });
        strip.appendChild(shareBtn);
      }

      return strip;
    }

    function renderVoteView() {
      const p = state.poll;
      slugBadge.textContent = '/' + p.id;
      root.innerHTML = '';
      root.appendChild(renderPollHeader());

      if (p.pollType === 'stars') {
        const picker = document.createElement('div');
        picker.className = 'stars-picker';
        const labels = ['', 'Terrible', 'Meh', 'Okay', 'Good', 'Amazing'];
        for (let i = 1; i <= 5; i++) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'star-btn' + (i <= state.selectedRating ? ' lit' : '');
          btn.innerHTML = ICONS.star;
          btn.setAttribute('aria-label', i + ' stars');
          btn.addEventListener('click', () => {
            state.selectedRating = i;
            render();
          });
          picker.appendChild(btn);
        }
        root.appendChild(picker);

        const cap = document.createElement('div');
        cap.className = 'star-caption';
        cap.textContent = state.selectedRating ? state.selectedRating + '/5 — ' + labels[state.selectedRating] : 'Tap a star to rate';
        root.appendChild(cap);
      } else {
        const list = document.createElement('div');
        list.className = 'vote-list';
        p.options.forEach((opt) => {
          const selected = state.selectedIds.has(opt.id);
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'vote-option' + (selected ? ' selected' : '');

          const ind = document.createElement('span');
          ind.className = 'indicator' + (p.pollType === 'multi' ? ' square' : '');
          if (selected) ind.innerHTML = ICONS.check;

          const txt = document.createElement('span');
          txt.textContent = opt.text;

          btn.appendChild(ind);
          btn.appendChild(txt);
          btn.addEventListener('click', () => {
            if (p.pollType === 'single') {
              state.selectedIds = new Set([opt.id]);
            } else {
              if (state.selectedIds.has(opt.id)) state.selectedIds.delete(opt.id);
              else state.selectedIds.add(opt.id);
            }
            render();
          });
          list.appendChild(btn);
        });
        root.appendChild(list);
      }

      const nLabel = document.createElement('label');
      nLabel.className = 'field-label';
      nLabel.textContent = 'Your Name or Alias';
      root.appendChild(nLabel);

      const nInput = document.createElement('input');
      nInput.type = 'text';
      nInput.placeholder = 'Enter your name';
      nInput.value = state.voterName;
      nInput.maxLength = 60;
      nInput.addEventListener('input', (e) => {
        state.voterName = e.target.value;
        // Update submit button text live & edit button visibility without losing input focus
        const btn = document.getElementById('vote-submit-btn');
        if (btn && !state.busy) {
          btn.textContent = hasVotedWithCurrentName() ? 'Change Your Vote' : 'Submit';
        }
      });
      root.appendChild(nInput);

      if (state.error) {
        const err = document.createElement('div');
        err.className = 'error-msg';
        err.textContent = state.error;
        root.appendChild(err);
      }

      const submitBtn = document.createElement('button');
      submitBtn.id = 'vote-submit-btn';
      submitBtn.type = 'button';
      submitBtn.className = 'btn-primary';
      submitBtn.disabled = state.busy;
      submitBtn.textContent = state.busy
        ? 'Submitting...'
        : (hasVotedWithCurrentName() ? 'Change Your Vote' : 'Submit');
      submitBtn.addEventListener('click', async () => {
        state.error = '';
        state.busy = true;
        render();
        try {
          const payload = {
            voterName: state.voterName,
            rating: state.selectedRating,
            optionIds: Array.from(state.selectedIds),
          };
          const res = await fetch('/api/polls/' + encodeURIComponent(p.id) + '/vote', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || 'Could not submit vote.');
          setStoredName(state.voterName);
          state.poll = data.poll;
          state.view = 'results';
          showToast('Vote saved!');
        } catch (err) {
          state.error = err.message;
        } finally {
          state.busy = false;
          render();
        }
      });
      root.appendChild(submitBtn);
      root.appendChild(renderShareStrip());
    }

    function renderResultsView() {
      const p = state.poll;
      slugBadge.textContent = '/' + p.id;
      root.innerHTML = '';
      root.appendChild(renderPollHeader());

      if (p.pollType === 'stars') {
        const summary = document.createElement('div');
        summary.className = 'star-summary';
        summary.innerHTML =
          '<div class="star-avg">' + (p.totalVotes ? p.results.average.toFixed(1) : '—') + ' <span style="color:var(--star)">★</span></div>' +
          '<div class="star-avg-sub">' + p.totalVotes + ' ' + (p.totalVotes === 1 ? 'rating' : 'ratings') + '</div>';
        root.appendChild(summary);

        const list = document.createElement('div');
        list.className = 'results-list';
        for (let star = 5; star >= 1; star--) {
          const count = p.results.distribution[star] || 0;
          const pct = p.totalVotes ? Math.round((count / p.totalVotes) * 100) : 0;
          const item = document.createElement('div');
          item.className = 'result-item';
          item.innerHTML =
            '<div class="result-bar" style="width:' + pct + '%"></div>' +
            '<div class="result-content">' +
              '<span class="result-title">' + star + ' ★</span>' +
              '<span class="result-stats">' + count + ' (' + pct + '%)</span>' +
            '</div>';
          const votersForStar = p.voters.filter((v) => v.selection.rating === star);
          if (votersForStar.length) {
            const chips = document.createElement('div');
            chips.className = 'voter-chips';
            votersForStar.forEach((v) => {
              const chip = document.createElement('span');
              chip.className = 'voter-chip';
              chip.textContent = v.name;
              chips.appendChild(chip);
            });
            item.appendChild(chips);
          }
          list.appendChild(item);
        }
        root.appendChild(list);
      } else {
        const list = document.createElement('div');
        list.className = 'results-list';
        const denom = p.totalVotes || 0;
        p.options.forEach((opt) => {
          const count = p.results.counts[opt.id] || 0;
          const pct = denom ? Math.round((count / denom) * 100) : 0;
          const item = document.createElement('div');
          item.className = 'result-item';
          item.innerHTML =
            '<div class="result-bar" style="width:' + pct + '%"></div>' +
            '<div class="result-content">' +
              '<span class="result-title"></span>' +
              '<span class="result-stats">' + count + ' (' + pct + '%)</span>' +
            '</div>';
          item.querySelector('.result-title').textContent = opt.text;

          const names = p.results.votersByOption[opt.id] || [];
          if (names.length) {
            const chips = document.createElement('div');
            chips.className = 'voter-chips';
            names.forEach((name) => {
              const chip = document.createElement('span');
              chip.className = 'voter-chip';
              chip.textContent = name;
              chips.appendChild(chip);
            });
            item.appendChild(chips);
          }
          list.appendChild(item);
        });
        root.appendChild(list);
      }

      const backBtn = document.createElement('button');
      backBtn.type = 'button';
      backBtn.className = 'btn-secondary';
      backBtn.textContent = hasVotedWithCurrentName() ? 'Change Your Vote' : 'Vote on This Poll';
      backBtn.addEventListener('click', () => {
        state.view = 'vote';
        syncVoteSelectionFromPoll();
        render();
      });
      root.appendChild(backBtn);
      root.appendChild(renderShareStrip());
    }

    function renderNotFound() {
      slugBadge.textContent = '404';
      root.innerHTML =
        '<h1>Poll not found</h1>' +
        '<p style="color:var(--text-secondary);font-size:15px;margin:10px 0 0;">We couldn’t find a poll at <code>/' +
        String(state.notFoundSlug || '').replace(/</g, '&lt;') +
        '</code>.</p>' +
        '<button type="button" class="btn-primary" id="new-poll-btn">Make a New Poll</button>';
      document.getElementById('new-poll-btn').addEventListener('click', () => {
        history.pushState({}, '', '/');
        state.notFoundSlug = null;
        state.view = 'create';
        render();
      });
    }

    function render() {
      if (state.notFoundSlug) return renderNotFound();
      if (state.view === 'create') return renderCreateOrEdit(false);
      if (state.view === 'edit') return renderCreateOrEdit(true);
      if (state.view === 'results') return renderResultsView();
      return renderVoteView();
    }

    window.addEventListener('popstate', () => {
      location.reload();
    });

    if (state.poll) {
      syncVoteSelectionFromPoll();
    }
    render();
  </script>
</body>
</html>`;
}
