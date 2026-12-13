
'use strict';

// MTT V2 — Safety & LOTO (training reference only)
function maintenanceSafetyHTML() {
  return `
    <section id="mtSafetyLoto" class="subpanel">
      <h3>Safety &amp; LOTO — Maintenance Training</h3>
      <p class="slWarning">
        TRAINING ONLY: Checking a box here does not isolate
        energy, authorize work or establish a safe working
        condition. Follow the employer's equipment-specific
        energy-control and electrical safety procedures.
        This review does not replace required employee training.
      </p>

      <details>
        <summary>Interactive LOTO Sequence — Practice</summary>
        <label for="slMachine">Example Equipment</label>
        <select id="slMachine">
          <option value="conveyor">Conveyor with pneumatic pusher</option>
          <option value="pump">VFD-driven pump</option>
          <option value="lift">Motorized vertical lift</option>
        </select>
        <div class="slPanel">
          <strong>Example Hazards to Identify</strong>
          <ul id="slHazards"></ul>
        </div>
        <p class="footNote">
          Review these topics in order. The examples are
          not complete machine-specific isolation plans.
        </p>
        <div id="slSteps"></div>
        <p id="slProgress" class="slPanel" aria-live="polite"></p>
        <button type="button" id="slClear">RESET PRACTICE CHECKS</button>
      </details>

      <details>
        <summary>Stored Energy — Reference</summary>
        <label for="slEnergy">Energy Type</label>
        <select id="slEnergy">
          <option value="electrical">Electrical</option>
          <option value="vfd">VFD / Capacitor Stored Charge</option>
          <option value="pneumatic">Pneumatic</option>
          <option value="hydraulic">Hydraulic</option>
          <option value="gravity">Gravity / Springs / Mechanical</option>
          <option value="thermal">Thermal</option>
        </select>
        <div id="slEnergyInfo" class="slPanel" aria-live="polite"></div>
      </details>

      <details>
        <summary>LOTO Knowledge Check</summary>
        <div id="slQuiz"></div>
        <button type="button" id="slGrade">CHECK ANSWERS</button>
        <p id="slScore" class="slPanel" aria-live="polite">
          Select an answer for each question.
        </p>
      </details>

      <details>
        <summary>Return-to-Service Reference</summary>
        <ol>
          <li>Inspect the area; remove tools and unnecessary materials. Verify equipment integrity and restore required guards.</li>
          <li>Confirm personnel are clear of hazards. Follow applicable electrical reenergization checks and warnings.</li>
          <li>Each employee normally removes their own lock or tag. Exceptions require the employer's documented procedure and applicable safeguards.</li>
          <li>Notify affected employees after devices are removed and before restarting equipment.</li>
          <li>Restore energy and test operation only through the approved procedure.</li>
        </ol>
        <p class="footNote">
          If temporary energization is necessary for testing
          or positioning during servicing, follow the
          authorized testing sequence and reapply and
          verify energy controls before continuing service.
        </p>
        <p class="slWarning">
          This guide does not authorize lock removal or
          restarting. Maintain continuous protection during
          group LOTO and shift changes. Follow facility
          procedures and applicable electrical safety requirements.
        </p>
      </details>

      <p class="footNote">
        Official References:
        <a target="_blank" rel="noopener noreferrer"
           href="https://www.osha.gov/laws-regs/regulations/standardnumber/1910/1910.147">
          OSHA 1910.147
        </a> |
        <a target="_blank" rel="noopener noreferrer"
           href="https://www.osha.gov/laws-regs/regulations/standardnumber/1910/1910.333">
          OSHA 1910.333
        </a>
      </p>
    </section>`;
}

function maintenanceSafetyInit() {
  const root = document.getElementById('mtSafetyLoto');
  if (!root || root.dataset.ready === '1') return;
  root.dataset.ready = '1';
  const el = id => root.querySelector('#' + id);

  // Example equipment hazards
  const machines = {
    conveyor: [
      'Electrical supply to motor, drive and controls',
      'Compressed air and trapped pressure in actuators',
      'Stored mechanical energy and movement of belts or rollers'
    ],
    pump: [
      'Electrical supply, separate control power and possible backfeed',
      'Stored charge in the VFD DC bus',
      'Pressurized piping, hot or hazardous fluids and rotating equipment'
    ],
    lift: [
      'Electrical power and unexpected motor operation',
      'Gravity-loaded platform, carriage or suspended load',
      'Stored energy in brakes, springs or counterweights'
    ]
  };

  // General LOTO training sequence
  const sequence = [
    {
      title: 'Prepare',
      text: 'Review the approved procedure, energy types and magnitudes, hazards and isolation methods.'
    },
    {
      title: 'Notify and Shut Down',
      text: 'Notify affected employees before applying controls. Perform an orderly shutdown.'
    },
    {
      title: 'Isolate Every Energy Source',
      text: 'Operate the required physical isolating devices. E-stops, PLC commands and STO are not energy-isolating devices.'
    },
    {
      title: 'Apply Locks and Tags',
      text: 'Authorized employees secure each required isolation point. Tags alone provide no physical restraint; use the applicable approved protection.'
    },
    {
      title: 'Control Stored Energy',
      text: 'Safely relieve or restrain residual energy. Continue verification if hazardous energy can reaccumulate.'
    },
    {
      title: 'Verify Isolation',
      text: 'The authorized employee verifies isolation before service. For exposed electrical parts, a qualified person must verify restart prevention and test for voltage, including backfeed and induced voltage, under the applicable procedure.'
    }
  ];

  function updateProgress() {
    const checks = [...root.querySelectorAll('#slSteps input')];
    const reviewed = checks.filter(item => item.checked).length;
    el('slProgress').textContent =
      `${reviewed} of ${checks.length} training topics reviewed. ` +
      'This does NOT establish a safe-to-work condition.';
  }

  function renderSequence() {
    const hazards = el('slHazards');
    const steps = el('slSteps');
    hazards.replaceChildren();
    steps.replaceChildren();

    (machines[el('slMachine').value] || []).forEach(hazard => {
      const li = document.createElement('li');
      li.textContent = hazard;
      hazards.appendChild(li);
    });

    sequence.forEach((step, index) => {
      const label = document.createElement('label');
      label.className = 'slStep';

      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.addEventListener('change', updateProgress);

      const content = document.createElement('span');
      const heading = document.createElement('strong');
      heading.textContent = `${index + 1}. ${step.title}`;

      content.append(
        heading,
        document.createTextNode(' ' + step.text)
      );

      label.append(checkbox, content);
      steps.appendChild(label);
    });

    updateProgress();
  }

  // Stored energy reference
  const energy = {
    electrical: [
      'Unexpected energization, backfeed, induced voltage, shock and arc hazards.',
      'Identify all sources. Use approved isolation and qualified-person electrical verification.'
    ],
    vfd: [
      'DC bus capacitors can retain hazardous charge after shutdown.',
      'Follow drive-specific discharge times and voltage verification. A dark display does not prove discharge.'
    ],
    pneumatic: [
      'Trapped air and pressure reaccumulation can cause actuator movement.',
      'Review air isolation, trapped pressure, exhaust paths and load restraint.'
    ],
    hydraulic: [
      'Accumulators, trapped fluid and suspended loads may remain hazardous.',
      'Review isolation, pressure relief, mechanical support and pressure reaccumulation.'
    ],
    gravity: [
      'Raised equipment, counterweights and springs can move without power.',
      'Use approved load support and restraint. Do not rely on motor torque or a holding brake alone.'
    ],
    thermal: [
      'Hot fluids, heaters and surfaces may remain hazardous after shutdown.',
      'Review cooling, residual pressure and temperature verification.'
    ]
  };

  function renderEnergy() {
    const item = energy[el('slEnergy').value];
    const panel = el('slEnergyInfo');
    panel.replaceChildren();
    if (!item) return;

    const hazard = document.createElement('p');
    const review = document.createElement('p');

    hazard.textContent = 'Hazard: ' + item[0];
    review.textContent = 'Review: ' + item[1];

    panel.append(hazard, review);
  }

  // Interactive knowledge check
  const questions = [
    {
      question: 'Does pressing E-stop alone isolate hazardous electrical energy?',
      choices: [
        'Yes',
        'No, use approved energy-isolating devices'
      ],
      correct: 1
    },
    {
      question: 'What must happen to hazardous stored energy?',
      choices: [
        'Ignore it after shutdown',
        'Render it safe under the approved procedure'
      ],
      correct: 1
    },
    {
      question: 'Who verifies isolation before covered machine servicing?',
      choices: [
        'The authorized employee; qualified electrical verification is also required where applicable',
        'Anyone who sees the HMI is OFF'
      ],
      correct: 0
    },
    {
      question: 'Does a dark VFD display prove its DC bus is discharged?',
      choices: [
        'Yes',
        'No, follow drive-specific verification'
      ],
      correct: 1
    }
  ];

  function buildQuiz() {
    const container = el('slQuiz');
    container.replaceChildren();

    questions.forEach((item, index) => {
      const wrap = document.createElement('div');
      wrap.className = 'slQuestion';

      const title = document.createElement('label');
      title.textContent = `${index + 1}. ${item.question}`;

      const select = document.createElement('select');
      select.id = `slAnswer${index}`;
      title.htmlFor = select.id;
      select.dataset.question = String(index);

      const placeholder = document.createElement('option');
      placeholder.value = '';
      placeholder.textContent = 'Choose an answer';
      select.appendChild(placeholder);

      item.choices.forEach((choice, i) => {
        const option = document.createElement('option');
        option.value = String(i);
        option.textContent = choice;
        select.appendChild(option);
      });

      select.addEventListener('change', () => {
        el('slScore').textContent =
          'Answers changed. Press CHECK ANSWERS to grade.';
      });

      wrap.append(title, select);
      container.appendChild(wrap);
    });
  }

  // Grade knowledge check
  el('slGrade').addEventListener('click', () => {
    const answers = [
      ...el('slQuiz').querySelectorAll('[data-question]')
    ];

    if (answers.length !== questions.length ||
      answers.some(answer => answer.value === '')) {
      el('slScore').textContent =
        `Answer all ${questions.length} questions first.`;
      return;
    }

    const correct = answers.filter(answer =>
      Number(answer.value) ===
      questions[Number(answer.dataset.question)]?.correct
    ).length;

    el('slScore').textContent =
      `${correct} of ${questions.length} correct. ` +
      (correct === questions.length
        ? 'Training review complete. This does not grant LOTO authorization.'
        : 'Review the references and try again.');
  });

  // Event listeners
  el('slMachine').addEventListener('change', renderSequence);
  el('slClear').addEventListener('click', renderSequence);
  el('slEnergy').addEventListener('change', renderEnergy);

  // Initial render
  renderSequence();
  renderEnergy();
  buildQuiz();
}