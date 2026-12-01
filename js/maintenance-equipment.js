
'use strict';

// MTT V2 — Equipment Troubleshooting

const maintenanceFaults = [
  {
    title: 'Conveyor Will Not Run',
    category: 'Conveyors',
    observed: 'Start is requested, but the conveyor belt does not move.',
    checks: [
      'Record HMI, PLC, VFD, or starter alarms before resetting.',
      'Confirm guards, stop circuits, and operating permissives report ready.',
      'Compare the run request, PLC output, drive status, and motor feedback.',
      'Under approved isolation, inspect the belt, rollers, and drive train.',
      'After repairs, verify a controlled startup with the area clear.'
    ],
    causes: [
      'Open permissive or safety condition',
      'Drive or motor-starter fault',
      'Missing run command',
      'Jammed conveyor or failed drive train'
    ]
  },
  {
    title: 'Belt Tracks to One Side',
    category: 'Conveyors',
    observed: 'Conveyor belt drifts toward one frame edge or rubs a guide.',
    checks: [
      'Record tracking direction and changes under load.',
      'Inspect belt splice, frame alignment, rollers, and buildup after isolation.',
      'Check tension and tracking components against manufacturer instructions.',
      'Have authorized personnel make controlled tracking corrections.',
      'Confirm stable tracking through an approved test run.'
    ],
    causes: [
      'Misaligned pulley or idler',
      'Unequal belt tension',
      'Off-center product loading',
      'Damaged belt or splice',
      'Material buildup'
    ]
  },
  {
    title: 'Bearing Runs Hot or Noisy',
    category: 'Rotating Equipment',
    observed: 'A bearing housing has elevated temperature, vibration, or noise.',
    checks: [
      'Record temperature, vibration, speed, load, and lubrication history.',
      'Compare readings against equipment baselines and manufacturer limits.',
      'After LOTO, inspect lubrication, seals, contamination, and alignment.',
      'Check loading, belt tension, and mounting looseness.',
      'Correct the cause and trend the condition after restart.'
    ],
    causes: [
      'Incorrect or contaminated lubricant',
      'Misalignment',
      'Excessive loading',
      'Bearing wear or damage',
      'Loose mounting'
    ]
  },
  {
    title: 'Gearbox Vibrates or Makes Noise',
    category: 'Rotating Equipment',
    observed: 'Gear reducer develops abnormal noise, heat, or vibration.',
    checks: [
      'Record whether symptoms occur at startup, under load, or stopping.',
      'Compare vibration and load with previous readings.',
      'With equipment isolated, inspect lubricant condition and level.',
      'Check mountings, couplings, alignment, and driven-load binding.',
      'Inspect or repair internal components through approved procedures.'
    ],
    causes: [
      'Low or incorrect lubrication',
      'Coupling misalignment',
      'Excessive load',
      'Worn bearings or gears',
      'Loose mountings'
    ]
  },
  {
    title: 'Pneumatic Cylinder Will Not Extend',
    category: 'Pneumatics',
    observed: 'Extend command is active, but the cylinder does not reach position.',
    checks: [
      'Confirm the extend command, interlocks, and valve-output status.',
      'Check regulated air pressure and supply status.',
      'Inspect valve indicators and cylinder movement outside pinch zones.',
      'After isolating and exhausting stored energy, check tubing, leaks, and binding.',
      'Verify extended-limit sensor feedback once movement is restored.'
    ],
    causes: [
      'Low air pressure',
      'Valve or solenoid fault',
      'Leaking or damaged tubing',
      'Mechanical binding',
      'Limit sensor failure'
    ]
  },
  {
    title: 'Motor Overload Trips Repeatedly',
    category: 'Motors',
    observed: 'Motor protection trips on startup or while running under load.',
    checks: [
      'Record protection indication, operating load, and time to trip.',
      'Compare motor nameplate ratings with protection settings.',
      'Review phase current balance using approved electrical test methods.',
      'With equipment isolated, inspect load, bearings, and cooling.',
      'Correct the fault before resetting protection and testing.'
    ],
    causes: [
      'Excessive mechanical load',
      'Incorrect protection settings',
      'Supply or phase imbalance',
      'Motor ventilation problem',
      'Motor or wiring fault'
    ]
  }
];

function equipmentTroubleshootingHTML() {
  return `
    <section class="subpanel" id="equipmentFaultFinder">
      <style>
        #equipmentFaultFinder .eqControls {
          display: grid;
          grid-template-columns:
            repeat(auto-fit, minmax(min(100%,190px),1fr));
          gap: 12px;
          margin: 15px 0;
        }

        #equipmentFaultFinder input,
        #equipmentFaultFinder select {
          width: 100%;
          min-width: 0;
          background: #17364b;
          color: white;
          border: 1px solid #7294ac;
          border-radius: 7px;
          padding: 11px;
        }

        #equipmentFaultFinder label {
          display: block;
          color: #c5d9e7;
          font-size: 13px;
          margin-bottom: 5px;
        }

        #equipmentFaultFinder .eqCard {
          border: 1px solid #486b83;
          background: #112b3e;
          border-radius: 9px;
          padding: 14px;
          margin: 12px 0;
        }

        #equipmentFaultFinder .eqCheck {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          padding: 9px 0;
          line-height: 1.5;
          border-bottom: 1px solid #30495a;
        }

        #equipmentFaultFinder .eqCheck input {
          width: auto;
          margin-top: 4px;
          flex-shrink: 0;
          accent-color: #50d588;
        }

        #equipmentFaultFinder button {
          padding: 11px 14px;
          background: #28638e;
          border: 1px solid #8bbde0;
          color: white;
          border-radius: 7px;
          cursor: pointer;
        }

        #equipmentFaultFinder h4 {
          color: #9bd3ff;
          margin-bottom: 10px;
        }

        #equipmentFaultFinder li {
          margin: 7px 0;
          line-height: 1.5;
        }

        #equipmentFaultFinder .eqWarning {
          border-left: 4px solid #e9ba59;
          background: #293b49;
          padding: 12px;
          border-radius: 5px;
          line-height: 1.5;
        }
      </style>

      <h3>Equipment Troubleshooting</h3>

      <p class="footNote">
        Choose an observed machine symptom and work
        through the diagnostic checks.
      </p>

      <div class="eqControls">

        <div>
          <label for="eqCategory">Equipment Category</label>
          <select id="eqCategory">
            <option value="all">All Equipment</option>
            <option>Conveyors</option>
            <option>Rotating Equipment</option>
            <option>Pneumatics</option>
            <option>Motors</option>
          </select>
        </div>

        <div>
          <label for="eqSearch">Search Symptoms</label>
          <input type="search" id="eqSearch"
                 placeholder="conveyor, bearing, overload...">
        </div>

        <div>
          <label for="eqSymptom">Observed Issue</label>
          <select id="eqSymptom"></select>
        </div>

      </div>

      <p id="eqCount" class="footNote"></p>

      <div class="eqCard">
        <h4 id="eqTitle"></h4>
        <p id="eqObserved"></p>
      </div>

      <div class="eqCard">
        <h4>Diagnostic Steps</h4>
        <div id="eqChecks"></div>

        <p id="eqProgress" class="footNote"
           aria-live="polite"></p>

        <button type="button" id="eqReset">
          CLEAR CHECKLIST
        </button>
      </div>

      <div class="eqCard">
        <h4>Possible Causes to Investigate</h4>
        <ul id="eqCauses"></ul>
      </div>

      <p class="eqWarning">
        Training reference only. Follow plant LOTO
        and applicable electrical, pneumatic, and
        mechanical stored-energy procedures.
        Never bypass guards or protection to diagnose a fault.
      </p>
    </section>
  `;
}

function equipmentTroubleshootingInit() {
  const root = document.getElementById(
    'equipmentFaultFinder'
  );

  if (!root || root.dataset.ready === '1') return;

  root.dataset.ready = '1';

  const el = id => root.querySelector('#' + id);

  const category = el('eqCategory');
  const search = el('eqSearch');
  const symptom = el('eqSymptom');

  let current = null;
  let checked = new Set();

  function updateProgress() {
    const item = maintenanceFaults[current];

    el('eqProgress').textContent = item
      ? `${checked.size} of ${item.checks.length} diagnostic steps checked`
      : '';
  }

  function renderDetail() {
    const item = maintenanceFaults[current];

    el('eqTitle').textContent = item
      ? item.title
      : 'No matching symptom';

    el('eqObserved').textContent = item
      ? item.observed
      : 'Choose another category or search term.';

    el('eqChecks').replaceChildren();
    el('eqCauses').replaceChildren();

    if (!item) {
      updateProgress();
      return;
    }

    item.checks.forEach((check, i) => {
      const label = document.createElement('label');
      label.className = 'eqCheck';

      const input = document.createElement('input');
      input.type = 'checkbox';
      input.checked = checked.has(i);

      input.addEventListener('change', () => {
        if (input.checked) {
          checked.add(i);
        } else {
          checked.delete(i);
        }
        updateProgress();
      });

      const span = document.createElement('span');
      span.textContent = `${i + 1}. ${check}`;

      label.append(input, span);
      el('eqChecks').appendChild(label);
    });

    item.causes.forEach(cause => {
      const li = document.createElement('li');
      li.textContent = cause;
      el('eqCauses').appendChild(li);
    });

    updateProgress();
  }

  function filter() {
    const query = search.value.trim().toLowerCase();

    const matches = maintenanceFaults
      .map((f, i) => ({ f, i }))
      .filter(({ f }) => {
        const categoryMatches =
          category.value === 'all' ||
          f.category === category.value;

        const searchable = [
          f.title,
          f.observed,
          ...f.causes
        ].join(' ').toLowerCase();

        return categoryMatches &&
          searchable.includes(query);
      });

    if (!matches.some(({ i }) => i === current)) {
      current = matches.length ? matches[0].i : null;
      checked = new Set();
    }

    symptom.replaceChildren();

    matches.forEach(({ f, i }) => {
      const option = document.createElement('option');
      option.value = String(i);
      option.textContent = f.title;
      symptom.appendChild(option);
    });

    if (current !== null) {
      symptom.value = String(current);
    }

    symptom.disabled = matches.length === 0;

    el('eqCount').textContent =
      `${matches.length} matching symptoms`;

    renderDetail();
  }

  category.addEventListener('change', filter);
  search.addEventListener('input', filter);

  symptom.addEventListener('change', () => {
    current = Number(symptom.value);
    checked = new Set();
    renderDetail();
  });

  el('eqReset').addEventListener('click', () => {
    checked.clear();
    renderDetail();
  });

  filter();
}
