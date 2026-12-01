
'use strict';

// MTT V2 — Mechanical Reference
// Educational reference and approximate gearbox calculations.

function mechanicalReferenceHTML() {
  return `
    <section id="mechanicalReference" class="subpanel">
      <style>
        #mechanicalReference details {
          background: #112b3e;
          border: 1px solid #486b83;
          border-radius: 9px;
          padding: 6px 14px 14px;
          margin: 12px 0;
        }

        #mechanicalReference summary {
          color: #9bd3ff;
          font-weight: 700;
          cursor: pointer;
          padding: 12px 0;
        }

        #mechanicalReference .mrGrid {
          display: grid;
          grid-template-columns:
            repeat(auto-fit, minmax(min(100%, 180px), 1fr));
          gap: 12px;
          margin: 12px 0;
        }

        #mechanicalReference label {
          display: grid;
          gap: 5px;
          color: #c4d8e6;
          font-size: 13px;
        }

        #mechanicalReference input {
          background: #17384d;
          color: white;
          border: 1px solid #7596ae;
          border-radius: 6px;
          padding: 10px;
          min-width: 0;
          width: 100%;
        }

        #mechanicalReference button {
          background: #28638e;
          color: white;
          border: 1px solid #87bfe4;
          border-radius: 7px;
          padding: 11px 14px;
          cursor: pointer;
        }

        #mechanicalReference output {
          display: block;
          background: #0b2535;
          color: #b8f9d3;
          border-left: 4px solid #4bd58d;
          border-radius: 5px;
          padding: 12px;
          margin-top: 12px;
          font-family: Consolas, monospace;
          line-height: 1.5;
        }

        #mechanicalReference li {
          padding: 4px 0;
          line-height: 1.5;
        }

        #mechanicalReference .mrWarn {
          background: #293b4a;
          border-left: 4px solid #f0bf67;
          border-radius: 5px;
          padding: 12px;
          line-height: 1.5;
        }
      </style>

      <h3>Mechanical Reference</h3>

      <p class="footNote">
        Field references for gearboxes, bearings, belts,
        chains, couplings, and fasteners.
      </p>

      <details>
        <summary>Gearbox Speed & Torque Calculator</summary>

        <form id="mrGearboxForm">
          <div class="mrGrid">
            <label>Motor Speed (RPM)
              <input name="rpm" type="number"
                     value="1750" min="0.01"
                     step="any" required>
            </label>

            <label>Reduction Ratio (motor:output)
              <input name="ratio" type="number"
                     value="20" min="0.01"
                     step="any" required>
            </label>

            <label>Motor Shaft Power (HP)
              <input name="hp" type="number"
                     value="5" min="0.01"
                     step="any" required>
            </label>

            <label>Gearbox Efficiency (%)
              <input name="efficiency" type="number"
                     value="95" min="0.01"
                     max="100" step="any" required>
            </label>
          </div>

          <button type="submit">CALCULATE</button>

          <output id="mrGearboxResult"
                  aria-live="polite"></output>
        </form>

        <p class="footNote">
          Estimated steady-state output torque,
          not a gearbox capacity rating.
          Check actual gearbox rated torque,
          service factor, and thermal limits.
        </p>
      </details>

      <label for="mrGuideSearch">
        Search Mechanical Guides
      </label>

      <input id="mrGuideSearch" type="search"
             placeholder="bearing, belt, alignment, torque...">

      <p id="mrGuideCount"
         class="footNote"
         aria-live="polite"></p>

      <div id="mrGuideList"></div>

      <p class="mrWarn">
        Follow facility lockout/tagout, stored-energy,
        lifting, and machine-specific procedures.
        Never inspect moving power-transmission components
        with guarding removed.
      </p>
    </section>
  `;
}

function mechanicalReferenceInit() {
  const root = document.getElementById(
    'mechanicalReference'
  );

  if (!root || root.dataset.ready === '1') return;

  root.dataset.ready = '1';

  const get = id => root.querySelector('#' + id);

  const fmt = n => n.toLocaleString('en-US', {
    maximumFractionDigits: 2
  });

  // GEARBOX CALCULATOR

  const form = get('mrGearboxForm');

  form.addEventListener('submit', event => {
    event.preventDefault();

    if (!form.reportValidity()) return;

    const data = Object.fromEntries(
      new FormData(form)
    );

    const rpm = Number(data.rpm);
    const ratio = Number(data.ratio);
    const hp = Number(data.hp);
    const efficiency = Number(data.efficiency);

    const output = get('mrGearboxResult');

    if (
      rpm <= 0 ||
      ratio <= 0 ||
      hp <= 0 ||
      efficiency <= 0 ||
      efficiency > 100
    ) {
      output.textContent =
        'Enter valid positive inputs.';
      return;
    }

    const outputRPM = rpm / ratio;

    const outputHP =
      hp * efficiency / 100;

    const outputTorque =
      outputHP * 5252 / outputRPM;

    output.textContent =
      `Output speed: ${fmt(outputRPM)} RPM | ` +
      `Estimated output power: ${fmt(outputHP)} HP | ` +
      `Estimated output torque: ${fmt(outputTorque)} lb-ft`;
  });

  form.requestSubmit();

  // MECHANICAL FIELD GUIDES

  const guides = [
    {
      title: 'Bearings — Heat, Noise & Lubrication',
      overview:
        'Common indicators include rising temperature, vibration, noise, and lubricant leakage.',
      checks: [
        'Record temperature and vibration trends under comparable conditions.',
        'Check lubricant type and quantity against the equipment manual.',
        'After isolation, inspect seals, contamination, mounting, and alignment.',
        'Investigate excessive loading and possible bearing damage.'
      ]
    },
    {
      title: 'Couplings & Shaft Alignment',
      overview:
        'Misalignment can contribute to vibration, seal wear, coupling damage, and bearing load.',
      checks: [
        'Identify the coupling type and manufacturer tolerances.',
        'Isolate equipment before removing coupling guards.',
        'Inspect angular, offset, and axial alignment conditions.',
        'Check soft foot and thermal-growth requirements where applicable.'
      ]
    },
    {
      title: 'Belt Drives — Tracking & Tension',
      overview:
        'Common problems include belt slip, heat, wandering, squealing, and premature wear.',
      checks: [
        'Inspect pulley alignment, wear, and contamination after isolation.',
        'Verify belt type and manufacturer tension requirements.',
        'Check pulley bearings and driven-load condition.',
        'Recheck tension after run-in if specified by the manufacturer.'
      ]
    },
    {
      title: 'Roller Chain & Sprockets',
      overview:
        'Chain elongation, poor lubrication, misalignment, and worn sprockets can cause rough operation.',
      checks: [
        'Inspect chain condition and sprocket tooth wear after isolation.',
        'Check alignment, slack, and tension using equipment specifications.',
        'Verify the correct lubricant and application method.',
        'Replace worn mating components according to manufacturer guidance.'
      ]
    },
    {
      title: 'Gearbox — Lubrication & Vibration',
      overview:
        'Watch for abnormal temperature, leaking seals, increased noise, and vibration.',
      checks: [
        'Confirm gearbox ratio, rated torque, and service factor.',
        'Inspect oil level, grade, contamination, and breathers after isolation.',
        'Check mounting, coupling alignment, and driven-load binding.',
        'Compare operating trends with equipment baseline data.'
      ]
    },
    {
      title: 'Fasteners & Torque Practices',
      overview:
        'Correct tightening depends on bolt grade, size, friction conditions, and joint design.',
      checks: [
        'Locate the specified torque or tightening procedure.',
        'Confirm whether the specification assumes dry or lubricated threads.',
        'Use an appropriate calibrated torque tool where required.',
        'Never substitute a generic torque chart for critical equipment instructions.'
      ]
    }
  ];

  const search = get('mrGuideSearch');
  const list = get('mrGuideList');

  function renderGuides() {
    const query = search.value.trim().toLowerCase();

    const matches = guides.filter(guide =>
      [
        guide.title,
        guide.overview,
        ...guide.checks
      ].join(' ').toLowerCase().includes(query)
    );

    list.replaceChildren();

    get('mrGuideCount').textContent =
      `${matches.length} of ${guides.length} guides shown`;

    matches.forEach(guide => {
      const details = document.createElement('details');

      const summary = document.createElement('summary');
      summary.textContent = guide.title;
      details.appendChild(summary);

      const intro = document.createElement('p');
      intro.textContent = guide.overview;
      details.appendChild(intro);

      const heading = document.createElement('h4');
      heading.textContent = 'Field Checks';
      details.appendChild(heading);

      const steps = document.createElement('ol');

      guide.checks.forEach(check => {
        const item = document.createElement('li');
        item.textContent = check;
        steps.appendChild(item);
      });

      details.appendChild(steps);
      list.appendChild(details);
    });
  }

  search.addEventListener('input', renderGuides);

  renderGuides();
}
