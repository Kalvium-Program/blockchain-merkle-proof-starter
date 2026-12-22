(() => {
  'use strict';
  const START = ["T1|Kiran>Meera|INR 850", "T2|Ravi>Canteen|INR 120", "T3|Sana>Land Office|INR 1200", "T4|Joseph>Asha|INR 3000", "T5|Devi>Pharmacy|INR 460", "T6|Ananya>Land Office|INR 4500", "T7|Farhan>Library|INR 75", "T8|Priya>Rahul|INR 2000"];
  const $ = (id) => document.getElementById(id);
  const H = (s) => sha256(s);
  const TASKS = {
    1: ['Build the root', 'Click Reset block. Read how the eight payment hashes are paired and hashed up to one Merkle root. Capture this screen.', null],
    2: ['Change one payment', 'Change only the amount in T3 from 1200 to 1290. Watch which nodes change. Then answer the question below and capture the tree, the summary and your answer in one screenshot.',
        'Q1. Block 1207 has eight payments. In your own words, explain how its Merkle root is formed and what happened to the root, and to the other nodes, when you changed one payment.'],
    3: ['Prove one payment', 'Click Reset block. Select T6 (Ananya), then click Show proof. Answer the question below and capture the proof, the verdict and your answer in one screenshot.',
        'Q2. A phone wallet wants to check that Ananya’s payment (T6) is in Block 1207. Using your proof, explain why it does not need to download the whole block.']
  };
  let txs = [...START], task = 1, pick = 5, trusted = '';
  const notes = { 2: '', 3: '' };

  function build(list) {
    const levels = [list.map(H)];
    while (levels.at(-1).length > 1) {
      const lv = levels.at(-1), up = [];
      for (let i = 0; i < lv.length; i += 2) up.push(H(lv[i] + lv[i + 1]));
      levels.push(up);
    }
    return levels;
  }
  const ref = build(START);
  trusted = ref.at(-1)[0];

  function proofFor(levels, i) {
    const out = [];
    for (const lv of levels.slice(0, -1)) { const s = i ^ 1; out.push([s < i ? 'left' : 'right', lv[s]]); i >>= 1; }
    return out;
  }
  function pathSet(i, levels) { const s = new Set(); for (let l = 0; l < levels.length; l++) { s.add(l + ':' + i); i >>= 1; } return s; }
  function sibSet(i, levels) { const s = new Set(); for (let l = 0; l < levels.length - 1; l++) { s.add(l + ':' + (i ^ 1)); i >>= 1; } return s; }

  function renderTxs() {
    $('txs').innerHTML = txs.map((t, i) => `<li>${task === 3 ? `<label class="pick"><input type="radio" name="pick" value="${i}" ${i === pick ? 'checked' : ''}> Prove</label>` : ''}<input type="text" data-i="${i}" aria-label="Payment T${i + 1}" value="${t.replace(/"/g, '&quot;')}" class="${t !== START[i] ? 'changed' : ''}" spellcheck="false" autocomplete="off"></li>`).join('');
  }

  function render(showProof = false) {
    const levels = build(txs);
    const changed = new Set();
    levels.forEach((lv, l) => lv.forEach((h, i) => { if (h !== ref[l][i]) changed.add(l + ':' + i); }));
    const total = levels.reduce((n, lv) => n + lv.length, 0);
    const path = showProof ? pathSet(pick, levels) : new Set();
    const sibs = showProof ? sibSet(pick, levels) : new Set();
    const names = (l, i) => l === 0 ? `T${i + 1} leaf` : l === levels.length - 1 ? 'root' : l === levels.length - 2 ? ['left half', 'right half'][i] : `pair ${i + 1}`;
    $('tree').innerHTML = levels.slice().reverse().map((lv, r) => {
      const l = levels.length - 1 - r;
      return `<div class="level" style="grid-template-columns:repeat(${lv.length},minmax(0,1fr))">${lv.map((h, i) => {
        const k = l + ':' + i;
        const cls = changed.has(k) ? 'changed' : sibs.has(k) ? 'sib' : path.has(k) ? 'path' : '';
        return `<div class="node ${cls}"><small>${names(l, i)}</small>${h.slice(0, 8)}</div>`;
      }).join('')}</div>`;
    }).join('');
    const root = levels.at(-1)[0];
    $('root').textContent = root;
    $('trusted').textContent = trusted;
    const edited = txs.map((t, i) => t !== START[i] ? `T${i + 1}` : null).filter(Boolean);
    $('summary').textContent = changed.size === 0
      ? `Root matches the trusted header. Levels: ${levels.map((lv) => lv.length).join(' → ')}. ${total} hashes in the tree.`
      : `Edited: ${edited.join(', ')}. ${changed.size} of ${total} nodes changed. Root no longer matches the trusted header.`;
    $('proof').hidden = !showProof;
    if (showProof) {
      const prf = proofFor(levels, pick);
      let h = H(txs[pick]);
      const rows = [`Hash T${pick + 1}: <code>${txs[pick]}</code> → <code>${h.slice(0, 16)}…</code>`];
      prf.forEach(([side, s], n) => {
        h = side === 'left' ? H(s + h) : H(h + s);
        rows.push(`Join with proof hash ${n + 1} on the <b>${side}</b> <code>${s.slice(0, 16)}…</code> → <code>${h.slice(0, 16)}…</code>`);
      });
      $('steps').innerHTML = rows.map((r) => `<li>${r}</li>`).join('');
      const ok = h === trusted;
      $('verdict').className = 'verdict ' + (ok ? 'ok' : 'bad');
      $('verdict').textContent = ok
        ? `✓ Rebuilt root matches the trusted header. T${pick + 1} is included. Proof size: ${prf.length} hashes instead of ${txs.length - 1} other payments.`
        : `✗ Rebuilt root does not match the trusted header. Reset the block or check the payment text.`;
    }
  }

  function setTask(n) {
    task = n;
    document.querySelectorAll('[data-task]').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.task === n)));
    $('task-title').textContent = `Task ${n}: ${TASKS[n][0]}`;
    $('task-help').textContent = TASKS[n][1];
    $('prove').hidden = n !== 3;
    $('note-box').hidden = !TASKS[n][2];
    if (TASKS[n][2]) { $('note-q').textContent = TASKS[n][2]; $('note').value = notes[n]; count(); }
    renderTxs(); render(false);
  }
  function count() { $('count').textContent = ($('note').value.trim().match(/\S+/g) || []).length; }

  document.querySelectorAll('[data-task]').forEach((b) => b.addEventListener('click', () => setTask(+b.dataset.task)));
  $('txs').addEventListener('input', (e) => {
    const i = e.target.dataset.i; if (i === undefined) return;
    txs[i] = e.target.value; e.target.classList.toggle('changed', txs[i] !== START[i]); render(false);
  });
  $('txs').addEventListener('change', (e) => { if (e.target.name === 'pick') { pick = +e.target.value; render(false); } });
  $('reset').addEventListener('click', () => { txs = [...START]; renderTxs(); render(false); });
  $('prove').addEventListener('click', () => render(true));
  $('note').addEventListener('input', () => { notes[task] = $('note').value; count(); });
  setTask(1);
})();
