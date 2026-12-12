
'use strict';

// V2 — Interactive Ladder Logic Builder

function plcLadderHTML() {
  return `
    <section class="subpanel" id="plcLadderBuilder">
      <h3>Interactive Ladder Logic Builder</h3>
      <p class="footNote">
        Build a series rung using XIC and XIO contacts.
        Watch the simulated OTE respond to input changes.
      </p>

      <h4>Virtual PLC Input Tags</h4>
      <div class="ladderBits">
        <label><input type="checkbox" data-bit="Part_Present"> Part_Present</label>
        <label><input type="checkbox" data-bit="Jam_Detected"> Jam_Detected</label>
        <label><input type="checkbox" data-bit="Auto_Mode" checked> Auto_Mode</label>
      </div>

      <h4>Add a Contact</h4>
      <div class="ladderControls">
        <select id="ladderType" aria-label="Instruction">
          <option value="XIC">XIC — Examine If Closed</option>
          <option value="XIO">XIO — Examine If Open</option>
        </select>
        <select id="ladderTag" aria-label="Tag">
          <option>Part_Present</option>
          <option>Jam_Detected</option>
          <option>Auto_Mode</option>
        </select>
        <button type="button" id="ladderAdd">ADD CONTACT</button>
        <button type="button" id="ladderReset">RESET RUNG</button>
      </div>

      <h4>Rung 000 — Conveyor Command</h4>
      <div class="ladderDiagram" aria-label="Live simulated ladder rung">
        <div class="ladderRail"></div>
        <div id="ladderContacts" style="display:flex"></div>
        <div class="ladderCoil" id="ladderCoil">
          ( )<br>Conveyor_Command
        </div>
        <div class="ladderRail"></div>
      </div>

      <p class="ladderStatus" id="ladderStatus" aria-live="polite"></p>
      <p class="footNote">
        XIC passes when its bit is 1. XIO passes when its bit is 0.
        Series contacts use AND logic. Green contacts indicate a true
        logical path through that instruction, not physical voltage.
        Maximum five contacts. RESET RUNG restores contacts but retains
        input states. With no contacts, the OTE is unconditional.
        Training only: not a PLC connection or machine safety circuit.
        PLC scan timing and physical I/O are not simulated.
      </p>
    </section>
  `;
}

function plcLadderInit() {
  const root = document.getElementById('plcLadderBuilder');
  if (!root || root.dataset.ladderReady === '1') return;

  const el = id => root.querySelector('#' + id);
  const bits = {
    Part_Present: false,
    Jam_Detected: false,
    Auto_Mode: true
  };
  const defaults = [
    { type: 'XIC', tag: 'Part_Present' },
    { type: 'XIO', tag: 'Jam_Detected' }
  ];
  const maxContacts = 5;
  let contacts = defaults.map(c => ({ ...c }));

  function validTag(tag) {
    return Object.prototype.hasOwnProperty.call(bits, tag);
  }

  function evaluate(contact) {
    if (!validTag(contact.tag)) return false;
    if (contact.type === 'XIC') return bits[contact.tag];
    if (contact.type === 'XIO') return !bits[contact.tag];
    return false;
  }

  function render() {
    let power = true;
    el('ladderContacts').innerHTML = contacts.map((contact, i) => {
      power = power && evaluate(contact);
      const symbol = contact.type === 'XIC' ? '—| |—' : '—|/|—';
      return `
        <div class="ladderContact ${power ? 'on' : ''}">
          ${symbol}
          <small>${contact.type} ${contact.tag}</small>
          <button type="button" data-remove="${i}">REMOVE</button>
        </div>
      `;
    }).join('');

    el('ladderCoil').classList.toggle('on', power);
    el('ladderAdd').disabled = contacts.length >= maxContacts;
    el('ladderStatus').textContent =
      'Conveyor_Command OTE = ' + (power ? '1 (ON)' : '0 (OFF)') +
      ' | Part_Present=' + Number(bits.Part_Present) +
      ' | Jam_Detected=' + Number(bits.Jam_Detected) +
      ' | Auto_Mode=' + Number(bits.Auto_Mode) +
      ' | Contacts: ' + contacts.length + '/' + maxContacts +
      (contacts.length === 0 ? ' | Unconditional rung — OTE always ON.' : '');
  }

  // Initialize and update virtual BOOL tags.
  root.querySelectorAll('[data-bit]').forEach(box => {
    const tag = box.dataset.bit;
    if (!validTag(tag)) return;
    bits[tag] = box.checked;
    box.addEventListener('change', () => {
      bits[tag] = box.checked;
      render();
    });
  });

  // Add a validated series contact.
  el('ladderAdd').addEventListener('click', () => {
    if (contacts.length >= maxContacts) return;
    const type = el('ladderType').value;
    const tag = el('ladderTag').value;
    if (!['XIC', 'XIO'].includes(type) || !validTag(tag)) return;
    contacts.push({ type, tag });
    render();
  });

  // Restore the original contacts without changing input tags.
  el('ladderReset').addEventListener('click', () => {
    contacts = defaults.map(c => ({ ...c }));
    render();
  });

  // Remove an individual contact.
  el('ladderContacts').addEventListener('click', event => {
    const button = event.target.closest('[data-remove]');
    if (!button) return;
    const index = Number(button.dataset.remove);
    if (!Number.isInteger(index) || index < 0 || index >= contacts.length) return;
    contacts.splice(index, 1);
    render();
  });

  root.dataset.ladderReady = '1';
  render();
}