
'use strict';

// MTT V2 — Wiring Color Codes
// Reference only. Never infer circuit safety from color.

const wiringColorPalette = {
  black: ['Black', '#14171d'],
  red: ['Red', '#d93b44'],
  blue: ['Blue', '#2d70da'],
  brown: ['Brown', '#8d572f'],
  orange: ['Orange', '#f28c2f'],
  yellow: ['Yellow', '#ebca36'],
  white: ['White', '#f5f6f8'],
  gray: ['Gray', '#989da7'],
  green: ['Green', '#25a05b'],
  bare: ['Bare copper', '#bc7448'],
  greenYellow: [
    'Green / yellow',
    'repeating-linear-gradient(125deg,#15994b 0 12px,#f3d53c 12px 24px)'
  ],
  whiteBlue: [
    'White / blue stripe',
    'repeating-linear-gradient(125deg,#f5f6f8 0 18px,#347bda 18px 24px)'
  ],
  lightBlue: ['Light blue', '#83c6e8']
};

const wiringColorEntries = [
  [
    'NEC / U.S. installations',
    'Grounded circuit conductor',
    ['white', 'gray'],
    'Code identification',
    'White or gray identification is generally associated with grounded circuit conductors, including neutrals.',
    'A grounded conductor and an equipment grounding conductor are NOT interchangeable. Consult applicable NEC 200.6 rules and exceptions.'
  ],
  [
    'NEC / U.S. installations',
    'Equipment grounding conductor (EGC)',
    ['green', 'greenYellow', 'bare'],
    'Code identification',
    'Common permitted identifications include green, green with yellow stripes, and bare conductors.',
    'Verify bonding and ground paths. Color alone cannot confirm continuity. NEC 250.119.'
  ],
  [
    'NEC / U.S. installations',
    '120/208 V three-phase color set',
    ['black', 'red', 'blue'],
    'Common convention',
    'A common facility phase-color convention is black / red / blue.',
    'NEC does not universally mandate these exact colors for L1/L2/L3. Verify panel labels and voltage.'
  ],
  [
    'NEC / U.S. installations',
    '277/480 V three-phase color set',
    ['brown', 'orange', 'yellow'],
    'Common convention',
    'A commonly seen facility phase-color convention is brown / orange / yellow.',
    'Orange does not by itself identify a high leg in every system. Verify supply type and identification.'
  ],
  [
    'NEC / U.S. installations',
    'High leg — four-wire delta',
    ['orange'],
    'Special identification',
    'High-leg conductors in a 4-wire delta require effective identification; orange is a commonly specified method.',
    'High-leg delta is not the same as 480Y/277 V. Check the applicable NEC article and panel marking.'
  ],
  [
    'NFPA 79 / U.S. machinery',
    'Ungrounded AC and DC power conductors',
    ['black'],
    'Machinery color scheme',
    'Black is used for ungrounded AC and DC power circuits under the common NFPA 79 identification scheme.',
    'Follow the machine drawing and any posted alternate identification system.'
  ],
  [
    'NFPA 79 / U.S. machinery',
    'Ungrounded AC control conductors',
    ['red'],
    'Machinery color scheme',
    'Red identifies ungrounded AC control-circuit conductors in the NFPA 79 scheme.',
    'Do not assume a red control wire is 120 V without checking documentation and testing.'
  ],
  [
    'NFPA 79 / U.S. machinery',
    'Ungrounded DC control conductors',
    ['blue'],
    'Machinery color scheme',
    'Blue identifies ungrounded DC control conductors, often used around 24 VDC devices.',
    'A blue wire is not necessarily a signal output or 0 V; trace its circuit.'
  ],
  [
    'NFPA 79 / U.S. machinery',
    'Grounded AC conductor',
    ['white', 'gray'],
    'Machinery color scheme',
    'White or gray identifies grounded AC conductors in this machinery scheme.',
    'Review machine drawings and grounding configuration.'
  ],
  [
    'NFPA 79 / U.S. machinery',
    'Grounded DC control conductor',
    ['whiteBlue'],
    'Machinery color scheme',
    'White with a blue stripe is a common NFPA 79 identification for grounded DC control conductors.',
    'A DC common is not automatically bonded to protective earth in every system.'
  ],
  [
    'NFPA 79 / U.S. machinery',
    'Excepted circuit — may remain energized',
    ['orange'],
    'Special identification',
    'Orange is associated with excepted conductors that may stay energized with the main disconnect open.',
    'Identify alternate power sources and use the machine-specific isolation procedure.'
  ],
  [
    'NFPA 79 / U.S. machinery',
    'Equipment ground / protective bond',
    ['green', 'greenYellow'],
    'Protective identification',
    'Green or green with yellow stripes marks protective bonding conductors.',
    'Do not repurpose protective conductor identification for control wiring.'
  ],
  [
    'IEC / machinery',
    'Three-phase supply L1 / L2 / L3',
    ['brown', 'black', 'gray'],
    'Common IEC identification',
    'Brown, black, and gray are a commonly used phase-color sequence for IEC installations.',
    'Verify phase order and the equipment standard; colors do not establish rotation.'
  ],
  [
    'IEC / machinery',
    'Neutral conductor',
    ['lightBlue'],
    'IEC identification',
    'Light blue is commonly used to identify the neutral conductor.',
    'A blue-colored DC control wire and a light-blue neutral have different applications.'
  ],
  [
    'IEC / machinery',
    'Protective earth PE',
    ['greenYellow'],
    'Protective identification',
    'Green-yellow is reserved for protective conductors in IEC equipment.',
    'Confirm the PE connection by the appropriate approved test.'
  ],
  [
    'IEC / machinery',
    'Excepted or externally supplied circuits',
    ['orange'],
    'Machinery convention',
    'Orange may indicate circuits not switched off by the main machine disconnect.',
    'Check the actual machine standard, wiring diagram, and external feeds.'
  ],
  [
    'Sensors / M12',
    'Typical 4-pin A-coded M12 cordset',
    ['brown', 'white', 'blue', 'black'],
    'Connector color convention',
    'Common pin-to-color mapping: pin 1 brown, pin 2 white, pin 3 blue, pin 4 black.',
    'Pin functions depend on the connected sensor. Use that product’s wiring diagram.'
  ],
  [
    'Sensors / M12',
    'Typical three-wire DC sensor',
    ['brown', 'blue', 'black'],
    'Manufacturer convention',
    'Many DC sensors use brown for supply +, blue for 0 V, and black for switching output.',
    'Confirm PNP vs NPN, connector pinout, and sensor model before wiring.'
  ]
];

function wiringColorCodesHTML() {
  return `
    <section id="wiringColorCodes" class="subpanel">
      <style>
        
  
#wiringColorCodes .wcControls {
    display: grid;
    grid-template-columns:
        repeat(auto-fit, minmax(min(100%, 180px), 1fr));
    gap: 12px;
    margin: 14px 0;
}

#wiringColorCodes label {
    display: grid;
    gap: 6px;
    color: var(--ui-text);
    font-size: 13px;
}

#wiringColorCodes input,
#wiringColorCodes select {
    width: 100%;
    min-width: 0;
    padding: 11px;
    border: 1px solid var(--ui-input-border);
    border-radius: var(--ui-radius);
    background: var(--ui-background);
    color: var(--ui-text);
}

#wiringColorCodes input:focus,
#wiringColorCodes select:focus {
    outline: 1px solid var(--ui-accent);
}

#wiringColorCodes .wcCard {
    background: var(--ui-inset);
    border: 1px solid var(--ui-border);
    border-radius: var(--ui-panel-radius);
    margin: 11px 0;
    padding: 5px 13px 13px;
}

#wiringColorCodes summary {
    cursor: pointer;
    color: var(--ui-text);
    font-weight: 600;
    font-size: 14px;
    padding: 13px 0;
    line-height: 1.4;
}

#wiringColorCodes summary:hover {
    color: var(--ui-accent);
}

#wiringColorCodes .wcSwatches {
    display: flex;
    gap: 9px;
    flex-wrap: wrap;
    padding: 3px 0 12px;
}

#wiringColorCodes .wcSwatch {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 5px;
    min-width: 85px;
    max-width: 110px;
    text-align: center;
    font-size: 11px;
    color: var(--ui-text);
}

#wiringColorCodes .wcChip {
    height: 32px;
    width: 70px;
    border: 1px solid #b3cce4;
    border-radius: var(--ui-radius);
    box-shadow: none;
}

#wiringColorCodes .wcTag {
    color: var(--ui-muted);
    font-size: 12px;
}

#wiringColorCodes .wcCard p {
    line-height: 1.55;
    margin: 9px 0;
}

#wiringColorCodes .wcWarn {
    padding: 12px;
    margin: 12px 0;
    background: #332b1c;
    border-left: 4px solid #fbbf24;
    border-radius: var(--ui-radius);
    color: #fde68a;
    line-height: 1.5;
}

#wiringColorCodes button {
    background: var(--ui-primary);
    color: var(--ui-text);
    border: 1px solid var(--ui-primary-border);
    border-radius: var(--ui-radius);
    padding: 11px 14px;
    font-weight: 600;
    min-height: 44px;
    cursor: pointer;
}

#wiringColorCodes button:hover:not(:disabled) {
    background: var(--ui-primary-hover);
}

#wiringColorCodes .wcQuiz {
    background: var(--ui-inset);
    border: 1px solid var(--ui-border);
    border-radius: var(--ui-panel-radius);
    padding: 5px 13px 14px;
    margin-top: 14px;
}

#wiringColorCodes .wcQuestion {
    padding: 9px 0;
    border-bottom: 1px solid var(--ui-border);
}

#wiringColorCodes a {
    color: var(--ui-reading);
}


      </style>

      <h3>Wiring Color Codes</h3>

      <p class="footNote">
        Search U.S. installation, NFPA 79 machinery,
        IEC, and sensor wiring colors.
        Tap a result for a field note.
      </p>

      <div class="wcControls">
        <label>Color or circuit
          <input id="wcSearch" type="search"
                 placeholder="24 VDC, ground, neutral, M12...">
        </label>

        <label>Wiring system
          <select id="wcGroup">
            <option value="all">All systems</option>
            <option>NEC / U.S. installations</option>
            <option>NFPA 79 / U.S. machinery</option>
            <option>IEC / machinery</option>
            <option>Sensors / M12</option>
          </select>
        </label>
      </div>

      <p id="wcCount" class="footNote"
         aria-live="polite"></p>

      <div id="wcResults"></div>

      <p class="wcWarn">
        <strong>Important:</strong> Conductor color never
        proves voltage, function, polarity, or absence
        of energy. Confirm with the correct drawing,
        facility standard, approved test methods,
        and applicable adopted code.
      </p>

      <details class="wcQuiz">
        <summary>Wiring Color Knowledge Check</summary>
        <div id="wcQuestions"></div>

        <button type="button" id="wcGrade">
          CHECK ANSWERS
        </button>

        <p id="wcScore" aria-live="polite">
          Choose an answer for each question.
        </p>
      </details>

      <p class="footNote">
        References:
        <a
          href="https://www.osha.gov/laws-regs/regulations/standardnumber/1910/1910.304"
          target="_blank"
          rel="noopener noreferrer">
          OSHA conductor identification
        </a>
        |
        <a
          href="https://www.ul.com/resources/machine-supply-circuit-and-disconnecting-means"
          target="_blank"
          rel="noopener noreferrer">
          UL / NFPA 79 guidance
        </a>
        |
        <a
          href="https://webstore.iec.ch/en/publication/66712"
          target="_blank"
          rel="noopener noreferrer">
          IEC 60445
        </a>
      </p>
    </section>
  `;
}

function wiringColorCodesInit() {
  const root = document.getElementById(
    'wiringColorCodes'
  );

  if (!root || root.dataset.ready === '1') return;

  root.dataset.ready = '1';

  const el = id => root.querySelector('#' + id);

  function render() {
    const query = el('wcSearch')
      .value.trim().toLowerCase();

    const group = el('wcGroup').value;

    const matches = wiringColorEntries.filter(
      ([section, title, colors, type, detail, note]) => {
        const names = colors.map(
          c => wiringColorPalette[c][0]
        ).join(' ');

        const content = [
          section,
          title,
          names,
          type,
          detail,
          note
        ].join(' ').toLowerCase();

        return (
          (group === 'all' || group === section) &&
          content.includes(query)
        );
      }
    );

    const results = el('wcResults');
    results.replaceChildren();

    el('wcCount').textContent =
      `${matches.length} of ` +
      `${wiringColorEntries.length} references shown`;

    for (const [
      section,
      title,
      colors,
      type,
      detail,
      note
    ] of matches) {

      const card = document.createElement('details');
      card.className = 'wcCard';

      const heading = document.createElement('summary');
      heading.textContent = title;

      const badge = document.createElement('p');
      badge.className = 'wcTag';
      badge.textContent = `${section} · ${type}`;

      const swatches = document.createElement('div');
      swatches.className = 'wcSwatches';

      for (const color of colors) {
        const [name, fill] = wiringColorPalette[color];

        const swatch = document.createElement('div');
        swatch.className = 'wcSwatch';

        const chip = document.createElement('span');
        chip.className = 'wcChip';
        chip.style.background = fill;

        const text = document.createElement('span');
        text.textContent = name;

        swatch.append(chip, text);
        swatches.appendChild(swatch);
      }

      const description = document.createElement('p');
      description.textContent = detail;

      const caution = document.createElement('p');
      caution.textContent = `Field note: ${note}`;

      card.append(
        heading,
        badge,
        swatches,
        description,
        caution
      );

      results.appendChild(card);
    }

    if (!matches.length) {
      const empty = document.createElement('p');

      empty.textContent =
        'No matches. Try another color or system.';

      results.appendChild(empty);
    }
  }

  el('wcSearch').addEventListener('input', render);
  el('wcGroup').addEventListener('change', render);

  // Interactive knowledge check

  const quiz = [
    [
      'Is black/red/blue universally required for 120/208 V phases by the NEC?',
      ['Yes', 'No — a common convention'],
      1
    ],
    [
      'In common NFPA 79 machinery wiring, what color indicates ungrounded DC control?',
      ['Blue', 'Green', 'White'],
      0
    ],
    [
      'What can orange indicate in an industrial machinery panel?',
      [
        'A circuit that may remain energized',
        'Guaranteed zero volts',
        'Protective earth'
      ],
      0
    ],
    [
      'For common 4-pin A-coded M12 cordsets, what color is pin 3?',
      ['Red', 'Blue', 'Orange'],
      1
    ],
    [
      'Does a white conductor prove a circuit is deenergized?',
      ['Yes', 'No'],
      1
    ]
  ];

  const quizRoot = el('wcQuestions');

  quiz.forEach(([question, answers], i) => {
    const wrapper = document.createElement('div');
    wrapper.className = 'wcQuestion';

    const text = document.createElement('p');
    text.textContent = `${i + 1}. ${question}`;

    const select = document.createElement('select');
    select.dataset.wcQuestion = String(i);

    const placeholder = document.createElement('option');
    placeholder.value = '';
    placeholder.textContent = 'Select an answer';

    select.appendChild(placeholder);

    answers.forEach((answer, index) => {
      const option = document.createElement('option');

      option.value = String(index);
      option.textContent = answer;

      select.appendChild(option);
    });

    wrapper.append(text, select);
    quizRoot.appendChild(wrapper);
  });

  el('wcGrade').addEventListener('click', () => {
    const answers = [
      ...root.querySelectorAll('[data-wc-question]')
    ];

    if (answers.some(a => a.value === '')) {
      el('wcScore').textContent =
        'Answer all five questions first.';
      return;
    }

    const score = answers.filter(
      (a, i) =>
        Number(a.value) === quiz[i][2]
    ).length;

    el('wcScore').textContent =
      `${score} of ${quiz.length} correct. ` +
      (score === quiz.length
        ? 'Nice work, captain!'
        : 'Review the field notes and try again.');
  });

  render();
}
