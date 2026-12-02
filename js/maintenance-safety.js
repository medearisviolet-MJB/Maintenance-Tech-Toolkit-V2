
'use strict';

// MTT V2 — Safety & LOTO
// Training reference only. Not actual energy isolation.

function maintenanceSafetyHTML() {
  return `
    <section id="mtSafetyLoto" class="subpanel">
      <style>
        #mtSafetyLoto details {
          margin: 12px 0;
          padding: 5px 14px 15px;
          background: #112b3e;
          border: 1px solid #486b83;
          border-radius: 10px;
        }

        #mtSafetyLoto summary {
          padding: 13px 0;
          color: #9bd3ff;
          font-weight: 700;
          cursor: pointer;
        }

        #mtSafetyLoto .slWarning {
          padding: 12px;
          background: #293b49;
          border-left: 4px solid #f0bc62;
          border-radius: 6px;
          line-height: 1.5;
          margin: 12px 0;
        }

        #mtSafetyLoto label {
          display: block;
          margin: 12px 0 6px;
          color: #c5d9e7;
        }

        #mtSafetyLoto select {
          width: 100%;
          padding: 11px;
          min-width: 0;
          color: white;
          background: #18394f;
          border: 1px solid #7899b1;
          border-radius: 7px;
        }

        #mtSafetyLoto .slStep {
          display: flex;
          gap: 10px;
          align-items: flex-start;
          padding: 12px 0;
          border-bottom: 1px solid #35536a;
          line-height: 1.5;
        }

        #mtSafetyLoto .slStep input {
          margin-top: 5px;
          flex-shrink: 0;
        }

        #mtSafetyLoto .slStep strong {
          display: block;
          color: #c6eaff;
        }

        #mtSafetyLoto .slPanel {
          padding: 12px;
          margin: 12px 0;
          background: #0d2638;
          border: 1px solid #41647b;
          border-radius: 7px;
          line-height: 1.5;
        }

        #mtSafetyLoto .slPanel ul {
          padding-left: 22px;
        }

        #mtSafetyLoto li {
          margin: 7px 0;
        }

        #mtSafetyLoto button {
          padding: 10px 13px;
          color: white;
          background: #28638e;
          border: 1px solid #83bce2;
          border-radius: 7px;
          cursor: pointer;
          margin-top: 10px;
        }

        #mtSafetyLoto .slQuestion {
          padding: 12px 0;
          border-bottom: 1px solid #35536a;
        }
      </style>

      <h3>Safety & LOTO — Maintenance Training</h3>

      <p class="slWarning">
        TRAINING ONLY: Checking a box here does not
        isolate energy, authorize work, or verify a
        zero-energy state. Always use the employer's
        machine-specific energy-control procedure.
      </p>

      <details>
        <summary>Interactive LOTO Sequence — Practice</summary>

        <label for="slMachine">Example Equipment</label>

        <select id="slMachine">
          <option value="conveyor">
            Conveyor with pneumatic pusher
          </option>
          <option value="pump">
            VFD-driven pump
          </option>
          <option value="lift">
            Motorized vertical lift
          </option>
        </select>

        <div class="slPanel">
          <strong>Hazards to Identify</strong>
          <ul id="slHazards"></ul>
        </div>

        <div id="slSteps"></div>

        <p id="slProgress" class="slPanel"
           aria-live="polite"></p>

        <button type="button" id="slClear">
          RESET PRACTICE CHECKS
        </button>
      </details>

      <details>
        <summary>Stored Energy — Reference</summary>

        <label for="slEnergy">Energy Type</label>

        <select id="slEnergy">
          <option value="electrical">Electrical</option>
          <option value="vfd">
            VFD / Capacitor Stored Charge
          </option>
          <option value="pneumatic">Pneumatic</option>
          <option value="hydraulic">Hydraulic</option>
          <option value="gravity">
            Gravity / Springs / Mechanical
          </option>
          <option value="thermal">Thermal</option>
        </select>

        <div id="slEnergyInfo" class="slPanel"
             aria-live="polite"></div>
      </details>

      <details>
        <summary>LOTO Knowledge Check</summary>

        <div id="slQuiz"></div>

        <button type="button" id="slGrade">
          CHECK ANSWERS
        </button>

        <p id="slScore" class="slPanel"
           aria-live="polite">
          Select an answer for each question.
        </p>
      </details>

      <details>
        <summary>Return-to-Service Reference</summary>

        <ol>
          <li>
            Inspect the work area and verify tools
            and nonessential items are removed.
          </li>
          <li>
            Confirm components and guards are restored
            as required by the approved procedure.
          </li>
          <li>
            Ensure employees are safely positioned
            or clear of the equipment.
          </li>
          <li>
            Follow employer procedures for removing
            personal and group locks.
          </li>
          <li>
            Restore energy and test operation through
            the authorized machine-specific procedure.
          </li>
        </ol>

        <p class="slWarning">
          This guide does not authorize lock removal
          or restarting. Follow facility procedures
          for group LOTO and shift handoffs.
        </p>
      </details>

      <p class="footNote">
        Official References:
        <a target="_blank" rel="noopener noreferrer"
           href="https://www.osha.gov/laws-regs/regulations/standardnumber/1910/1910.147">
          OSHA 1910.147
        </a>
        |
        <a target="_blank" rel="noopener noreferrer"
           href="https://www.osha.gov/laws-regs/regulations/standardnumber/1910/1910.333">
          OSHA 1910.333
        </a>
      </p>
    </section>
  `;
}

function maintenanceSafetyInit() {
  const root = document.getElementById('mtSafetyLoto');

  if (!root || root.dataset.ready === '1') return;

  root.dataset.ready = '1';

  const el = id => root.querySelector('#' + id);

  // Example equipment and associated hazards
  const machines = {
    conveyor: [
      'Electrical supply to motor, drive, and controls',
      'Pneumatic supply and trapped pressure',
      'Potential movement of belts and rollers'
    ],

    pump: [
      'Electrical supply and control power',
      'Stored electrical energy in the VFD DC bus',
      'Pressurized piping or rotating equipment'
    ],

    lift: [
      'Electrical power and unexpected motor operation',
      'Gravity-loaded platform or carriage',
      'Stored energy in brakes or counterweights'
    ]
  };

  // General LOTO training sequence
  const sequence = [
    {
      title: 'Prepare',
      text:
        'Review the approved procedure, all energy ' +
        'sources, hazards, and required controls.'
    },
    {
      title: 'Notify and Shut Down',
      text:
        'Notify affected personnel as required, then ' +
        'follow the equipment shutdown procedure.'
    },
    {
      title: 'Isolate Every Energy Source',
      text:
        'Identify and operate actual energy-isolating ' +
        'devices. E-stops are not isolation devices.'
    },
    {
      title: 'Apply Locks and Tags',
      text:
        'Authorized employees apply required protection ' +
        'using the facility energy-control procedure.'
    },
    {
      title: 'Control Stored Energy',
      text:
        'Release, restrain, disconnect, or otherwise ' +
        'render potentially hazardous stored energy safe.'
    },
    {
      title: 'Verify Isolation',
      text:
        'Authorized personnel verify isolation before ' +
        'work, including qualified electrical testing ' +
        'where required.'
    }
  ];

  function updateProgress() {
    const checks = [
      ...root.querySelectorAll('#slSteps input')
    ];

    const reviewed = checks.filter(
      item => item.checked
    ).length;

    el('slProgress').textContent =
      `${reviewed} of ${checks.length} training topics reviewed. ` +
      'This does NOT establish a safe-to-work condition.';
  }

  function renderSequence() {
    const hazards = el('slHazards');
    const steps = el('slSteps');

    hazards.replaceChildren();
    steps.replaceChildren();

    machines[el('slMachine').value].forEach(hazard => {
      const li = document.createElement('li');
      li.textContent = hazard;
      hazards.appendChild(li);
    });

    sequence.forEach((step, index) => {
      const label = document.createElement('label');
      label.className = 'slStep';

      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';

      checkbox.addEventListener(
        'change',
        updateProgress
      );

      const content = document.createElement('span');
      const heading = document.createElement('strong');

      heading.textContent =
        `${index + 1}. ${step.title}`;

      content.append(
        heading,
        document.createTextNode(step.text)
      );

      label.append(checkbox, content);
      steps.appendChild(label);
    });

    updateProgress();
  }

  // Stored energy reference
  const energy = {
    electrical: [
      'Unexpected energization, backfeed, shock, and arc hazards.',
      'Review all supplies and use approved isolation and qualified-person electrical testing.'
    ],

    vfd: [
      'A VFD DC bus may retain dangerous charge after supply power is removed.',
      'Use the manufacturer discharge and voltage-verification procedure. A dark display is not proof.'
    ],

    pneumatic: [
      'Trapped compressed air can cause unexpected actuator motion.',
      'Review air isolation, trapped pressure, exhaust paths, and mechanical load restraint.'
    ],

    hydraulic: [
      'Pressurized fluid and suspended loads may remain hazardous after pump shutdown.',
      'Review pressure release, isolation, and positive mechanical support.'
    ],

    gravity: [
      'Raised equipment, counterweights, and springs can move without power.',
      'Review approved blocking and mechanical restraint methods.'
    ],

    thermal: [
      'Hot fluids, heaters, and machine surfaces may remain hazardous after shutdown.',
      'Review cooling requirements, pressure, and temperature hazards.'
    ]
  };

  function renderEnergy() {
    const item = energy[el('slEnergy').value];
    const panel = el('slEnergyInfo');

    panel.replaceChildren();

    const hazard = document.createElement('p');
    hazard.textContent = 'Hazard: ' + item[0];

    const review = document.createElement('p');
    review.textContent = 'Review: ' + item[1];

    panel.append(hazard, review);
  }

  // Interactive knowledge check
  const questions = [
    {
      question:
        'Does pressing E-stop alone isolate hazardous electrical energy?',
      choices: [
        'Yes',
        'No, use approved energy-isolating devices'
      ],
      correct: 1
    },
    {
      question:
        'What must happen to hazardous stored energy?',
      choices: [
        'Ignore it after shutdown',
        'Render it safe under the approved procedure'
      ],
      correct: 1
    },
    {
      question:
        'Who verifies isolation before covered servicing?',
      choices: [
        'An authorized employee following the procedure',
        'Anyone who sees the HMI is OFF'
      ],
      correct: 0
    },
    {
      question:
        'Does a dark VFD display prove its DC bus is discharged?',
      choices: [
        'Yes',
        'No, follow drive-specific verification'
      ],
      correct: 1
    }
  ];

  function buildQuiz() {
    const container = el('slQuiz');

    questions.forEach((item, index) => {
      const wrap = document.createElement('div');
      wrap.className = 'slQuestion';

      const title = document.createElement('p');
      title.textContent =
        `${index + 1}. ${item.question}`;

      const select = document.createElement('select');
      select.dataset.question = String(index);

      const placeholder =
        document.createElement('option');

      placeholder.value = '';
      placeholder.textContent = 'Choose an answer';

      select.appendChild(placeholder);

      item.choices.forEach((choice, i) => {
        const option = document.createElement('option');

        option.value = String(i);
        option.textContent = choice;

        select.appendChild(option);
      });

      wrap.append(title, select);
      container.appendChild(wrap);
    });
  }

  el('slGrade').addEventListener('click', () => {
    const answers = [
      ...root.querySelectorAll('[data-question]')
    ];

    if (answers.some(answer => answer.value === '')) {
      el('slScore').textContent =
        'Answer all four questions first.';
      return;
    }

    const correct = answers.filter((answer, index) =>
      Number(answer.value) === questions[index].correct
    ).length;

    el('slScore').textContent =
      `${correct} of ${questions.length} correct. ` +
      (correct === questions.length
        ? 'Great training review! This does not grant LOTO authorization.'
        : 'Review the references and try again.');
  });

  el('slMachine').addEventListener(
    'change',
    renderSequence
  );

  el('slClear').addEventListener(
    'click',
    renderSequence
  );

  el('slEnergy').addEventListener(
    'change',
    renderEnergy
  );

  renderSequence();
  renderEnergy();
  buildQuiz();
}
