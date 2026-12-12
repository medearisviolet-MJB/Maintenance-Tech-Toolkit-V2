'use strict';

// =============================================
// MTT V2 — WIRING COLOR CODES
// 2023 NEC / 2024 NFPA 79 / IEC / Sensor Wiring
// =============================================

// Reference only.
// Never infer circuit safety from conductor color.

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
    'linear-gradient(90deg,#15994b 35%,#f3d53c 35%,#f3d53c 65%,#15994b 65%)'
  ],

  whiteBlue: [
    'White / blue stripe',
    'linear-gradient(90deg,#f5f6f8 35%,#347bda 35%,#347bda 65%,#f5f6f8 65%)'
  ],

  orangeBlue: [
    'Orange / blue stripe',
    'linear-gradient(90deg,#f28c2f 35%,#347bda 35%,#347bda 65%,#f28c2f 65%)'
  ],

  whiteOrange: [
    'White / orange stripe',
    'linear-gradient(90deg,#f5f6f8 35%,#f28c2f 35%,#f28c2f 65%,#f5f6f8 65%)'
  ],

  lightBlue: ['Light blue', '#83c6e8']
};


// =============================================
// WIRING COLOR REFERENCE DATA
// =============================================

const wiringColorEntries = [

  // ===========================================
  // NEC / U.S. INSTALLATIONS
  // ===========================================

  [
    'NEC / U.S. installations',
    'Grounded circuit conductor',
    ['white', 'gray'],
    'Code identification',
    'White or gray identification is generally associated with grounded circuit conductors, including neutrals.',
    'A grounded conductor and an equipment grounding conductor are NOT interchangeable. Consult applicable 2023 NEC 200.6 rules and exceptions.'
  ],

  [
    'NEC / U.S. installations',
    'Equipment grounding conductor (EGC)',
    ['green', 'greenYellow', 'bare'],
    'Code identification',
    'Common permitted identifications include green, green with yellow stripes, and bare conductors.',
    'Verify bonding and ground paths. Color alone cannot confirm continuity. See 2023 NEC 250.119.'
  ],

  [
    'NEC / U.S. installations',
    '120/208 V three-phase color set',
    ['black', 'red', 'blue'],
    'Common convention',
    'A common facility phase-color convention is black / red / blue.',
    'NEC does not universally mandate these exact colors for L1/L2/L3. Verify panel labels, supply voltage and facility identification standards.'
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
    'A high-leg conductor in a four-wire delta system requires identification by orange marking or another effective method.',
    'High-leg delta is not the same as 480Y/277 V. See applicable 2023 NEC 110.15 and 230.56 requirements.'
  ],


  // ===========================================
  // NFPA 79 / U.S. INDUSTRIAL MACHINERY
  // ===========================================

  [
    'NFPA 79 / U.S. machinery',
    'Ungrounded AC and DC power conductors',
    ['black'],
    '2024 NFPA 79 — 13.2.4.3',
    'Black is a permitted identification color for ungrounded AC and DC power conductors.',
    'Alternative identification systems may be used subject to applicable requirements. Follow machine documentation and posted identification standards.'
  ],

  [
    'NFPA 79 / U.S. machinery',
    'Ungrounded AC control conductors',
    ['red'],
    '2024 NFPA 79 — 13.2.4.3',
    'Red is a permitted identification color for ordinary ungrounded AC control conductors.',
    'Do not assume a red control wire is 120 V without checking documentation and approved testing procedures.'
  ],

  [
    'NFPA 79 / U.S. machinery',
    'Ungrounded DC control conductors',
    ['blue'],
    '2024 NFPA 79 — 13.2.4.3',
    'Blue is a permitted identification color for ordinary ungrounded DC control conductors, commonly encountered in 24 VDC control systems.',
    'A blue wire does not establish its voltage, polarity or signal function. Trace the circuit using the machine drawings.'
  ],

  [
    'NFPA 79 / U.S. machinery',
    'Grounded AC conductor',
    ['white', 'gray'],
    '2024 NFPA 79 — 13.2.3.1',
    'White and gray are identification options for grounded AC conductors. Other specified marking methods and exceptions may apply.',
    'A grounded circuit conductor is not necessarily an equipment grounding conductor. Verify the machine grounding configuration.'
  ],

  [
    'NFPA 79 / U.S. machinery',
    'Grounded DC circuit conductor',
    ['whiteBlue'],
    '2024 NFPA 79 — 13.2.3.2',
    'White with a blue stripe identifies a grounded current-carrying DC conductor under this identification scheme.',
    'A DC common or negative conductor is not automatically grounded. Verify the actual circuit configuration and applicable exceptions.'
  ],

  [
    'NFPA 79 / U.S. machinery',
    'Ungrounded AC — excepted circuit',
    ['orange'],
    '2024 NFPA 79 — 13.2.4.1',
    'Orange identifies ungrounded AC conductors that remain energized after the main supply disconnect is switched off.',
    'Identify all alternate energy sources and follow machine-specific isolation procedures. Applicable exceptions may exist.'
  ],

  [
    'NFPA 79 / U.S. machinery',
    'Ungrounded DC — excepted circuit',
    ['orangeBlue'],
    '2024 NFPA 79 — 13.2.4.1',
    'Orange with a blue stripe identifies ungrounded DC conductors that remain energized after the main supply disconnect is switched off.',
    'Opening the main disconnect does not necessarily isolate externally supplied DC circuits. Applicable exceptions may exist.'
  ],

  [
    'NFPA 79 / U.S. machinery',
    'Grounded AC/DC — excepted circuit',
    ['whiteOrange'],
    '2024 NFPA 79 — 13.2.3.2',
    'White with an orange stripe identifies grounded current-carrying AC or DC conductors associated with circuits remaining energized.',
    'Grounded conductors can carry current. Verify all energy sources, circuit isolation and absence of voltage before servicing.'
  ],

  [
    'NFPA 79 / U.S. machinery',
    'Equipment ground / protective bond',
    ['green', 'greenYellow'],
    '2024 NFPA 79 — 13.2.2',
    'Insulated equipment grounding conductors are identified using green or predominantly green insulation with yellow stripes.',
    'Protective conductor identification is reserved for grounding purposes, subject to specific exceptions. Verify bonding and continuity.'
  ],


  // ===========================================
  // IEC / MACHINERY
  // ===========================================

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


  // ===========================================
  // SENSORS / M12
  // ===========================================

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


// =============================================
// WIRING COLOR CODES HTML
// =============================================

function wiringColorCodesHTML() {
  return `

    <section id="wiringColorCodes" class="subpanel">

      <h3>Wiring Color Codes</h3>

      <p class="footNote">
        Search U.S. installation, NFPA 79 machinery,
        IEC, and sensor wiring colors.

        U.S. references are based on the 2023 NEC
        and 2024 NFPA 79.

        Tap a result for a field note.
      </p>

      <div class="wcControls">

        <label>
          Color or circuit

          <input id="wcSearch"
                 type="search"
                 placeholder="24 VDC, ground, neutral, M12...">
        </label>

        <label>
          Wiring system

          <select id="wcGroup">

            <option value="all">All systems</option>

            <option>NEC / U.S. installations</option>

            <option>NFPA 79 / U.S. machinery</option>

            <option>IEC / machinery</option>

            <option>Sensors / M12</option>

          </select>
        </label>

      </div>

      <p id="wcCount"
         class="footNote"
         aria-live="polite">
      </p>

      <div id="wcResults"></div>

      <p class="wcWarn">

        <strong>Important:</strong>

        Conductor color never proves voltage, function,
        polarity, or absence of energy.

        Identification requirements vary by standard,
        edition, equipment type and permitted exceptions.

        Orange and striped excepted-circuit conductors
        may remain energized when the main disconnect
        is off.

        Confirm with the correct drawing, facility
        standard and applicable adopted code.

        Follow approved lockout/tagout procedures,
        isolate all energy sources and verify absence
        of voltage before servicing equipment.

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
          href="https://www.nfpa.org/70"
          target="_blank"
          rel="noopener noreferrer">
          NFPA 70 / NEC
        </a>

        |

        <a
          href="https://www.nfpa.org/79"
          target="_blank"
          rel="noopener noreferrer">
          NFPA 79 — Section 13.2
        </a>

        |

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
          UL machinery guidance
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


// =============================================
// WIRING COLOR CODES INITIALIZATION
// =============================================

function wiringColorCodesInit() {

  const root = document.getElementById(
    'wiringColorCodes'
  );

  if (!root || root.dataset.ready === '1') return;

  root.dataset.ready = '1';

  const el = id => root.querySelector('#' + id);


  // ===========================================
  // SEARCH AND FILTERING
  // ===========================================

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


    // =========================================
    // REFERENCE CARD GENERATOR
    // =========================================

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


      // =======================================
      // COLOR SWATCH GENERATOR
      // =======================================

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


    // =========================================
    // EMPTY SEARCH STATE
    // =========================================

    if (!matches.length) {

      const empty = document.createElement('p');

      empty.textContent =
        'No matches. Try another color or system.';

      results.appendChild(empty);

    }

  }

  el('wcSearch').addEventListener('input', render);

  el('wcGroup').addEventListener('change', render);


  // ===========================================
  // INTERACTIVE KNOWLEDGE CHECK
  // ===========================================

  const quiz = [

    [
      'Is black/red/blue universally required for 120/208 V phases by the NEC?',

      [
        'Yes',
        'No — a common convention'
      ],

      1
    ],

    [
      'Under the NFPA 79 color scheme, what color identifies ordinary ungrounded DC control conductors?',

      [
        'Blue',
        'Green',
        'White'
      ],

      0
    ],

    [
      'Under the 2024 NFPA 79 color scheme, what color identifies ungrounded AC conductors that remain energized with the main disconnect off?',

      [
        'Orange',
        'Green',
        'White'
      ],

      0
    ],

    [
      'Under the 2024 NFPA 79 color scheme, what color identifies ungrounded DC conductors that remain energized with the main disconnect off?',

      [
        'Solid orange',
        'Orange with a blue stripe',
        'Green with a yellow stripe'
      ],

      1
    ],

    [
      'Under the NFPA 79 color scheme, what color identifies grounded current-carrying AC or DC conductors associated with excepted circuits?',

      [
        'Solid green',
        'Solid red',
        'White with an orange stripe'
      ],

      2
    ],

    [
      'For common 4-pin A-coded M12 cordsets, what color is pin 3?',

      [
        'Red',
        'Blue',
        'Orange'
      ],

      1
    ],

    [
      'Does a white conductor prove a circuit is deenergized?',

      [
        'Yes',
        'No'
      ],

      1
    ]

  ];


  // ===========================================
  // QUIZ QUESTION GENERATOR
  // ===========================================

  const quizRoot = el('wcQuestions');

  quiz.forEach(([question, answers], i) => {

    const wrapper = document.createElement('div');

    wrapper.className = 'wcQuestion';

    const text = document.createElement('p');

    text.textContent = `${i + 1}. ${question}`;

    const select = document.createElement('select');

    select.dataset.wcQuestion = String(i);

    select.setAttribute(
      'aria-label',
      `Question ${i + 1}: ${question}`
    );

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


  // ===========================================
  // QUIZ GRADING
  // ===========================================

  el('wcGrade').addEventListener('click', () => {

    const answers = [
      ...root.querySelectorAll('[data-wc-question]')
    ];

    if (answers.some(a => a.value === '')) {

      el('wcScore').textContent =
        `Answer all ${quiz.length} questions first.`;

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


  // INITIAL RENDER

  render();

}