
'use strict';

// =============================================
// MTT V2 - ELECTRICAL CALCULATOR SYSTEM
// All 10 electrical calculators
// =============================================

const MTT_EC = (() => {

  const SQ3 = Math.sqrt(3);

  const number = (
    name, label, value, min = 0, max = null
  ) => ({
    name, label, value, min, max
  });

  const select = (name, label, value, options) =>
    ({ name, label, value, options });

  const phase = (value = '3') =>
    select('phase', 'Circuit phase', value, [
      ['3', 'Three-phase'],
      ['1', 'Single-phase']
    ]);

  const volts = (name, label, value) =>
    number(name, label, value, 0.000001);

  const eff = () =>
    number('eff', 'Efficiency (%)', 90, 0.000001, 100);

  const powerFactor = () =>
    number('pf', 'Power factor', 0.85, 0.000001, 1);

  const k = v => v.phase === '3' ? SQ3 : 1;

  const factor = v =>
    v.phase === '3' ? '√3' : '1';

  const fail = message => {
    throw new Error(message);
  };

  const requireValues = (condition, message) => {
    if (!condition) fail(message);
  };

  const reading = (label, value, unit = '') =>
    ({ label, value, unit });

  const fmt = n =>
    n !== 0 &&
      (Math.abs(n) < 0.0001 || Math.abs(n) >= 1e9)
      ? n.toExponential(5)
      : n.toLocaleString('en-US', {
        maximumSignificantDigits: 6
      });

  const esc = x => String(x).replace(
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
  // CONDUCTOR RESISTANCE TABLE
  // Approximate ohms per 1000 ft at 20°C
  // Copper / Aluminum
  // =============================================

  const resistance = {

    '14': [3.14, 5.17],
    '12': [1.98, 3.25],
    '10': [1.24, 2.04],
    '8': [0.778, 1.28],
    '6': [0.491, 0.808],
    '4': [0.308, 0.508],
    '2': [0.194, 0.319],
    '1/0': [0.122, 0.201],
    '2/0': [0.0967, 0.159],
    '3/0': [0.0766, 0.126],
    '4/0': [0.0608, 0.100]

  };

  const sizes = [
    '14', '12', '10', '8', '6',
    '4', '2', '1/0', '2/0', '3/0', '4/0'
  ];


  // =============================================
  // OHM'S LAW DEFINITIONS
  // =============================================

  const ohm = {

    V: ['Voltage', 'V', 24],
    I: ['Current', 'A', 2],
    R: ['Resistance', 'Ω', 12],
    P: ['Power', 'W', 48]

  };

  const ohmEquations = {

    VR: ['I = V / R', 'P = V² / R'],
    VI: ['R = V / I', 'P = V × I'],
    VP: ['I = P / V', 'R = V² / P'],
    IR: ['V = I × R', 'P = I² × R'],
    IP: ['V = P / I', 'R = P / I²'],
    RP: ['I = √(P / R)', 'V = √(P × R)']

  };

  const ohmReference = [

    [
      'Voltage',
      'V = I × R',
      'V = P / I',
      'V = √(P × R)'
    ],

    [
      'Current',
      'I = V / R',
      'I = P / V',
      'I = √(P / R)'
    ],

    [
      'Resistance',
      'R = V / I',
      'R = V² / P',
      'R = P / I²'
    ],

    [
      'Power',
      'P = V × I',
      'P = I² × R',
      'P = V² / R'
    ]

  ];


  // =============================================
  // POWER FACTOR INPUT MODES
  // =============================================

  const pfFields = {

    kwkva: [
      'Real power (kW)',
      'Apparent power (kVA)',
      10, 12.5
    ],

    kwpf: [
      'Real power (kW)',
      'Power factor',
      10, 0.85
    ],

    kvapf: [
      'Apparent power (kVA)',
      'Power factor',
      12.5, 0.85
    ],

    kwkvar: [
      'Real power (kW)',
      'Reactive power (kVAR)',
      10, 7.5
    ]

  };


  // =============================================
  // CALCULATOR DEFINITIONS
  // =============================================

  const calculators = [


    // ===========================================
    // 1. OHM'S LAW AND POWER
    // ===========================================

    {
      id: 'calcOhm',
      out: 'ohmResult',
      title: "Ohm's Law",

      modes: [

        ['VR', 'Voltage & Resistance'],
        ['VI', 'Voltage & Current'],
        ['VP', 'Voltage & Power'],
        ['IR', 'Current & Resistance'],
        ['IP', 'Current & Power'],
        ['RP', 'Resistance & Power']

      ],

      fields: m => [...m].map((key, i) =>
        number(
          i ? 'b' : 'a',
          `${ohm[key][0]} (${ohm[key][1]})`,
          ohm[key][2]
        )
      ),

      formulas: v => ohmEquations[v.mode],

      definitions:
        'V = voltage (V); I = current (A); ' +
        'R = resistance (Ω); P = power (W).',

      note:
        'DC or purely resistive AC (RMS). ' +
        'Magnitudes only. Enter positive, nonzero values.',

      reference: ohmReference,

      calculate: v => {

        const x = v.a;
        const y = v.b;

        requireValues(
          x > 0 && y > 0,
          'Enter two positive, nonzero values.'
        );

        let V, I, R, P;

        switch (v.mode) {

          case 'VR':
            V = x;
            R = y;
            I = V / R;
            P = V * I;
            break;

          case 'VI':
            V = x;
            I = y;
            R = V / I;
            P = V * I;
            break;

          case 'VP':
            V = x;
            P = y;
            I = P / V;
            R = V / I;
            break;

          case 'IR':
            I = x;
            R = y;
            V = I * R;
            P = V * I;
            break;

          case 'IP':
            I = x;
            P = y;
            V = P / I;
            R = V / I;
            break;

          case 'RP':
            R = x;
            P = y;
            I = Math.sqrt(P / R);
            V = I * R;
            break;

          default:
            fail('Select a valid mode.');

        }

        requireValues(
          [V, I, R, P].every(
            n => Number.isFinite(n) && n > 0
          ),
          'Result exceeds the supported numerical range.'
        );

        return Object.entries({ V, I, R, P })
          .map(([key, value]) => ({

            ...reading(
              ohm[key][0],
              value,
              ohm[key][1]
            ),

            known: v.mode.includes(key)

          }));

      }

    },


    // ===========================================
    // 2. MOTOR CURRENT
    // ===========================================

    {
      id: 'calcMotor',
      out: 'motorResult',
      title: 'Motor Current (1-Phase / 3-Phase)',

      fields: () => [

        phase(),

        number(
          'hp',
          'Mechanical output (HP)',
          10,
          0.000001
        ),

        volts('volts', 'Supply voltage (V)', 480),

        eff(),
        powerFactor()

      ],

      formulas: v => [

        `I = (HP × 746) / (${factor(v)} × V × η × PF)`,

        'Pout = HP × 746 / 1000',

        'Pin = Pout / η'

      ],

      definitions:
        'I = line current (A); HP = mechanical horsepower; ' +
        'V = supply voltage (line-to-line for 3-phase); ' +
        'η = efficiency ÷ 100; PF = power factor; ' +
        'Pin/Pout = electrical/mechanical kW.',

      note:
        'Estimated balanced motor operating current. ' +
        'Not NEC table FLC or a substitute for nameplate data.',

      calculate: v => {

        const p = v.hp * 746;
        const eta = v.eff / 100;

        return [

          reading(
            'Estimated current',
            p / (k(v) * v.volts * eta * v.pf),
            'A'
          ),

          reading(
            'Mechanical output',
            p / 1000,
            'kW'
          ),

          reading(
            'Electrical input',
            p / eta / 1000,
            'kW'
          )

        ];

      }

    },


    // ===========================================
    // 3. 4-20 mA SCALING
    // ===========================================

    {
      id: 'calc420',
      out: 'maResult',
      title: '4–20 mA Scaling',

      modes: [

        ['forward', 'mA to engineering value'],

        ['reverse', 'Engineering value to mA'],

        ['percent', 'Percent of span to signal / value']

      ],

      fields: m => [

        m === 'forward'

          ? number('x', 'Signal (mA)', 12, 4, 20)

          : m === 'reverse'

            ? number('x', 'Engineering value', 50, null)

            : number('x', 'Percent of span (%)', 50, 0, 100),

        number('min', 'Engineering minimum', 0, null),

        number('max', 'Engineering maximum', 100, null),

        select(
          'units',
          'Engineering units',
          '%',
          ['%', 'PSI', '°F', '°C', 'GPM', 'in', 'ft']
            .map(u => [u, u])
        )

      ],

      formulas: v => v.mode === 'forward'

        ? [

          's = (I − 4) / 16',
          'E = L + s × (H − L)',
          '% = 100 × s'

        ]

        : v.mode === 'reverse'

          ? [

            's = (E − L) / (H − L)',
            'I = 4 + 16 × s',
            '% = 100 × s'

          ]

          : [

            's = % / 100',
            'I = 4 + 16 × s',
            'E = L + s × (H − L)'

          ],

      definitions:
        'I = signal (mA); E = engineering value; ' +
        'L/H = lower/upper range; s = fractional span.',

      note:
        'Linear scaling with an increasing engineering range. ' +
        'Values outside the configured span are rejected.',

      calculate: v => {

        requireValues(
          v.max > v.min,
          'Maximum must exceed minimum.'
        );

        const s = v.mode === 'forward'

          ? (v.x - 4) / 16

          : v.mode === 'reverse'

            ? (v.x - v.min) / (v.max - v.min)

            : v.x / 100;

        requireValues(
          s >= 0 && s <= 1,
          'Value is outside the configured span.'
        );

        return [

          reading(
            'Analog signal',
            4 + 16 * s,
            'mA'
          ),

          reading(
            'Engineering value',
            v.min + s * (v.max - v.min),
            v.units
          ),

          reading(
            'Span',
            100 * s,
            '%'
          )

        ];

      }

    },


    // ===========================================
    // 4. MOTOR AND VFD RPM
    // ===========================================

    {
      id: 'calcRpm',
      out: 'rpmResult',
      title: 'VFD / Motor Synchronous RPM',

      modes: [

        ['sync', 'Synchronous RPM'],

        ['loaded', 'Estimated loaded RPM'],

        ['freq', 'Frequency from synchronous RPM'],

        ['slip', 'Slip from measured RPM']

      ],

      fields: m => [

        m === 'freq'

          ? number('rpm', 'Synchronous speed (RPM)', 1800)

          : number('hz', 'Frequency (Hz)', 60),

        select(
          'poles',
          'Motor poles',
          '4',
          ['2', '4', '6', '8'].map(p => [p, p])
        ),

        ...(m === 'loaded'

          ? [
            number(
              'slip',
              'Assumed slip (%)',
              3, 0, 100
            )
          ]

          : m === 'slip'

            ? [
              number(
                'rpm',
                'Measured shaft speed (RPM)',
                1750
              )
            ]

            : [])

      ],

      formulas: v => ({

        sync: [
          'Ns = 120 × f / p'
        ],

        loaded: [
          'Ns = 120 × f / p',
          'N = Ns × (1 − s / 100)'
        ],

        freq: [
          'f = Ns × p / 120'
        ],

        slip: [
          'Ns = 120 × f / p',
          's = (Ns − N) / Ns × 100'
        ]

      })[v.mode],

      definitions:
        'Ns = synchronous RPM; N = shaft RPM; ' +
        'f = electrical frequency (Hz); ' +
        'p = number of poles; s = slip (%).',

      note:
        'Loaded speed is an estimate for an induction motor ' +
        'operating in motoring mode. Actual slip varies ' +
        'with load and drive control.',

      calculate: v => {

        const p = Number(v.poles);

        if (v.mode === 'freq') {

          return [

            reading(
              'Required frequency',
              v.rpm * p / 120,
              'Hz'
            )

          ];

        }

        const ns = 120 * v.hz / p;

        const rows = [

          reading('Synchronous speed', ns, 'RPM')

        ];

        if (v.mode === 'loaded') {

          rows.push(

            reading(
              'Estimated shaft speed',
              ns * (1 - v.slip / 100),
              'RPM'
            ),

            reading(
              'Assumed slip',
              v.slip,
              '%'
            )

          );

        }

        if (v.mode === 'slip') {

          requireValues(
            ns > 0 && v.rpm <= ns,
            'Slip mode requires positive frequency and ' +
            'shaft speed no higher than synchronous speed.'
          );

          rows.push(

            reading(
              'Measured shaft speed',
              v.rpm,
              'RPM'
            ),

            reading(
              'Slip',
              (ns - v.rpm) / ns * 100,
              '%'
            )

          );

        }

        return rows;

      }

    },


    // ===========================================
    // 5. VOLTAGE DROP
    // ===========================================

    {
      id: 'calcVoltageDrop',
      out: 'voltageDropResult',
      title: 'Voltage Drop',

      fields: () => [

        phase(),

        volts(
          'voltage',
          'Supply voltage (V)',
          480
        ),

        number('amps', 'Load current (A)', 30),

        number('feet', 'One-way distance (ft)', 100),

        select(
          'material',
          'Conductor material',
          'copper',
          [
            ['copper', 'Copper'],
            ['aluminum', 'Aluminum']
          ]
        ),

        select(
          'awg',
          'Wire size (AWG)',
          '10',
          sizes.map(s => [s, s])
        )

      ],

      formulas: v => [

        `ΔV = ${v.phase === '3' ? '√3' : '2'} × I × r × L / 1000`,

        '%VD = 100 × ΔV / V',

        'Vload ≈ V − ΔV'

      ],

      definitions:
        'ΔV = voltage drop (V); I = load current (A); ' +
        'r = resistance (Ω/1000 ft); ' +
        'L = one-way length (ft); V = supply voltage.',

      note:
        'Approximate resistance-only estimate using ' +
        '75°C stranded conductor resistance values. ' +
        'Assumes a balanced three-phase or two-wire ' +
        'single-phase circuit with unity power factor. ' +
        'Neglects reactance and temperature variation. ' +
        'Reference: NEC Chapter 9, Table 8. ' +
        'Listed sizes do not imply permitted use. ' +
        'Does not verify ampacity or code compliance.',

      calculate: v => {

        const r = resistance[v.awg][
          v.material === 'copper' ? 0 : 1
        ];

        const d =
          (v.phase === '3' ? SQ3 : 2) *
          v.amps * r * v.feet / 1000;

        const rows = [

          reading('Voltage drop', d, 'V'),

          reading(
            'Voltage drop',
            100 * d / v.voltage,
            '%'
          ),

          reading(
            'Conductor resistance',
            r,
            'Ω/1000 ft'
          )

        ];

        if (d < v.voltage) {

          rows.push(

            reading(
              'Estimated load voltage',
              v.voltage - d,
              'V'
            )

          );

        } else {

          rows.note =
            'Calculated drop equals or exceeds supply voltage. ' +
            'Estimate is outside its useful range.';

        }

        return rows;

      }

    },


    // ===========================================
    // 6. TRANSFORMER FULL-LOAD CURRENT
    // ===========================================

    {
      id: 'calcTransformer',
      out: 'transformerResult',
      title: 'Transformer Full-Load Current',

      fields: () => [

        phase(),

        number(
          'kva',
          'Transformer rating (kVA)',
          45,
          0.000001
        ),

        volts('primary', 'Primary voltage (V)', 480),

        volts('secondary', 'Secondary voltage (V)', 208)

      ],

      formulas: v => [

        `Ip = (kVA × 1000) / (${factor(v)} × Vp)`,

        `Is = (kVA × 1000) / (${factor(v)} × Vs)`,

        'Voltage ratio = Vp / Vs'

      ],

      definitions:
        'Ip/Is = primary/secondary rated current (A); ' +
        'Vp/Vs = rated primary/secondary voltage; ' +
        'kVA = apparent power rating.',

      note:
        'Use line-to-line rated voltages and total three-phase ' +
        'kVA for a three-phase transformer. Voltage ratio is ' +
        'the terminal voltage ratio, not necessarily the ' +
        'winding turns ratio. Not breaker sizing.',

      calculate: v => [

        reading(
          'Primary rated current',
          v.kva * 1000 / (k(v) * v.primary),
          'A'
        ),

        reading(
          'Secondary rated current',
          v.kva * 1000 / (k(v) * v.secondary),
          'A'
        ),

        reading(
          'Primary / secondary voltage ratio',
          v.primary / v.secondary,
          ':1'
        )

      ]

    },


    // ===========================================
    // 7. MOTOR OVERLOAD REFERENCE
    // Reference: 2023 NEC 430.32(A)(1)
    // ===========================================

    {
      id: 'calcOverload',
      out: 'overloadResult',
      title: 'Motor Overload Reference',

      fields: () => [

        number(
          'fla',
          'Motor nameplate FLA (A)',
          15,
          0.000001
        ),

        select(
          'factor',
          'Motor nameplate classification',
          '1.15',
          [

            [
              '1.15',
              '115% — All other motors'
            ],

            [
              '1.25',
              '125% — SF ≥ 1.15 or temperature rise ≤ 40°C'
            ]

          ]
        )

      ],

      formulas: v => [

        `Iref = FLA × ${v.factor}`,

        'Additional current = Iref − FLA'

      ],

      definitions:
        'FLA = motor nameplate full-load amperes; ' +
        'SF = marked service factor; ' +
        'Iref = normal maximum overload reference current (A).',

      note:
        'Reference: 2023 NEC 430.32(A)(1). ' +
        'Applies to continuous-duty motors above 1 HP ' +
        'using a separate overload device. ' +
        'Use 125% only when marked service factor is ' +
        'at least 1.15 or marked temperature rise is ' +
        '40°C or less. Otherwise use 115%. ' +
        'Calculated current is not necessarily the ' +
        'overload relay dial setting. Follow manufacturer ' +
        'instructions and locally adopted electrical code. ' +
        'Special provisions under 430.32(C) are not covered. ' +
        'Not for branch-circuit fuse or breaker sizing.',

      calculate: v => [

        reading(
          'Maximum reference current',
          v.fla * Number(v.factor),
          'A'
        ),

        reading(
          'Nameplate FLA',
          v.fla,
          'A'
        ),

        reading(
          'Additional current',
          v.fla * (Number(v.factor) - 1),
          'A'
        )

      ]

    },


    // ===========================================
    // 8. POWER FACTOR
    // ===========================================

    {
      id: 'calcPowerFactor',
      out: 'pfResult',
      title: 'Power Factor',
      modeId: 'pfMode',

      modes: [

        ['kwkva', 'kW + kVA'],
        ['kwpf', 'kW + PF'],
        ['kvapf', 'kVA + PF'],
        ['kwkvar', 'kW + kVAR']

      ],

      fields: m => {

        const [al, bl, a, b] = pfFields[m];

        return [

          {
            ...number('a', al, a),
            labelId: 'pfALabel'
          },

          {
            ...number(
              'b',
              bl,
              b,
              0,
              m.endsWith('pf') ? 1 : null
            ),

            labelId: 'pfBLabel'

          }

        ];

      },

      formulas: v => ({

        kwkva: [
          'PF = P / S',
          'Q = √(S² − P²)'
        ],

        kwpf: [
          'S = P / PF',
          'Q = √(S² − P²)'
        ],

        kvapf: [
          'P = S × PF',
          'Q = √(S² − P²)'
        ],

        kwkvar: [
          'S = √(P² + Q²)',
          'PF = P / S'
        ]

      })[v.mode],

      definitions:
        'P = real power (kW); Q = reactive power ' +
        'magnitude (kVAR); S = apparent power (kVA); ' +
        'PF = power factor; φ = phase-angle magnitude.',

      note:
        'Simplified sinusoidal AC power triangle. ' +
        'Does not determine leading/lagging PF or ' +
        'account for distortion power.',

      triangle: true,

      calculate: v => {

        let P, S, Q;

        const a = v.a;
        const b = v.b;

        if (v.mode === 'kwkva') {

          requireValues(
            b > 0 && a <= b,
            'kVA must be positive and at least kW.'
          );

          P = a;
          S = b;

        }

        if (v.mode === 'kwpf') {

          requireValues(
            a > 0 && b > 0 && b <= 1,
            'Enter positive kW and PF greater than zero, ' +
            'at most one.'
          );

          P = a;
          S = a / b;

        }

        if (v.mode === 'kvapf') {

          requireValues(
            a > 0 && b >= 0 && b <= 1,
            'Enter positive kVA and PF from zero to one.'
          );

          S = a;
          P = a * b;

        }

        if (v.mode === 'kwkvar') {

          requireValues(
            a > 0 || b > 0,
            'kW and kVAR cannot both be zero.'
          );

          P = a;
          Q = b;
          S = Math.hypot(P, Q);

        }

        const pf = P / S;

        if (Q === undefined) {

          Q = S * Math.sqrt(
            Math.max(0, (1 - pf) * (1 + pf))
          );

        }

        return [

          reading('Power factor', pf),

          reading('Real power', P, 'kW'),

          reading('Apparent power', S, 'kVA'),

          reading('Reactive power', Q, 'kVAR'),

          reading(
            'Phase angle',
            Math.acos(Math.min(1, pf)) * 180 / Math.PI,
            '°'
          )

        ];

      }

    },


    // ===========================================
    // 9. MOTOR HORSEPOWER
    // ===========================================

    {
      id: 'calcMotorHP',
      out: 'motorHPResult',
      title: 'Motor Horsepower',

      fields: () => [

        phase(),

        volts('volts', 'Supply voltage (V)', 480),

        number('amps', 'Motor current (A)', 10),

        eff(),

        powerFactor()

      ],

      formulas: v => [

        `Pin = ${factor(v)} × V × I × PF / 1000`,

        'Pout = Pin × η',

        'HP = Pout × 1000 / 746'

      ],

      definitions:
        'V = supply voltage (line-to-line for 3-phase); ' +
        'I = line current (A); η = efficiency ÷ 100; ' +
        'PF = power factor; Pin/Pout = electrical/mechanical kW.',

      note:
        'Estimated balanced motor mechanical output, ' +
        'not a motor nameplate rating.',

      calculate: v => {

        const pin =
          k(v) * v.volts * v.amps * v.pf / 1000;

        const pout = pin * v.eff / 100;

        return [

          reading(
            'Mechanical horsepower',
            pout * 1000 / 746,
            'HP'
          ),

          reading(
            'Mechanical output',
            pout,
            'kW'
          ),

          reading(
            'Electrical input',
            pin,
            'kW'
          )

        ];

      }

    },


    // ===========================================
    // 10. THREE-PHASE HEATER
    // ===========================================

    {
      id: 'calcHeater',
      out: 'heaterResult',
      title: 'Three-Phase Heater',

      fields: () => [

        select(
          'connection',
          'Element connection',
          'delta',
          [

            ['delta', 'Delta'],

            ['wye', 'Wye']

          ]
        ),

        volts('volts', 'Line voltage (V)', 480),

        number(
          'ohms',
          'Resistance per element (Ω)',
          24,
          0.000001
        )

      ],

      formulas: v => [

        v.connection === 'delta'

          ? 'Ve = VL'

          : 'Ve = VL / √3',

        'Ie = Ve / R',

        v.connection === 'delta'

          ? 'IL = √3 × Ie'

          : 'IL = Ie',

        'P = 3 × Ve × Ie / 1000'

      ],

      definitions:
        'VL = line-to-line voltage (V); ' +
        'Ve = element voltage (V); R = element resistance (Ω); ' +
        'Ie = element current (A); IL = line current (A); ' +
        'P = total power (kW).',

      note:
        'Assumes three identical resistive elements, ' +
        'one per phase branch, in a balanced circuit. ' +
        'Confirm actual element ratings.',

      calculate: v => {

        const delta = v.connection === 'delta';

        const ve = delta

          ? v.volts

          : v.volts / SQ3;

        const ie = ve / v.ohms;

        return [

          reading(
            'Line current',
            delta ? SQ3 * ie : ie,
            'A'
          ),

          reading(
            'Element voltage',
            ve,
            'V'
          ),

          reading(
            'Element current',
            ie,
            'A'
          ),

          reading(
            'Total heating power',
            3 * ve * ie / 1000,
            'kW'
          )

        ];

      }

    }

  ];


  // =============================================
  // SHARED INPUT GENERATOR
  // =============================================

  function fieldHTML(f) {

    const control = f.options

      ? `<select name="${esc(f.name)}">

          ${f.options.map(([value, label]) => `

            <option value="${esc(value)}"
              ${String(value) === String(f.value)
          ? 'selected'
          : ''}>

              ${esc(label)}

            </option>

          `).join('')}

        </select>`

      : `<input
          name="${esc(f.name)}"
          type="number"
          step="any"
          value="${esc(f.value)}"

          ${f.min != null
        ? `min="${f.min}"`
        : ''}

          ${f.max != null
        ? `max="${f.max}"`
        : ''}

          required>`;

    return `

      <label${f.labelId ? ` id="${f.labelId}"` : ''}>

        ${esc(f.label)}

        ${control}

      </label>

    `;

  }


  // =============================================
  // SHARED CALCULATOR HTML GENERATOR
  // =============================================

  function formHTML(c) {

    return `

      <form id="${c.id}" class="subpanel mttEcForm">

        <h3>${esc(c.title)}</h3>

        ${c.modes ? `

          <label>

            Calculation mode

            <select name="mode"
              ${c.modeId ? `id="${c.modeId}"` : ''}>

              ${c.modes.map(([m, l]) => `

                <option value="${m}">
                  ${esc(l)}
                </option>

              `).join('')}

            </select>

          </label>

        ` : ''}


        <div class="mttEcFields">

          ${c.fields(c.modes?.[0][0])
        .map(fieldHTML)
        .join('')}

        </div>


        <div class="mttEcActions">

          <button type="submit">
            CALCULATE
          </button>

          <button type="button" data-ec-reset>
            RESET
          </button>

        </div>


        <div class="mttEcCaption">
          CALCULATION RESULTS
        </div>


        <output
          id="${c.out}"
          class="mttEcResults"
          aria-live="polite">
        </output>


        <p class="mttEcStatus" role="status"></p>


        ${c.triangle

        ? '<div class="mttEcTriangle" hidden></div>'

        : ''}


        <div class="mttEcFormula">

          <div class="mttEcCaption">
            REFERENCE FORMULAS
          </div>

          <div class="mttEcEquations"></div>

          <p>${esc(c.definitions)}</p>

        </div>


        ${c.reference ? `

          <details class="mttEcReference">

            <summary>

              Complete Ohm's Law formula reference

            </summary>

            <div class="mttEcReferenceGrid">

              ${c.reference.map(([title, ...eq]) => `

                <div>

                  <b>${esc(title)}</b>

                  ${eq.map(e => `

                    <span>${esc(e)}</span>

                  `).join('')}

                </div>

              `).join('')}

            </div>

          </details>

        ` : ''}


        <p class="footNote">

          ${esc(c.note)}

        </p>

      </form>

    `;

  }


  // =============================================
  // DYNAMIC POWER TRIANGLE
  // =============================================

  function triangleHTML(rows) {

    const [, p, s, q, angle] =
      rows.map(r => r.value);

    const x = 35 + 155 * (p / s);

    const y = 185 - 155 * (q / s);

    return `

      <svg viewBox="0 0 260 225"
           role="img"
           aria-label="Power triangle:
           ${esc(fmt(p))} kW,
           ${esc(fmt(q))} kVAR,
           ${esc(fmt(s))} kVA">

        <path

          d="M35 185 H${x} V${y} Z"

          fill="#61a6ee"
          fill-opacity=".10"
          stroke="#61a6ee"

        />

        <path

          d="M35 185 H${x}"

          stroke="#86efac"
          stroke-width="3"

        />

        <path

          d="M${x} 185 V${y}"

          stroke="#fbbf24"
          stroke-width="3"

        />

        <path

          d="M35 185 L${x} ${y}"

          stroke="#8cc0f5"
          stroke-width="3"

        />

        <g fill="#e2e8f0"
           font-size="11"
           font-family="Segoe UI, Arial, sans-serif">

          <text x="35" y="207">

            P: ${esc(fmt(p))} kW

          </text>

          <text x="35" y="13">

            S: ${esc(fmt(s))} kVA

          </text>

          <text x="35" y="26">

            Q: ${esc(fmt(q))} kVAR · φ:
            ${esc(fmt(angle))}°

          </text>

        </g>

      </svg>

    `;

  }


  // =============================================
  // SHARED CALCULATOR EVENT ENGINE
  // =============================================

  function bind(c) {

    const form = document.getElementById(c.id);

    if (
      !form ||
      form.dataset.ecInitialized === 'true'
    ) return;

    form.dataset.ecInitialized = 'true';


    const fields =
      form.querySelector('.mttEcFields');

    const output =
      form.querySelector('.mttEcResults');

    const status =
      form.querySelector('.mttEcStatus');

    const triangle =
      form.querySelector('.mttEcTriangle');


    const mode = () =>
      form.elements.namedItem('mode')?.value;


    // Read current input values

    function values() {

      const v = Object.fromEntries(
        new FormData(form)
      );

      c.fields(mode()).forEach(f => {

        if (!f.options) {

          v[f.name] = v[f.name] === ''

            ? NaN

            : Number(v[f.name]);

        }

      });

      return v;

    }


    // Update displayed formulas

    function formulas() {

      form.querySelector('.mttEcEquations')
        .innerHTML = c.formulas(values())
          .map(e => `<span>${esc(e)}</span>`)
          .join('');

    }


    // Clear outdated or invalid results

    function clear(message) {

      output.textContent = '—';

      status.textContent = message;

      if (triangle) {

        triangle.hidden = true;

        triangle.textContent = '';

      }

    }


    // Execute calculator

    function calculate() {

      if (!form.checkValidity()) {

        clear('Check input values.');

        return;

      }

      const v = values();

      try {

        const rows = c.calculate(v);

        if (!rows.every(
          r => Number.isFinite(r.value)
        )) {

          fail(
            'Result exceeds the supported numerical range.'
          );

        }


        output.innerHTML = rows.map(r => `

          <span class="mttEcReading
            ${r.known ? 'mttEcKnown' : ''}">

            <small>${esc(r.label)}</small>

            <strong>

              ${esc(fmt(r.value))}

              ${r.unit ? ' ' + esc(r.unit) : ''}

            </strong>

            ${c.id === 'calcOhm' ? `

              <small>

                ${r.known
              ? 'Known value'
              : 'Calculated value'}

              </small>

            ` : ''}

          </span>

        `).join('');


        status.textContent =
          rows.note || 'Calculation complete.';


        if (triangle) {

          triangle.innerHTML =
            triangleHTML(rows);

          triangle.hidden = false;

        }

      } catch (error) {

        clear(error.message);

      }

    }


    // Rebuild dynamic input fields

    function rebuild() {

      fields.innerHTML =
        c.fields(mode())
          .map(fieldHTML)
          .join('');

      formulas();

      calculate();

    }


    // Calculate button

    form.addEventListener('submit', e => {

      e.preventDefault();

      if (form.reportValidity()) {

        calculate();

      }

    });


    // Clear stale readings on input changes

    form.addEventListener('input', e => {

      if (e.target.matches('input')) {

        clear(
          'Press CALCULATE to update results.'
        );

      }

    });


    // Dropdown changes

    form.addEventListener('change', e => {

      if (e.target.name === 'mode') {

        rebuild();

      } else if (e.target.matches('select')) {

        formulas();

        calculate();

      }

    });


    // Reset calculator

    form.querySelector('[data-ec-reset]')
      .addEventListener('click', () => {

        if (c.modes) {

          form.elements.namedItem('mode').value =
            c.modes[0][0];

        }

        rebuild();

      });


    // Initialize default calculation

    rebuild();

  }

  ;


  // =============================================
  // PUBLIC CALCULATOR INTERFACE
  // =============================================

  return {

    html: () => `

      <div id="electricalCalculators" class="mttEcWorkspace">

         <div class="subpanel">

          <h3>Electrical Calculators</h3>

          <p class="footNote">

            Training and estimating tools.

            Verify equipment ratings and applicable
            electrical code requirements.

          </p>

        </div>


        <div class="calcGrid">

          ${calculators.map(formHTML).join('')}

        </div>

      </div>

    `,

    init: () => calculators.forEach(bind),

    calculators

  };

})();


// =============================================
// EXISTING APPLICATION INITIALIZATION FUNCTIONS
// =============================================

function electricalHTML() {

  return MTT_EC.html();

}


function electricalInit() {

  MTT_EC.init();

}
