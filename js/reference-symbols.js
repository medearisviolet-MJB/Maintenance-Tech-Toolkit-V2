
'use strict';

// MTT V2 — Electrical Symbols
// Visual training sketches; not official CAD symbols.

const electricalSymbolItems = [
  {
    id: 'no', name: 'Normally Open (NO) Contact', cat: 'Contacts', tag: 'NO',
    meaning: 'A physical contact that is open in its normal, unactuated condition.',
    check: 'Identify the device and its normal state before testing.'
  },

  {
    id: 'nc', name: 'Normally Closed (NC) Contact', cat: 'Contacts', tag: 'NC',
    meaning: 'A physical contact that is closed in its normal, unactuated condition.',
    check: 'A stop pushbutton commonly uses an NC contact; verify the drawing.'
  },

  {
    id: 'pbno', name: 'NO Pushbutton', cat: 'Contacts', tag: 'START',
    meaning: 'Momentary operator contact that closes when actuated.',
    check: 'Use terminal numbers and the device drawing to identify the contacts.'
  },

  {
    id: 'pbnc', name: 'NC Pushbutton', cat: 'Contacts', tag: 'STOP',
    meaning: 'Momentary operator contact that opens when actuated.',
    check: 'Normal contact state means the pushbutton is released.'
  },

  {
    id: 'limit',
    name: 'Limit Switch Contact',
    cat: 'Contacts',
    tag: 'LS',
    meaning: 'Mechanically actuated position switch. The sketch shows a normally open roller-operated example.',
    check: 'Inspect the actuator and identify the correct NO or NC contact.'
  },

  {
    id: 'estop',
    name: 'Emergency-Stop Contact (NC)',
    cat: 'Contacts',
    tag: 'E-STOP',
    meaning: 'Simplified NC contact of a latching emergency-stop pushbutton. The sketch is not a complete safety circuit.',
    check: 'Use an appropriate safety-rated device with direct-opening NC contacts and a safety circuit designed for the required risk reduction. Reset must not initiate restart. Never bypass safety devices.'
  },

  {
    id: 'xic', name: 'PLC XIC Instruction', cat: 'PLC & Sensors', tag: 'XIC',
    meaning: 'Rockwell Examine If Closed is true when its addressed bit is 1.',
    check: 'XIC does not identify the physical field contact as NO.'
  },

  {
    id: 'xio', name: 'PLC XIO Instruction', cat: 'PLC & Sensors', tag: 'XIO',
    meaning: 'Rockwell Examine If Open is true when its addressed bit is 0.',
    check: 'XIO is a bit test, not automatically an NC field contact.'
  },

  {
    id: 'coil', name: 'Relay / Contactor Coil', cat: 'Coils & Indication', tag: 'K1',
    meaning: 'An energized coil operates its associated relay or contactor contacts.',
    check: 'Verify coil voltage, interlocks, and contact cross-references.'
  },

  {
    id: 'timer', name: 'Timer Relay Coil', cat: 'Coils & Indication', tag: 'KT1',
    meaning: 'A timing relay controls associated timed contacts.',
    check: 'Confirm the timing mode and terminal assignments.'
  },

  {
    id: 'solenoid', name: 'Solenoid Coil', cat: 'Coils & Indication', tag: 'Y1',
    meaning: 'Electrical actuator for a valve or similar device.',
    check: 'The coil command does not guarantee the valve spool shifted.'
  },

  {
    id: 'lamp', name: 'Pilot / Indicator Lamp', cat: 'Coils & Indication', tag: 'H1',
    meaning: 'Indicates an equipment or control-circuit condition.',
    check: 'An indicator lamp is not proof that hazardous energy is isolated.'
  },

  {
    id: 'ol', name: 'Overload NC Auxiliary Contact', cat: 'Protection', tag: 'OL 95-96',
    meaning: 'Auxiliary contact used in a motor overload trip circuit.',
    check: 'Distinguish the trip contact from the overload sensing elements.'
  },

  {
    id: 'heater', name: 'Thermal Overload Element', cat: 'Protection', tag: 'OL',
    meaning: 'Illustrative motor-overload sensing element.',
    check: 'Overload protection is different from short-circuit protection.'
  },

  {
    id: 'fuse', name: 'Fuse', cat: 'Protection', tag: 'FU',
    meaning: 'Overcurrent protective device containing a fusible element.',
    check: 'Confirm fuse type, rating, voltage, and application before replacement.'
  },

  {
    id: 'breaker', name: 'Circuit Breaker', cat: 'Protection', tag: 'CB',
    meaning: 'Circuit switching and overcurrent protection, depending on device type.',
    check: 'Check trip status and identify the correct disconnecting device.'
  },

  {
    id: 'contactor', name: 'Three-Pole Contactor Contacts', cat: 'Motors & Power', tag: 'KM1',
    meaning: 'Three mechanically linked main power contacts.',
    check: 'The corresponding contactor coil may be shown elsewhere on the schematic.'
  },

  {
    id: 'motor', name: 'Three-Phase AC Motor', cat: 'Motors & Power', tag: 'M 3~',
    meaning: 'AC motor supplied by three-phase power.',
    check: 'Use the nameplate for FLA, voltage, RPM, and connections.'
  },

  {
    id: 'xfmr', name: 'Transformer', cat: 'Motors & Power', tag: 'T1',
    meaning: 'Magnetically coupled primary and secondary windings.',
    check: 'Review winding voltage, grounding, and protection.'
  },

  {
    id: 'vfd', name: 'Variable-Frequency Drive', cat: 'Motors & Power', tag: 'VFD',
    meaning: 'Electronic drive controlling AC motor frequency and voltage.',
    check: 'Identify line, motor, control, and stored-energy connections.'
  },

  {
    id: 'plcdi', name: 'PLC Digital Input', cat: 'PLC & Sensors', tag: 'DI',
    meaning: 'PLC input receiving a discrete field-device signal.',
    check: 'Verify common, signal voltage, module type, and input LED.'
  },

  {
    id: 'plcdo', name: 'PLC Digital Output', cat: 'PLC & Sensors', tag: 'DO',
    meaning: 'PLC output supplying or switching a field load.',
    check: 'Check output type, supply, fuse, load, and command.'
  },

  {
    id: 'prox', name: 'Proximity Sensor', cat: 'PLC & Sensors', tag: 'PROX',
    meaning: 'Electronic sensor that detects a target without contact.',
    check: 'Verify PNP/NPN, power, target, and PLC input wiring.'
  },

  {
    id: 'terminal', name: 'Terminal Block / Terminal', cat: 'Wiring', tag: 'TB1',
    meaning: 'Connection point between conductors or field devices.',
    check: 'Trace terminal numbers and wire references.'
  },

  {
    id: 'ground', name: 'Protective Earth / Ground', cat: 'Wiring', tag: 'PE',
    meaning: 'Protective earthing or grounding connection.',
    check: 'Protective earth and grounded circuit conductors serve different purposes.'
  }
];

// Draw all the symbols with inline SVG.
// No external images or libraries required.

function electricalSymbolSVG(id) {
  const l = (a, b, c, d) =>
    `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}"/>`;

  const t = (x, y, v) =>
    `<text x="${x}" y="${y}" text-anchor="middle"
      fill="#cce9fa" stroke="none"
      font-family="Arial,sans-serif"
      font-size="14">${v}</text>`;

  const contacts = (closed = false) =>
    l(15, 55, 83, 55) +
    l(83, 29, 83, 81) +
    l(113, 29, 113, 81) +
    l(113, 55, 205, 55) +
    (closed ? l(76, 81, 120, 29) : '');

  const coil = label =>
    l(15, 55, 70, 55) +
    `<ellipse cx="110" cy="55" rx="40" ry="27"/>` +
    l(150, 55, 205, 55) +
    t(110, 61, label);

  const drawings = {
    no: contacts(),

    nc: contacts(true),

    pbno: contacts() +
      l(82, 12, 114, 12) +
      `<path d="M98 12 V48"
        stroke-dasharray="4 4"/>`,

    pbnc: contacts(true) +
      l(82, 12, 114, 12) +
      `<path d="M98 12 V48"
        stroke-dasharray="4 4"/>`,

    limit: contacts() +
      `<path d="M98 48 V20"
        stroke-dasharray="4 4"/>` +
      l(98, 20, 121, 11) +
      `<circle cx="126" cy="9" r="5"/>` +
      t(99, 100, 'LS — NO'),

    estop: contacts(true) +
      `<path d="M78 17 Q78 5 98 5
        Q118 5 118 17 Z"/>` +
      `<path d="M98 17 V48"
        stroke-dasharray="4 4"/>` +
      t(99, 100, 'E-STOP — NC'),

    xic: contacts() + t(99, 105, 'XIC'),

    xio: contacts(true) + t(99, 105, 'XIO'),

    coil: coil('K1'),

    timer: coil('KT1'),

    solenoid:
      l(15, 55, 76, 55) +
      `<rect x="76" y="30" width="68" height="50"/>` +
      l(82, 74, 138, 36) +
      l(144, 55, 205, 55) +
      t(110, 99, 'Y1'),

    lamp:
      l(15, 55, 77, 55) +
      `<circle cx="110" cy="55" r="32"/>` +
      l(88, 33, 132, 77) +
      l(132, 33, 88, 77) +
      l(143, 55, 205, 55),

    ol: contacts(true) + t(99, 105, 'OL'),

    heater:
      l(15, 55, 66, 55) +
      `<path d="M66 55 C72 32,83 32,89 55
        S107 78,113 55 S131 32,137 55
        S155 78,161 55"/>` +
      l(161, 55, 205, 55) +
      t(110, 100, 'OL'),

    fuse:
      l(15, 55, 77, 55) +
      `<rect x="77" y="39" width="66" height="32"/>` +
      l(77, 55, 143, 55) +
      l(143, 55, 205, 55) +
      t(110, 99, 'FU'),

    breaker:
      l(15, 55, 80, 55) +
      l(80, 55, 134, 30) +
      l(145, 55, 205, 55) +
      l(139, 49, 151, 61) +
      l(139, 61, 151, 49) +
      t(110, 99, 'CB — OPEN'),

    contactor:
      [27, 55, 83].map(y =>
        l(12, y, 80, y) +
        l(80, y, 136, y - 12) +
        `<circle cx="141" cy="${y}" r="3"/>` +
        l(141, y, 208, y)
      ).join('') +
      `<path d="M106 9 V97" stroke-dasharray="5 5"/>` +
      t(191, 105, 'KM1'),

    motor:
      [31, 55, 79].map(y => {

        const x = 129 - Math.sqrt(
          43 ** 2 - (y - 55) ** 2
        );

        return l(10, y, x, y);

      }).join('') +
      `<circle cx="129" cy="55" r="43"/>` +
      t(129, 52, 'M') +
      t(129, 69, '3~'),

    xfmr:
      l(15, 20, 86, 20) +
      l(15, 90, 86, 90) +
      l(134, 20, 205, 20) +
      l(134, 90, 205, 90) +

      `<path d="M86 20
        q24 8.75 0 17.5
        q24 8.75 0 17.5
        q24 8.75 0 17.5
        q24 8.75 0 17.5

        M134 20
        q-24 8.75 0 17.5
        q-24 8.75 0 17.5
        q-24 8.75 0 17.5
        q-24 8.75 0 17.5"/>` +

      l(106, 20, 106, 90) +
      l(114, 20, 114, 90) +

      t(35, 14, 'H1') +
      t(35, 105, 'H2') +
      t(185, 14, 'X1') +
      t(185, 105, 'X2'),

    vfd:
      l(8, 55, 55, 55) +
      `<rect x="55" y="23" width="111" height="64"/>` +
      l(166, 55, 210, 55) +
      t(110, 54, 'VFD') +
      t(110, 73, '~  →  3~'),

    plcdi:
      l(8, 55, 62, 55) +
      `<rect x="62" y="23" width="108" height="64"/>` +
      t(116, 51, 'PLC') + t(116, 70, 'DI') +
      `<path d="M39 43 L54 55 L39 67"/>`,

    plcdo:
      l(8, 55, 62, 55) +
      `<rect x="62" y="23" width="108" height="64"/>` +
      l(170, 55, 210, 55) +
      t(116, 51, 'PLC') + t(116, 70, 'DO') +
      `<path d="M186 43 L202 55 L186 67"/>`,

    prox:
      l(12, 55, 67, 55) +
      `<rect x="67" y="27" width="96" height="57"/>` +
      `<path d="M172 30 Q196 55 172 80
        M181 36 Q198 55 181 74"/>` +
      t(112, 60, 'PROX'),

    terminal:
      l(15, 55, 101, 55) +
      `<circle cx="110" cy="55" r="9"/>` +
      l(119, 55, 205, 55) +
      t(110, 96, 'TB1'),

    ground:
      l(110, 9, 110, 57) +
      l(68, 57, 152, 57) +
      l(80, 69, 140, 69) +
      l(92, 81, 128, 81) +
      t(163, 98, 'PE')
  };

  return `
    <svg viewBox="0 0 220 110"
         aria-hidden="true" focusable="false">
      <g fill="none" stroke="#a7dcff"
         stroke-width="3"
         stroke-linecap="round"
         stroke-linejoin="round">
        ${drawings[id] || ''}
      </g>
    </svg>
  `;
}

// Main Electrical Symbols interface

function referenceSymbolsHTML() {
  return `
    <section id="referenceSymbols" class="subpanel">



      <h3>Electrical Symbols Library</h3>

<p class="footNote">
    Simplified North American ladder-style contacts,
    selected IEC-style symbols, and functional
    equipment sketches. Not a standardized CAD library.

    Search by component name or description.
    Open any symbol to read its explanation.
</p>

      <div class="rsControls">
        <label>Find a Symbol
          <input id="rsSearch" type="search"
                 placeholder="motor, coil, overload, XIC...">
        </label>

        <label>Category
          <select id="rsCategory">
            <option value="all">All Categories</option>
            <option>Contacts</option>
            <option>Coils &amp; Indication</option>
            <option>Protection</option>
            <option>Motors &amp; Power</option>
            <option>PLC &amp; Sensors</option>
            <option>Wiring</option>
          </select>
        </label>
      </div>

      <p id="rsCount" class="footNote"
         aria-live="polite"></p>

      <div id="rsGallery" class="rsGrid"></div>

      <p class="rsNote">
        <strong>Physical NO/NC vs. PLC XIC/XIO:</strong>
        NO and NC describe a physical contact in its
        normal state. XIC and XIO examine PLC bits
        (1 and 0 respectively). They do not establish
        the physical contact type.
        Drawing conventions vary by standard,
        manufacturer and machine.
      </p>

      <details class="mttCalcDetails">
        <summary>
          <strong>Symbol Identification Quiz</strong>
        </summary>

        <div id="rsQuestions"></div>

        <button type="button" id="rsGrade">
          CHECK ANSWERS
        </button>

        <p id="rsScore" aria-live="polite">
          Choose an answer for each question.
        </p>
      </details>

      <p class="footNote">
        Training sketches only. Consult the actual
        machine schematic and manufacturer documentation
        before troubleshooting equipment.
      </p>
    </section>
  `;
}

// Search, filter, expand, and quiz logic

function referenceSymbolsInit() {
  const root = document.getElementById(
    'referenceSymbols'
  );

  if (!root || root.dataset.ready === '1') return;

  root.dataset.ready = '1';

  const el = id => root.querySelector('#' + id);

  function render() {
    const search =
      el('rsSearch').value.trim().toLowerCase();

    const cat = el('rsCategory').value;

    const matches = electricalSymbolItems.filter(
      item =>
        (cat === 'all' || item.cat === cat) &&
        [
          item.name,
          item.cat,
          item.tag,
          item.meaning,
          item.check
        ].join(' ').toLowerCase().includes(search)
    );

    el('rsCount').textContent =
      `${matches.length} of ` +
      `${electricalSymbolItems.length} symbols shown`;

    el('rsGallery').innerHTML = matches.map(
      item => `
        <details class="rsCard">
          <summary>
            ${electricalSymbolSVG(item.id)}
            <span class="rsTitle">
              ${item.name}
            </span>
          </summary>

          <span class="rsTag">
            ${item.cat} · ${item.tag}
          </span>

          <p>
            <strong>Meaning:</strong>
            ${item.meaning}
          </p>

          <p>
            <strong>Field Note:</strong>
            ${item.check}
          </p>
        </details>
      `
    ).join('') ||
      '<p>No matching symbols. Try another search.</p>';
  }

  el('rsSearch').addEventListener('input', render);

  el('rsCategory').addEventListener(
    'change', render
  );

  render();

  // Symbol identification quiz

  const questions = [
    {
      q: 'Which symbol shows a normally closed physical contact?',
      answer: 'nc',
      options: ['no', 'nc', 'coil']
    },
    {
      q: 'Which sketch shows a thermal overload sensing element?',
      answer: 'heater',
      options: ['lamp', 'heater', 'terminal']
    },
    {
      q: 'Which represents a PLC digital output?',
      answer: 'plcdo',
      options: ['plcdi', 'plcdo', 'prox']
    },
    {
      q: 'Which represents a three-phase motor?',
      answer: 'motor',
      options: ['motor', 'xfmr', 'vfd']
    },
    {
      q: 'Which Rockwell instruction is TRUE when a bit is 0?',
      answer: 'xio',
      options: ['xic', 'xio', 'nc']
    }
  ];

  const label = id =>
    electricalSymbolItems.find(
      item => item.id === id
    ).name;

  el('rsQuestions').innerHTML = questions.map(
    (q, i) => `
      <div class="rsQuizRow">
        <p>${i + 1}. ${q.q}</p>

        <select data-rs-question="${i}"
                aria-label="Answer ${i + 1}">
          <option value="">Select an answer</option>

          ${q.options.map(id => `
            <option value="${id}">
              ${label(id)}
            </option>
          `).join('')}
        </select>
      </div>
    `
  ).join('');

  el('rsGrade').addEventListener('click', () => {
    const answers = [
      ...root.querySelectorAll('[data-rs-question]')
    ];

    if (answers.some(answer => !answer.value)) {
      el('rsScore').textContent =
        'Answer all five questions first.';
      return;
    }

    const score = answers.filter(
      (answer, i) =>
        answer.value === questions[i].answer
    ).length;

    el('rsScore').textContent =
      `${score} of ${questions.length} correct. ` +
      (score === questions.length
        ? 'Excellent work!'
        : 'Review the symbols and try again.');
  });
}
