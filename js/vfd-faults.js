
'use strict';

// V2 — PowerFlex 525 & 753 Fault Library
// Starter reference; not an exhaustive fault list.

const vfdFaultData = {
  '525': [
    ['F002', 'Auxiliary Input',
      'An external auxiliary trip is active.',
      'Check auxiliary input configuration, wiring and interlocks.'],

    ['F003', 'Power Loss',
      'A supply-power problem was detected under load.',
      'Check incoming three-phase power and input fuses.'],

    ['F004', 'UnderVoltage',
      'DC bus voltage dropped below the minimum.',
      'Check incoming voltage and power interruptions.'],

    ['F005', 'OverVoltage',
      'DC bus voltage exceeded the maximum.',
      'Check line voltage, regeneration and deceleration time.'],

    ['F006', 'Motor Stalled',
      'Motor cannot accelerate or decelerate as commanded.',
      'Inspect mechanical load, acceleration and current limits.'],

    ['F007', 'Motor Overload',
      'The electronic motor overload protection tripped.',
      'Check load, output current and P033 Motor OL Current.'],

    ['F008', 'Heatsink OvrTmp',
      'The drive heatsink temperature is excessive.',
      'Check fans, airflow, heatsink fins and ambient temperature.'],

    ['F012', 'HW OverCurrent',
      'Output current exceeded the hardware current limit.',
      'Check excessive load, motor wiring and configuration.'],

    ['F013', 'Ground Fault',
      'A ground current path was detected at the output.',
      'Isolate power and inspect motor cables and insulation.'],

    ['F029', 'Analog In Loss',
      'A configured analog input signal was lost.',
      'Check analog signal, wiring and loss configuration.'],

    ['F059', 'Safety Open',
      'Drive safety inputs are not both enabled.',
      'Check the approved safety circuit. Never bypass safety devices.'],

    ['F073', 'EN Net Loss',
      'Embedded EtherNet/IP communication was interrupted.',
      'Check network cables, link status and PLC connection.']
  ],

  '753': [
    ['2', 'Auxiliary Input',
      'An auxiliary input interlock is open.',
      'Check assigned digital input and machine interlocks.'],

    ['3', 'Power Loss',
      'DC bus remained below the configured power-loss level.',
      'Check incoming power and power-loss settings.'],

    ['4', 'UnderVoltage',
      'DC bus voltage is below the configured level.',
      'Check incoming power and P11 DC Bus Volts.'],

    ['5', 'OverVoltage',
      'DC bus voltage exceeded its maximum.',
      'Check line voltage, regeneration and deceleration.'],

    ['7', 'Motor Overload',
      'The electronic motor overload function operated.',
      'Check motor current, loading and motor nameplate settings.'],

    ['8', 'Heatsink OvrTemp',
      'Drive heatsink temperature exceeded its limit.',
      'Inspect fans, airflow and heatsink condition.'],

    ['12', 'HW OverCurrent',
      'Output current exceeded the hardware limit.',
      'Inspect motor load and output wiring after isolation.'],

    ['13', 'Ground Fault',
      'Excessive motor/output ground current was detected.',
      'Isolate power and inspect motor and cable insulation.'],

    ['17', 'Input Phase Loss',
      'An input-phase-loss condition was detected.',
      'Check incoming phases, fuses and drive diagnostics.']
  ]
};

function vfdFaultLibraryHTML() {
  return `
    <section id="vfdFaultLibrary" class="subpanel">

      <style>
        #vfdFaultLibrary .vfdSearchRow {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
          margin: 15px 0;
        }

        #vfdFaultLibrary select,
        #vfdFaultLibrary input {
          padding: 12px;
          background: #17344c;
          color: white;
          border: 1px solid #62849f;
          border-radius: 7px;
          min-width: 0;
        }

        #vfdFaultLibrary select {
          flex: 0 0 180px;
        }

        #vfdFaultLibrary input {
          flex: 1 1 190px;
        }

        #vfdFaultLibrary .faultHit {
          background: #102a3b;
          border: 1px solid #48667d;
          border-radius: 8px;
          padding: 14px;
          margin: 12px 0;
        }

        #vfdFaultLibrary .faultHit h4 {
          color: #9bd3ff;
          margin: 0 0 9px;
        }

        #vfdFaultLibrary .faultHit p {
          line-height: 1.5;
          margin: 8px 0;
        }

        #vfdFaultLibrary .vfdWarn {
          border-left: 3px solid #f2bc56;
          padding: 10px;
          background: #293b48;
          border-radius: 4px;
          margin-top: 14px;
        }

        #vfdFaultLibrary a {
          color: #9bd3ff;
          overflow-wrap: anywhere;
        }
      </style>

      <h3>PowerFlex Fault Library</h3>

      <p class="footNote">
        Select a drive and search by fault number,
        name or symptom.
      </p>

      <div class="vfdSearchRow">
        <select id="vfdDrive">
          <option value="525">PowerFlex 525</option>
          <option value="753">PowerFlex 753</option>
        </select>

        <input id="vfdQuery"
               type="search"
               placeholder="Example: F005, overload..."
               autocomplete="off">
      </div>

      <p class="footNote" id="vfdCount"
         aria-live="polite">
        Enter a fault code to begin searching.
      </p>

      <div id="vfdResults"></div>

      <p class="vfdWarn">
        Training reference only. Verify fault information
        against the exact drive and firmware.
        Follow LOTO procedures. VFD DC bus capacitors
        can retain hazardous voltage after power is removed.
        Do not insulation-test a motor through the drive.
      </p>

      <p class="footNote">
        Rockwell reference manuals:
        <a target="_blank" rel="noopener noreferrer"
           href="https://literature.rockwellautomation.com/idc/groups/literature/documents/du/520-du001_-en-e.pdf">
          PowerFlex 525
        </a>
        |
        <a target="_blank" rel="noopener noreferrer"
           href="https://literature.rockwellautomation.com/idc/groups/literature/documents/pm/750-pm001_-en-p.pdf">
          PowerFlex 750 Series
        </a>
      </p>

    </section>
  `;
}

function vfdFaultLibraryInit() {
  const root = document.getElementById('vfdFaultLibrary');
  if (!root) return;

  const drive = root.querySelector('#vfdDrive');
  const query = root.querySelector('#vfdQuery');
  const count = root.querySelector('#vfdCount');
  const results = root.querySelector('#vfdResults');

  function update() {
    const term = query.value.trim().toLowerCase();

    results.replaceChildren();

    if (!term) {
      count.textContent =
        'Enter a fault code or name to search.';
      return;
    }

    const matches = vfdFaultData[drive.value]
      .filter(([code, name, cause, check]) => {
        const text = [
          code, name, cause, check
        ].join(' ').toLowerCase();

        // Accept F005, 005, or 5 for the same fault.
        const numeric = term
          .replace(/^f0*/i, '')
          .replace(/^0+/, '');

        const codeNumber = String(
          Number(code.replace(/^f/i, ''))
        );

        return text.includes(term) ||
          (
            /^f?\d+$/i.test(term) &&
            numeric !== '' &&
            codeNumber === numeric
          );
      });

    count.textContent =
      `${matches.length} matching fault(s) ` +
      `for PowerFlex ${drive.value}`;

    if (!matches.length) {
      const empty = document.createElement('p');
      empty.textContent =
        'No matching entry in this starter library. ' +
        'Check the Rockwell manual linked below.';
      results.appendChild(empty);
      return;
    }

    matches.forEach(([code, name, cause, check]) => {
      const card = document.createElement('article');
      card.className = 'faultHit';

      const heading = document.createElement('h4');
      heading.textContent = `${code} — ${name}`;

      const meaning = document.createElement('p');
      meaning.textContent = `Meaning: ${cause}`;

      const action = document.createElement('p');
      action.textContent = `First checks: ${check}`;

      card.append(heading, meaning, action);
      results.appendChild(card);
    });
  }

  drive.addEventListener('change', update);
  query.addEventListener('input', update);

  update();
}
