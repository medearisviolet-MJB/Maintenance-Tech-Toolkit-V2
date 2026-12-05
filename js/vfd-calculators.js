

'use strict';

// =============================================
// MTT V2 - MOTOR & VFD CALCULATOR SYSTEM
// =============================================

const MTT_VFD_CALC = (() => {

  const num = (name, label, value, min = 0, max = null) =>
    ({ name, label, value, min, max });

  const row = (label, value, unit) =>
    ({ label, value, unit });

  const positive = 0.000001;

  const check = (ok, message) => {

    if (!ok) throw new Error(message);

  };

  const fmt = n =>
    n !== 0 &&
    (Math.abs(n) < 0.0001 || Math.abs(n) >= 1e9)

      ? n.toExponential(5)

      : n.toLocaleString('en-US', {
          maximumSignificantDigits: 6
        });

  const esc = s => String(s).replace(
    /[&<>"']/g,
    c => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    })[c]
  );


  // =============================================
  // CALCULATOR DEFINITIONS
  // =============================================

  const tools = [


    // ===========================================
    // 1. MOTOR RPM AND VFD FREQUENCY
    // ===========================================

    {
      id: 'vfdCalcRpm',
      out: 'vfdRpmResult',

      title: 'Motor RPM at VFD Frequency',

      modes: [

        ['speed', 'Frequency to motor RPM'],

        ['frequency', 'Target RPM to frequency']

      ],

      fields: m => [

        num(
          'ratedRpm',
          'Motor nameplate RPM',
          1750,
          positive
        ),

        num(
          'ratedHz',
          'Motor rated frequency (Hz)',
          60,
          positive
        ),

        m === 'speed'

          ? num(
              'outputHz',
              'VFD output frequency (Hz)',
              45
            )

          : num(
              'targetRpm',
              'Target motor RPM',
              1312.5
            )

      ],

      formulas: m => m === 'speed'

        ? ['N = Nr × f / fr']

        : ['f = N × fr / Nr'],

      definitions:
        'N = estimated or target motor RPM; ' +
        'Nr = rated motor RPM; ' +
        'f = VFD frequency (Hz); ' +
        'fr = rated frequency (Hz).',

      note:
        'Nameplate-speed estimate. Actual RPM varies ' +
        'with slip, load and control mode. Check motor ' +
        'and drive speed limits before applying a frequency.',

      calculate: v => {

        check(
          v.ratedRpm > 0 && v.ratedHz > 0,
          'Motor ratings must be positive.'
        );

        const hz = v.mode === 'speed'

          ? v.outputHz

          : v.targetRpm / v.ratedRpm * v.ratedHz;

        const rpm = v.mode === 'speed'

          ? v.ratedRpm * (hz / v.ratedHz)

          : v.targetRpm;

        const result = [

          row(
            'Estimated motor speed',
            rpm,
            'RPM'
          ),

          row(
            'VFD frequency',
            hz,
            'Hz'
          ),

          row(
            'Rated frequency percentage',
            100 * (hz / v.ratedHz),
            '%'
          )

        ];

        if (hz > v.ratedHz) {

          result.note =
            'Above rated motor frequency. ' +
            'Verify permitted operating speed.';

        }

        return result;

      }

    },


    // ===========================================
    // 2. CONVEYOR BELT SPEED
    // ===========================================

    {
      id: 'vfdCalcConveyor',
      out: 'vfdConveyorResult',

      title: 'Conveyor Belt Speed',

      modes: [

        ['speed', 'Motor RPM to belt speed'],

        ['motor', 'Target belt speed to motor RPM']

      ],

      fields: m => [

        m === 'speed'

          ? num(
              'motorRpm',
              'Motor shaft speed (RPM)',
              1750
            )

          : num(
              'targetSpeed',
              'Target belt speed (ft/min)',
              100
            ),

        num(
          'ratio',
          'Gear ratio (motor : roller)',
          20,
          positive
        ),

        num(
          'diameter',
          'Drive roller diameter (in)',
          4,
          positive
        ),

        num(
          'distance',
          'Belt travel distance (ft)',
          100
        )

      ],

      formulas: m => [

        ...(m === 'speed'

          ? [

              'Nr = Nm / GR',

              'S = π × d × Nr / 12'

            ]

          : [

              'Nr = 12 × S / (π × d)',

              'Nm = Nr × GR'

            ]),

        'Sm = S × 0.3048',

        't = 60 × L / S (S > 0)'

      ],

      definitions:
        'Nm = motor RPM; Nr = roller RPM; ' +
        'GR = motor-to-roller ratio; ' +
        'd = roller diameter (in); ' +
        'S = belt speed (ft/min); ' +
        'Sm = belt speed (m/min); ' +
        'L = travel distance (ft); ' +
        't = travel time (s).',

      note:
        'Theoretical steady-state speed without slip ' +
        'or acceleration. A 20:1 ratio means 20 motor ' +
        'revolutions per roller revolution.',

      calculate: v => {

        check(
          v.ratio > 0 && v.diameter > 0,
          'Gear ratio and diameter must be positive.'
        );

        const roller = v.mode === 'speed'

          ? v.motorRpm / v.ratio

          : 12 * v.targetSpeed /
            (Math.PI * v.diameter);

        const motor = v.mode === 'speed'

          ? v.motorRpm

          : roller * v.ratio;

        const speed = v.mode === 'speed'

          ? Math.PI * v.diameter * roller / 12

          : v.targetSpeed;

        const time = v.distance === 0

          ? 0

          : speed > 0

            ? 60 * (v.distance / speed)

            : null;

        const result = [

          row(
            'Motor speed',
            motor,
            'RPM'
          ),

          row(
            'Roller speed',
            roller,
            'RPM'
          ),

          row(
            'Belt speed',
            speed,
            'ft/min'
          ),

          row(
            'Metric belt speed',
            speed * 0.3048,
            'm/min'
          ),

          row(
            'Travel time',
            time,
            's'
          )

        ];

        if (time === null) {

          result.note =
            'Belt is stationary; positive travel ' +
            'distance cannot be completed.';

        }

        return result;

      }

    },


    // ===========================================
    // 3. 4–20 mA VFD SPEED REFERENCE
    // ===========================================

    {
      id: 'vfdCalcSignal',
      out: 'vfdSignalResult',

      title: '4–20 mA to VFD Speed Reference',

      modes: [

        ['signal', 'mA to frequency'],

        ['frequency', 'Frequency to mA'],

        ['percent', 'Percent of signal span']

      ],

      fields: m => [

        m === 'signal'

          ? num(
              'ma',
              'Analog signal (mA)',
              12,
              4,
              20
            )

          : m === 'frequency'

            ? num(
                'targetHz',
                'Target frequency (Hz)',
                30
              )

            : num(
                'percent',
                'Signal span (%)',
                50,
                0,
                100
              ),

        num(
          'minHz',
          'Frequency at 4 mA (Hz)',
          0
        ),

        num(
          'maxHz',
          'Frequency at 20 mA (Hz)',
          60
        )

      ],

      formulas: m => m === 'signal'

        ? [

            's = (I − 4) / 16',

            'f = f4 + s × (f20 − f4)',

            '% = 100 × s'

          ]

        : m === 'frequency'

          ? [

              's = (f − f4) / (f20 − f4)',

              'I = 4 + 16 × s',

              '% = 100 × s'

            ]

          : [

              's = % / 100',

              'I = 4 + 16 × s',

              'f = f4 + s × (f20 − f4)'

            ],

      definitions:
        'I = signal (mA); f = frequency (Hz); ' +
        'f4 / f20 = frequency at 4 / 20 mA; ' +
        's = fractional signal span.',

      note:
        'Linear reference scaling, increasing or decreasing. ' +
        'Endpoints must differ. Verify actual drive input ' +
        'selection, scaling, direction and speed limits.',

      calculate: v => {

        const span = v.maxHz - v.minHz;

        check(
          span !== 0,
          'The 4 mA and 20 mA frequencies must differ.'
        );

        const s = v.mode === 'signal'

          ? (v.ma - 4) / 16

          : v.mode === 'frequency'

            ? (v.targetHz - v.minHz) / span

            : v.percent / 100;

        check(
          s >= 0 && s <= 1,
          'Value is outside the configured signal range.'
        );

        return [

          row(
            'Analog signal',
            4 + 16 * s,
            'mA'
          ),

          row(
            'Speed reference',

            v.mode === 'frequency'

              ? v.targetHz

              : v.minHz + s * span,

            'Hz'
          ),

          row(
            'Signal span',
            100 * s,
            '%'
          )

        ];

      }

    }

  ];


  // =============================================
  // SHARED INPUT GENERATOR
  // =============================================

  function fieldHTML(f) {

    return `

      <label>

        ${esc(f.label)}

        <input

          name="${f.name}"

          type="number"

          step="any"

          value="${f.value}"

          min="${f.min}"

          ${f.max == null
            ? ''
            : `max="${f.max}"`}

          required>

      </label>

    `;

  }


  // =============================================
  // SHARED CALCULATOR HTML GENERATOR
  // =============================================

  function cardHTML(c) {

    return `

      <details class="vfdCalcCard">

        <summary>

          ${esc(c.title)}

        </summary>


        <form id="${c.id}">


          <label>

            Calculation mode

            <select name="mode">

              ${c.modes.map(([value, label]) => `

                <option value="${value}">

                  ${esc(label)}

                </option>

              `).join('')}

            </select>

          </label>


          <div class="vfdFields">

            ${c.fields(c.modes[0][0])
              .map(fieldHTML)
              .join('')}

          </div>


          <div class="vfdActions">

            <button type="submit">

              CALCULATE

            </button>

            <button type="button" data-vfd-reset>

              RESET

            </button>

          </div>


          <div class="vfdCaption">

            CALCULATION RESULTS

          </div>


          <output

            id="${c.out}"

            aria-live="polite">

          </output>


          <p class="vfdCalcStatus"

             role="status">

          </p>


          <div class="vfdFormula">

            <div class="vfdCaption">

              REFERENCE FORMULAS

            </div>

            <div class="vfdEquations">

            </div>

            <p>

              ${esc(c.definitions)}

            </p>

          </div>


          <p class="footNote">

            ${esc(c.note)}

          </p>


        </form>

      </details>

    `;

  }


  // =============================================
  // SHARED CALCULATION AND EVENT ENGINE
  // =============================================

  function bind(c, root) {

    const form = root.querySelector('#' + c.id);

    if (!form || form.dataset.vfdInitialized) {

      return;

    }

    form.dataset.vfdInitialized = 'true';


    const mode =
      form.elements.namedItem('mode');

    const fields =
      form.querySelector('.vfdFields');

    const output =
      form.querySelector('output');

    const status =
      form.querySelector('.vfdCalcStatus');

    const equations =
      form.querySelector('.vfdEquations');


    // Clear stale results

    function clear(message) {

      output.textContent = '—';

      status.textContent = message;

    }


    // Execute calculation

    function calculate() {

      if (!form.checkValidity()) {

        return clear('Check input values.');

      }

      try {

        const v = {

          mode: mode.value

        };


        c.fields(mode.value).forEach(f => {

          v[f.name] = form.elements
            .namedItem(f.name)
            .valueAsNumber;

          check(

            Number.isFinite(v[f.name]),

            'Enter valid numerical values.'

          );

        });


        const rows = c.calculate(v);


        check(

          rows.every(r =>

            r.value === null ||

            (
              Number.isFinite(r.value) &&
              r.value >= 0
            )

          ),

          'Result exceeds the supported numerical range.'

        );


        // Render numerical results

        output.innerHTML = rows.map(r => `

          <span class="vfdReading">

            <small>

              ${esc(r.label)}

            </small>

            <strong>

              ${r.value === null

                ? 'N/A'

                : esc(fmt(r.value)) +
                  ' ' + esc(r.unit)}

            </strong>

          </span>

        `).join('');


        status.textContent =

          rows.note || 'Calculation complete.';


      } catch (error) {

        clear(error.message);

      }

    }


    // Rebuild fields and formulas

    function rebuild() {

      fields.innerHTML = c.fields(mode.value)

        .map(fieldHTML)

        .join('');


      equations.innerHTML = c.formulas(mode.value)

        .map(e => `<span>${esc(e)}</span>`)

        .join('');


      calculate();

    }


    // Calculate button

    form.addEventListener('submit', e => {

      e.preventDefault();

      if (form.reportValidity()) {

        calculate();

      }

    });


    // Clear stale readings when inputs change

    form.addEventListener('input', e => {

      if (e.target.matches('input')) {

        clear(

          'Press CALCULATE to update results.'

        );

      }

    });


    // Change calculation mode

    mode.addEventListener('change', rebuild);


    // Reset button

    form.querySelector('[data-vfd-reset]')

      .addEventListener('click', () => {

        mode.value = c.modes[0][0];

        rebuild();

      });


    // Initialize default values

    rebuild();

  }


  // =============================================
  // SHARED PROFESSIONAL STYLING
  // =============================================

  const styles = `


    /* Calculator accordion */

    #vfdCalcPage .vfdCalcCard {

      background: var(--ui-panel, #23272c);

      border: 1px solid var(--ui-border, #454c54);

      border-radius: 6px;

      margin-top: 12px;

      overflow: hidden;

      min-width: 0;

    }


    #vfdCalcPage .vfdCalcCard > summary {

      cursor: pointer;

      padding: 15px;

      color: #e2e8f0;

      font-weight: 600;

    }


    #vfdCalcPage .vfdCalcCard > summary:hover {

      background: var(--ui-control, #2c3137);

    }


    #vfdCalcPage .vfdCalcCard[open] > summary {

      background: var(--ui-selection, #303e4c);

      border-bottom: 1px solid

        var(--ui-border, #454c54);

    }


    /* Calculator forms */

    #vfdCalcPage form {

      display: grid;

      gap: 14px;

      padding: 16px;

      min-width: 0;

    }


    #vfdCalcPage label {

      display: grid;

      gap: 6px;

      color: #cbd5e1;

      font-size: 13px;

      min-width: 0;

    }


    /* Responsive input grid */

    #vfdCalcPage .vfdFields {

      display: grid;

      grid-template-columns:

        repeat(

          auto-fit,

          minmax(min(100%, 190px), 1fr)

        );

      gap: 12px;

    }


    /* Inputs and dropdowns */

    #vfdCalcPage input,

    #vfdCalcPage select {

      box-sizing: border-box;

      width: 100%;

      min-width: 0;

      padding: 11px;

      background: var(--ui-background, #171a1e);

      color: #e2e8f0;

      border: 1px solid #555d66;

      border-radius: 4px;

      font: inherit;

    }


    #vfdCalcPage input:focus,

    #vfdCalcPage select:focus {

      outline: 1px solid

        var(--ui-accent, #61a6ee);

    }


    /* Calculate and reset controls */

    #vfdCalcPage .vfdActions {

      display: grid;

      grid-template-columns:

        minmax(0, 2fr) minmax(0, 1fr);

      gap: 10px;

    }


    #vfdCalcPage button {

      min-height: 44px;

      padding: 10px;

      background: #344d64;

      color: #e2e8f0;

      border: 1px solid #597f9e;

      border-radius: 4px;

      font-weight: 600;

      cursor: pointer;

    }


    #vfdCalcPage button[data-vfd-reset] {

      background: var(--ui-control, #2c3137);

      border-color: var(--ui-border, #454c54);

    }


    #vfdCalcPage button:hover {

      filter: brightness(1.15);

    }


    /* Section labels */

    #vfdCalcPage .vfdCaption {

      color: var(--ui-muted, #a8afb8);

      font-size: 11px;

      font-weight: 600;

      letter-spacing: .8px;

    }


    /* Result grid */

    #vfdCalcPage output {

      display: grid;

      grid-template-columns:

        repeat(

          auto-fit,

          minmax(min(100%, 155px), 1fr)

        );

      gap: 10px;

      background: transparent;

      padding: 0;

      border: 0;

      color: #e2e8f0;

    }


    /* Individual readings */

    #vfdCalcPage .vfdReading {

      display: grid;

      gap: 8px;

      min-width: 0;

      padding: 12px;

      background: #191c20;

      border: 1px solid #597f9e;

      border-radius: 4px;

    }


    #vfdCalcPage .vfdReading small {

      color: var(--ui-muted, #a8afb8);

      font-size: 11px;

    }


    #vfdCalcPage .vfdReading strong {

      color: #8cc0f5;

      font:

        600 clamp(17px, 2.6vw, 24px)

        Consolas, monospace;

      overflow-wrap: anywhere;

    }


    /* Reference formula panel */

    #vfdCalcPage .vfdFormula {

      background: #191c20;

      border: 1px solid var(--ui-border, #454c54);

      border-radius: 4px;

      padding: 13px;

      min-width: 0;

    }


    #vfdCalcPage .vfdEquations {

      display: grid;

      grid-template-columns:

        repeat(

          auto-fit,

          minmax(min(100%, 180px), 1fr)

        );

      gap: 8px;

      margin-top: 10px;

    }


    #vfdCalcPage .vfdEquations span {

      background: var(--ui-panel, #23272c);

      border: 1px solid var(--ui-border, #454c54);

      border-radius: 4px;

      padding: 12px;

      color: #e2e8f0;

      font:

        17px/1.5 "Cambria Math", Georgia, serif;

      overflow-wrap: anywhere;

    }


    /* Status messages and technical notes */

    #vfdCalcPage .vfdCalcStatus,

    #vfdCalcPage .vfdFormula p,

    #vfdCalcPage .footNote {

      color: var(--ui-muted, #a8afb8);

      font-size: 12px;

      line-height: 1.6;

      margin: 0;

      overflow-wrap: anywhere;

    }


    #vfdCalcPage .vfdFormula p {

      margin-top: 10px;

    }


    /* Mobile responsiveness */

    @media (max-width: 600px) {

      #vfdCalcPage form {

        padding: 12px;

        gap: 12px;

      }


      #vfdCalcPage .vfdFields {

        grid-template-columns: 1fr;

      }

    }

  `;


  // =============================================
  // PUBLIC CALCULATOR INTERFACE
  // =============================================

  return {

    html: () => `

      <section id="vfdCalcPage" class="subpanel">

        <style>

          ${styles}

        </style>


        <h3>

          Motor &amp; VFD Calculators

        </h3>


        <p class="footNote">

          Practical motor-speed, conveyor and analog

          reference calculations.

          Open each calculator independently.

        </p>


        ${tools.map(cardHTML).join('')}


      </section>

    `,


    init: () => {

      const root = document.getElementById(

        'vfdCalcPage'

      );

      if (root) {

        tools.forEach(c => bind(c, root));

      }

    }

  };

})();


// =============================================
// EXISTING APPLICATION INITIALIZATION FUNCTIONS
// =============================================

function vfdCalculatorsHTML() {

  return MTT_VFD_CALC.html();

}


function vfdCalculatorsInit() {

  MTT_VFD_CALC.init();

}
