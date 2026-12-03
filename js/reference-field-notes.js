
'use strict';

// MTT V2 — Reference / Field Notes
// Notes live in this browser's localStorage, not GitHub.

const MTT_FIELD_NOTES_KEY = 'mtt-v2-field-notes-v1';

function referenceFieldNotesHTML() {
  return `
    <section id="mttFieldNotes" class="subpanel">
      <style>
        #mttFieldNotes .fnPanel {
          background: #112b3e;
          border: 1px solid #486b83;
          border-radius: 9px;
          padding: 14px;
          margin: 12px 0;
        }
        #mttFieldNotes .fnGrid {
          display: grid;
          grid-template-columns:
            repeat(auto-fit, minmax(min(100%, 180px), 1fr));
          gap: 12px;
        }
        #mttFieldNotes label {
          display: grid;
          gap: 6px;
          font-size: 13px;
          color: #c7dce9;
          margin: 10px 0;
        }
        #mttFieldNotes input,
        #mttFieldNotes select,
        #mttFieldNotes textarea {
          width: 100%;
          min-width: 0;
          padding: 10px;
          border-radius: 7px;
          border: 1px solid #7496ad;
          background: #19394e;
          color: white;
          font: inherit;
        }
        #mttFieldNotes textarea {
          resize: vertical;
          min-height: 78px;
        }
        #mttFieldNotes .fnButtons {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
          margin-top: 12px;
        }
        #mttFieldNotes button {
          padding: 10px 13px;
          background: #28638e;
          border: 1px solid #89bee0;
          color: white;
          border-radius: 7px;
          cursor: pointer;
        }
        #mttFieldNotes button[hidden] {
          display: none;
        }
        #mttFieldNotes .fnItem {
          margin: 12px 0;
          padding: 4px 12px 14px;
          background: #0c2839;
          border: 1px solid #486b83;
          border-radius: 9px;
        }
        #mttFieldNotes .fnItem summary {
          color: #9bd3ff;
          padding: 13px 0;
          cursor: pointer;
          font-weight: 700;
          overflow-wrap: anywhere;
        }
        #mttFieldNotes .fnText {
          white-space: pre-wrap;
          overflow-wrap: anywhere;
          line-height: 1.5;
        }
        #mttFieldNotes .fnText strong {
          display: block;
          color: #b4d9ef;
          margin-top: 10px;
        }
        #mttFieldNotes .fnWarning {
          border-left: 4px solid #efbc60;
          background: #293c49;
          padding: 12px;
          border-radius: 6px;
          line-height: 1.5;
          margin: 12px 0;
        }
        #mttFieldNotes .fnStatus {
          color: #b3f5d0;
          margin: 12px 0;
        }
      </style>

      <h3>Field Notes — Maintenance Log</h3>

      <p class="footNote">
        Record machine symptoms, diagnostic findings,
        and repairs. Search and edit your notes later.
      </p>

      <p class="fnWarning">
        Notes are saved only in this browser on this
        device. They do not sync with GitHub, other
        phones, or computers. Export backups regularly.
        Avoid storing passwords or other secrets.
      </p>

      <div class="fnPanel">
        <h4 id="fnFormTitle">Add Field Note</h4>

        <form id="fnForm">
          <div class="fnGrid">

            <label>Date
              <input id="fnDate"
                     type="date"
                     required>
            </label>

            <label>Equipment / Machine
              <input id="fnMachine"
                     type="text"
                     maxlength="100"
                     placeholder="Conveyor 3, filler, pump..."
                     required>
            </label>

            <label>Category
              <select id="fnCategory">
                <option>Electrical</option>
                <option>PLC</option>
                <option>VFD</option>
                <option>Servo & Motion</option>
                <option>Mechanical</option>
                <option>Pneumatics</option>
                <option>Robotics</option>
                <option>Other</option>
              </select>
            </label>
          </div>

          <label>Observed Problem / Alarm
            <textarea id="fnProblem"
                      maxlength="2500"
                      required
                      placeholder="What was the machine doing?">
            </textarea>
          </label>

          <label>Diagnostic Findings
            <textarea id="fnFindings"
                      maxlength="2500"
                      placeholder="Tests performed and observations...">
            </textarea>
          </label>

          <label>Repair / Resolution
            <textarea id="fnFix"
                      maxlength="2500"
                      placeholder="Repair, follow-up, or parts needed...">
            </textarea>
          </label>

          <div class="fnButtons">
            <button type="submit" id="fnSave">
              SAVE NOTE
            </button>

            <button type="button" id="fnCancel" hidden>
              CANCEL EDIT
            </button>
          </div>
        </form>
      </div>

      <div class="fnPanel">
        <h4>Saved Notes</h4>

        <div class="fnGrid">
          <label>Search Notes
            <input id="fnSearch"
                   type="search"
                   placeholder="machine, fault, repair...">
          </label>

          <label>Category Filter
            <select id="fnFilter">
              <option value="all">All Categories</option>
              <option>Electrical</option>
              <option>PLC</option>
              <option>VFD</option>
              <option>Servo & Motion</option>
              <option>Mechanical</option>
              <option>Pneumatics</option>
              <option>Robotics</option>
              <option>Other</option>
            </select>
          </label>
        </div>

        <p id="fnCount" class="footNote"></p>

        <div id="fnList"></div>

        <div class="fnButtons">
          <button id="fnExport" type="button">
            EXPORT JSON BACKUP
          </button>
        </div>

        <label>Restore / Merge Backup
          <input id="fnImport"
                 type="file"
                 accept=".json,application/json">
        </label>

        <p id="fnStatus" class="fnStatus"
           aria-live="polite"></p>
      </div>
    </section>
  `;
}

function referenceFieldNotesInit() {
  const root = document.getElementById('mttFieldNotes');

  if (!root || root.dataset.ready === '1') return;

  root.dataset.ready = '1';

  const el = id => root.querySelector('#' + id);

  let notes = [];
  let editingId = null;

  function message(text, error = false) {
    el('fnStatus').textContent = text;
    el('fnStatus').style.color =
      error ? '#ffb0a8' : '#b3f5d0';
  }

  function normalize(n) {
    if (!n || typeof n !== 'object') return null;

    if (
      typeof n.machine !== 'string' ||
      !n.machine.trim() ||
      typeof n.problem !== 'string' ||
      !n.problem.trim()
    ) return null;

    return {
      id: typeof n.id === 'string' &&
        n.id.length > 0 &&
        n.id.length < 100
          ? n.id
          : `${Date.now()}-${Math.random()}`,

      date: typeof n.date === 'string' &&
        /^\d{4}-\d{2}-\d{2}$/.test(n.date)
          ? n.date
          : '2000-01-01',

      category: typeof n.category === 'string'
        ? n.category.slice(0, 50)
        : 'Other',

      machine: n.machine.slice(0, 100),
      problem: n.problem.slice(0, 2500),

      findings: typeof n.findings === 'string'
        ? n.findings.slice(0, 2500)
        : '',

      fix: typeof n.fix === 'string'
        ? n.fix.slice(0, 2500)
        : '',

      updatedAt: typeof n.updatedAt === 'string'
        ? n.updatedAt
        : ''
    };
  }

  function persist(next) {
    try {
      localStorage.setItem(
        MTT_FIELD_NOTES_KEY,
        JSON.stringify(next)
      );

      notes = next;
      return true;

    } catch (error) {
      message(
        'Save failed. Browser storage may be blocked or full.',
        true
      );
      return false;
    }
  }

  // Load notes previously saved in this browser.
  try {
    const stored = JSON.parse(
      localStorage.getItem(MTT_FIELD_NOTES_KEY) || '[]'
    );

    if (Array.isArray(stored)) {
      notes = stored.map(normalize).filter(Boolean);
    }

  } catch (error) {
    message(
      'Could not read saved notes. Existing storage was not changed.',
      true
    );
  }

  function localDate() {
    const d = new Date();

    return (
      `${d.getFullYear()}-` +
      `${String(d.getMonth() + 1).padStart(2, '0')}-` +
      `${String(d.getDate()).padStart(2, '0')}`
    );
  }

  function clearForm() {
    editingId = null;

    el('fnForm').reset();
    el('fnDate').value = localDate();

    el('fnFormTitle').textContent = 'Add Field Note';
    el('fnSave').textContent = 'SAVE NOTE';
    el('fnCancel').hidden = true;
  }

  function textRow(parent, heading, value) {
    const box = document.createElement('div');
    box.className = 'fnText';

    const title = document.createElement('strong');
    title.textContent = heading;

    const body = document.createElement('span');
    body.textContent = value || '—';

    box.append(title, body);
    parent.appendChild(box);
  }

  function render() {
    const query = el('fnSearch')
      .value.toLowerCase().trim();

    const category = el('fnFilter').value;

    const matching = notes.filter(n =>
      (category === 'all' || n.category === category) &&
      [
        n.date,
        n.category,
        n.machine,
        n.problem,
        n.findings,
        n.fix
      ].join(' ').toLowerCase().includes(query)
    ).sort((a, b) =>
      b.date.localeCompare(a.date) ||
      b.updatedAt.localeCompare(a.updatedAt)
    );

    el('fnCount').textContent =
      `${matching.length} of ${notes.length} saved notes`;

    const list = el('fnList');
    list.replaceChildren();

    if (!matching.length) {
      const p = document.createElement('p');
      p.textContent = 'No matching notes yet.';
      list.appendChild(p);
    }

    for (const n of matching) {
      const card = document.createElement('details');
      card.className = 'fnItem';

      const summary = document.createElement('summary');

      summary.textContent =
        `${n.date} — ${n.machine} (${n.category})`;

      card.appendChild(summary);

      textRow(card, 'Observed Problem', n.problem);
      textRow(card, 'Diagnostic Findings', n.findings);
      textRow(card, 'Repair / Resolution', n.fix);

      const buttons = document.createElement('div');
      buttons.className = 'fnButtons';

      for (const [label, action] of [
        ['EDIT', 'edit'],
        ['DELETE', 'delete']
      ]) {
        const btn = document.createElement('button');

        btn.type = 'button';
        btn.textContent = label;
        btn.dataset.action = action;
        btn.dataset.id = n.id;

        buttons.appendChild(btn);
      }

      card.appendChild(buttons);
      list.appendChild(card);
    }
  }

  // Save a new note or update an existing one.
  el('fnForm').addEventListener('submit', event => {
    event.preventDefault();

    if (!el('fnForm').reportValidity()) return;

    const old = notes.find(n => n.id === editingId);

    const note = normalize({
      id: old
        ? old.id
        : `${Date.now()}-${Math.random().toString(36).slice(2)}`,

      date: el('fnDate').value,
      machine: el('fnMachine').value.trim(),
      category: el('fnCategory').value,
      problem: el('fnProblem').value.trim(),
      findings: el('fnFindings').value.trim(),
      fix: el('fnFix').value.trim(),
      updatedAt: new Date().toISOString()
    });

    if (!note) return;

    const next = old
      ? notes.map(n => n.id === old.id ? note : n)
      : [...notes, note];

    if (!persist(next)) return;

    clearForm();
    render();

    message(
      old
        ? 'Note updated and saved.'
        : 'Note saved in this browser.'
    );
  });

  el('fnCancel').addEventListener('click', clearForm);

  // Edit or delete an entry.
  el('fnList').addEventListener('click', event => {
    const button = event.target.closest(
      'button[data-action]'
    );

    if (!button) return;

    const note = notes.find(
      n => n.id === button.dataset.id
    );

    if (!note) return;

    if (button.dataset.action === 'edit') {
      editingId = note.id;

      el('fnDate').value = note.date;
      el('fnMachine').value = note.machine;
      el('fnCategory').value = note.category;
      el('fnProblem').value = note.problem;
      el('fnFindings').value = note.findings;
      el('fnFix').value = note.fix;

      el('fnFormTitle').textContent = 'Edit Field Note';
      el('fnSave').textContent = 'UPDATE NOTE';
      el('fnCancel').hidden = false;

      el('fnForm').scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });

    } else if (button.dataset.action === 'delete') {
      if (!confirm(
        `Delete note for ${note.machine}?`
      )) return;

      if (persist(
        notes.filter(n => n.id !== note.id)
      )) {
        if (editingId === note.id) clearForm();

        render();
        message('Note deleted.');
      }
    }
  });

  el('fnSearch').addEventListener('input', render);
  el('fnFilter').addEventListener('change', render);

  // Export an independent JSON backup.
  el('fnExport').addEventListener('click', () => {
    const backup = {
      format: 'mtt-v2-field-notes',
      version: 1,
      exportedAt: new Date().toISOString(),
      notes
    };

    const blob = new Blob(
      [JSON.stringify(backup, null, 2)],
      { type: 'application/json' }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');

    link.href = url;
    link.download =
      `mtt-field-notes-${localDate()}.json`;

    document.body.appendChild(link);

    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);

    message(
      'Backup requested. Verify that the JSON file was saved.'
    );
  });

  // Import backup notes without replacing current entries.
  el('fnImport').addEventListener(
    'change',
    async event => {
      const input = event.target;
      const file = input.files[0];

      if (!file) return;

      try {
        if (file.size > 2000000) {
          throw new Error('Backup is too large.');
        }

        const backup = JSON.parse(
          await file.text()
        );

        if (
          backup.format !== 'mtt-v2-field-notes' ||
          !Array.isArray(backup.notes) ||
          backup.notes.length > 2000
        ) {
          throw new Error(
            'Not an MTT V2 Field Notes backup.'
          );
        }

        const known = new Set(
          notes.map(n => n.id)
        );

        const additions = [];

        for (const raw of backup.notes) {
          const note = normalize(raw);

          if (note && !known.has(note.id)) {
            additions.push(note);
            known.add(note.id);
          }
        }

        if (!additions.length) {
          message(
            'No new notes in this backup. Existing notes were kept.'
          );

        } else if (
          persist([...notes, ...additions])
        ) {
          render();

          message(
            `Imported ${additions.length} note(s). ` +
            'Existing notes were kept.'
          );
        }

      } catch (error) {
        message(
          `Import failed: ${error.message}`,
          true
        );

      } finally {
        input.value = '';
      }
    }
  );

  clearForm();
  render();
}
