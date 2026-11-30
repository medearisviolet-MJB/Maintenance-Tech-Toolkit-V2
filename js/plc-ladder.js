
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

      <style>
        #plcLadderBuilder .ladderBits {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          margin: 16px 0;
        }
        #plcLadderBuilder .ladderBits label {
          background: #17344c;
          padding: 12px;
          border-radius: 7px;
          cursor: pointer;
        }
        #plcLadderBuilder .ladderControls {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin: 15px 0;
        }
        #plcLadderBuilder select,
        #plcLadderBuilder button {
          padding: 10px;
          color: white;
          background: #17344c;
          border: 1px solid #6e8ca4;
          border-radius: 6px;
        }
        #plcLadderBuilder button {
          background: #28608a;
          cursor: pointer;
        }
        #plcLadderBuilder .ladderDiagram {
          display: flex;
          align-items: center;
          overflow-x: auto;
          padding: 28px 8px;
          background: #0c2335;
          border: 1px solid #36546d;
          border-radius: 8px;
        }
        #plcLadderBuilder .ladderRail {
          height: 74px;
          border-left: 4px solid #7b9ab1;
        }
        #plcLadderBuilder .ladderRail:last-child {
          margin-left: auto;
        }
        #plcLadderBuilder .ladderContact,
        #plcLadderBuilder .ladderCoil {
          min-width: 112px;
          text-align: center;
          border-top: 3px solid #708ba0;
          padding: 10px 7px;
          white-space: nowrap;
          color: #a8bfd0;
        }
        #plcLadderBuilder .ladderContact.on,
        #plcLadderBuilder .ladderCoil.on {
          border-color: #42da8e;
          color: #77f2af;
        }
        #plcLadderBuilder .ladderContact small {
          display: block;
          margin-top: 5px;
        }
        #plcLadderBuilder .ladderContact button {
          font-size: 11px;
          padding: 3px 8px;
          margin-top: 5px;
        }
        #plcLadderBuilder .ladderStatus {
          margin-top: 12px;
          font-family: Consolas, monospace;
        }
      </style>

      <h4>Virtual PLC Input Tags</h4>
      <div class="ladderBits">
        <label>
          <input type="checkbox" data-bit="Part_Present">
          Part_Present
        </label>
        <label>
          <input type="checkbox" data-bit="Jam_Detected">
          Jam_Detected
        </label>
        <label>
          <input type="checkbox" data-bit="Auto_Mode" checked>
          Auto_Mode
        </label>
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

        <button type="button" id="ladderAdd">
          ADD CONTACT
        </button>

        <button type="button" id="ladderReset">
          RESET RUNG
        </button>
      </div>

      <h4>Rung 000 — Conveyor Command</h4>

      <div class="ladderDiagram"
           aria-label="Live simulated ladder rung">
        <div class="ladderRail"></div>

        <div id="ladderContacts"
             style="display:flex"></div>

        <div class="ladderCoil" id="ladderCoil">
          ( )<br>Conveyor_Command
        </div>

        <div class="ladderRail"></div>
      </div>

      <p class="ladderStatus" id="ladderStatus"
         aria-live="polite"></p>

      <p class="footNote">
        XIC passes when its bit is 1.
        XIO passes when its bit is 0.
        All contacts are connected in series (AND).
        Training simulation only.
      </p>
    </section>
  `;
}

function plcLadderInit() {
  const root = document.getElementById(
    'plcLadderBuilder'
  );

  if (!root) return;

  const bits = {
    Part_Present: false,
    Jam_Detected: false,
    Auto_Mode: true
  };

  const defaults = [
    { type: 'XIC', tag: 'Part_Present' },
    { type: 'XIO', tag: 'Jam_Detected' }
  ];

  let contacts = defaults.map(c => ({ ...c }));

  function evaluate(contact) {
    return contact.type === 'XIC'
      ? bits[contact.tag]
      : !bits[contact.tag];
  }

  function render() {
    let power = contacts.length > 0;

    root.querySelector('#ladderContacts').innerHTML =
      contacts.map((contact, i) => {
        power = power && evaluate(contact);

        const symbol = contact.type === 'XIC'
          ? '—| |—'
          : '—|/|—';

        return `
          <div class="ladderContact ${power ? 'on' : ''}">
            ${symbol}
            <small>${contact.type} ${contact.tag}</small>
            <button type="button" data-remove="${i}">
              REMOVE
            </button>
          </div>
        `;
      }).join('');

    const energized =
      contacts.length > 0 &&
      contacts.every(evaluate);

    const coil = root.querySelector('#ladderCoil');
    coil.classList.toggle('on', energized);

    root.querySelector('#ladderStatus').textContent =
      'Conveyor_Command OTE = ' +
      (energized ? '1 (ON)' : '0 (OFF)') +
      ' | Part_Present=' + Number(bits.Part_Present) +
      ' | Jam_Detected=' + Number(bits.Jam_Detected) +
      ' | Auto_Mode=' + Number(bits.Auto_Mode);
  }

  // Update virtual PLC bits
  root.querySelectorAll('[data-bit]').forEach(box => {
    box.addEventListener('change', () => {
      bits[box.dataset.bit] = box.checked;
      render();
    });
  });

  // Add a new series contact
  root.querySelector('#ladderAdd').addEventListener(
    'click', () => {
      if (contacts.length >= 5) return;

      contacts.push({
        type: root.querySelector('#ladderType').value,
        tag: root.querySelector('#ladderTag').value
      });

      render();
    }
  );

  // Restore the original rung
  root.querySelector('#ladderReset').addEventListener(
    'click', () => {
      contacts = defaults.map(c => ({ ...c }));
      render();
    }
  );

  // Remove individual contacts
  root.querySelector('#ladderContacts').addEventListener(
    'click', event => {
      const button = event.target.closest('[data-remove]');
      if (!button) return;

      contacts.splice(
        Number(button.dataset.remove), 1
      );

      render();
    }
  );

  render();
}
