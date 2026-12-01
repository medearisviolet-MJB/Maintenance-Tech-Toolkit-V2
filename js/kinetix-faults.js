
'use strict';

// MTT V2 — Kinetix 5500 / 5700 Fault Finder
// Starter reference, not an exhaustive fault table.

const kinetixFaultEntries = [
  ['FLT S07', 'Motor Thermal Overload', 'both',
    'Motor thermal overload factory limit was reached.',
    'Review motor load, thermal history, motor data and commanded motion.'],

  ['FLT S33', 'DC Bus Undervoltage', 'both',
    'DC bus voltage fell below its factory limit.',
    'Check recorded fault history, incoming power and DC bus supply.'],

  ['FLT S35', 'DC Bus Overvoltage', 'both',
    'DC bus voltage exceeded its factory limit.',
    'Review supply conditions, deceleration, regeneration and braking design.'],

  ['FLT S49', 'Brake Slip', 'both',
    'The axis reports a brake-slip exception.',
    'Secure suspended loads. Check brake operation and feedback using approved procedures.'],

  ['FLT S50', 'Positive Hardware Overtravel', 'both',
    'The positive hardware travel limit was reached.',
    'Inspect the positive limit input, axis position and commanded travel. Never bypass the limit.'],

  ['FLT S51', 'Negative Hardware Overtravel', 'both',
    'The negative hardware travel limit was reached.',
    'Inspect the negative limit input, axis position and commanded travel. Never bypass the limit.'],

  ['FLT S54', 'Excessive Position Error', 'both',
    'Actual position failed to follow commanded position within tolerance.',
    'Review following error, mechanical binding, feedback, commanded acceleration and tuning.'],

  ['FLT S55', 'Excessive Velocity Error', 'both',
    'Actual velocity differed excessively from the commanded velocity.',
    'Review speed error, motion profile, load, motor sizing and feedback.'],

  ['NODE FLT 06', 'Lost Controller Connection', 'both',
    'The servo drive lost its controller connection.',
    'Check controller diagnostics, network switches, Ethernet connections and drive communication status.'],

  ['FLT S10', 'Inverter Overcurrent', '5500',
    'Inverter current exceeded its fault threshold.',
    'Investigate motor load and output wiring using approved de-energized procedures.'],

  ['FLT S45', 'Motor Feedback Communication Loss', '5500',
    'Motor feedback communication was lost.',
    'Check feedback connections, cable routing and motor identification after isolation.'],

  ['NODE FLT 09', 'Duplicate IP Address', '5500',
    'The drive detected a duplicate network address.',
    'Review IP settings and network diagnostics before making approved changes.'],

  ['FLT S37', 'DC Bus Power Loss', '5700',
    'A DC bus power-loss condition was detected.',
    'Review bus supply status, power-loss events and the drive fault log.'],

  ['FLT S44', 'Feedback Signal Loss', '5700',
    'Feedback signal-loss condition exceeded a configured limit.',
    'Review encoder signal quality, feedback configuration and cabling.'],

  ['FLT S61', 'Enable Input Deactivated', '5700',
    'The axis enable input was deactivated.',
    'Trace the approved enable circuit and controller state. Never bypass safety inputs.']
];

function kinetixFaultHTML() {
  return `
    <section id="kinetixFaultFinder" class="subpanel">

      <style>
        #kinetixFaultFinder .kfInputs {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
          margin: 15px 0;
        }

        #kinetixFaultFinder input,
        #kinetixFaultFinder select {
          background: #17364b;
          color: white;
          border: 1px solid #7195af;
          border-radius: 7px;
          padding: 12px;
          min-width: 0;
        }

        #kinetixFaultFinder select {
          flex: 1 1 180px;
        }

        #kinetixFaultFinder input {
          flex: 2 1 210px;
        }

        #kinetixFaultFinder .kfItem {
          background: #102a3b;
          border: 1px solid #476a82;
          border-radius: 9px;
          margin: 12px 0;
          padding: 14px;
          line-height: 1.55;
        }

        #kinetixFaultFinder .kfItem h4 {
          color: #9bd3ff;
          margin: 0 0 8px;
        }

        #kinetixFaultFinder .kfWarn {
          border-left: 4px solid #edbd60;
          padding: 12px;
          margin-top: 14px;
          background: #293c4b;
          border-radius: 5px;
          line-height: 1.5;
        }

        #kinetixFaultFinder a {
          color: #9bd3ff;
        }
      </style>

      <h3>Kinetix 5500 / 5700 Fault Finder</h3>

      <p class="footNote">
        Select your servo drive and search by
        fault code, name or symptom.
      </p>

      <div class="kfInputs">
        <select id="kfModel"
                aria-label="Kinetix drive model">
          <option value="5500">Kinetix 5500</option>
          <option value="5700">Kinetix 5700</option>
        </select>

        <input id="kfSearch"
               type="search"
               autocomplete="off"
               placeholder="Try S54, NODE FLT 06, brake..."
               aria-label="Search servo faults">
      </div>

      <p id="kfCount" class="footNote"
         aria-live="polite">
        Enter a fault code to search.
      </p>

      <div id="kfResults"></div>

      <p class="kfWarn">
        Training reference only. Fault codes and responses
        depend on drive model, catalog number, firmware
        and machine configuration. Follow LOTO, secure
        mechanical loads and verify the DC bus is discharged.
        STO is not electrical isolation.
      </p>

      <p class="footNote">
        Official Rockwell references:

        <a target="_blank" rel="noopener noreferrer"
           href="https://www.rockwellautomation.com/en-us/support/documentation/technical/motion-control/single-axis-control-servo-drives.html">
          Kinetix 5500
        </a>

        |

        <a target="_blank" rel="noopener noreferrer"
           href="https://www.rockwellautomation.com/en-us/support/documentation/technical/motion-control/multi-axis-control-servo-drives.windows.html">
          Kinetix 5700
        </a>
      </p>
    </section>
  `;
}

function kinetixFaultInit() {
  const root = document.getElementById(
    'kinetixFaultFinder'
  );

  if (!root) return;

  const model = root.querySelector('#kfModel');
  const search = root.querySelector('#kfSearch');
  const count = root.querySelector('#kfCount');
  const results = root.querySelector('#kfResults');

  function update() {
    const query = search.value.trim().toLowerCase();

    results.replaceChildren();

    if (!query) {
      count.textContent =
        'Enter a fault code or name to search.';
      return;
    }

    const matches = kinetixFaultEntries.filter(
      ([code, title, applies, meaning, checks]) => {
        const correctModel =
          applies === 'both' || applies === model.value;

        const searchable = [
          code, title, meaning, checks
        ].join(' ').toLowerCase();

        return correctModel &&
          searchable.includes(query);
      }
    );

    count.textContent =
      `${matches.length} matching fault(s) ` +
      `for Kinetix ${model.value}`;

    if (!matches.length) {
      const empty = document.createElement('p');

      empty.textContent =
        'No matching entry in this starter library. ' +
        'Check the official Rockwell fault reference.';

      results.appendChild(empty);
      return;
    }

    matches.forEach(
      ([code, title, applies, meaning, checks]) => {
        const card = document.createElement('article');
        card.className = 'kfItem';

        const heading = document.createElement('h4');
        heading.textContent = `${code} — ${title}`;

        const description = document.createElement('p');
        description.textContent = `Meaning: ${meaning}`;

        const action = document.createElement('p');
        action.textContent = `First checks: ${checks}`;

        card.append(heading, description, action);
        results.appendChild(card);
      }
    );
  }

  model.addEventListener('change', update);
  search.addEventListener('input', update);

  update();
}
