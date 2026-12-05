
// =========================================
// MTT V2 - 4-20 mA Troubleshooting Simulator
// =========================================

const ETS_MA_POINTS = [
    'TP0 - Supply 0V',
    'TP1 - Supply +24V',
    'TP2 - Transmitter +',
    'TP3 - Transmitter -',
    'TP4 - PLC AI+',
    'TP5 - PLC AI-'
];

const ETS_MA_FAULTS = [

    [
        'supply',
        'Failed power supply',
        'Measure directly across the DC supply.',
        'The supply produces no voltage, preventing loop current.'
    ],

    [
        'signal',
        'Open signal conductor',
        'Compare TP3 and TP4 relative to supply 0V.',
        'The conductor between the transmitter and analog input is interrupted.'
    ],

    [
        'return',
        'Open return conductor',
        'Investigate the analog input return path at TP5.',
        'The interrupted return conductor prevents current from completing the loop.'
    ],

    [
        'low',
        'Transmitter stuck at 4 mA',
        'Increase process pressure and measure loop current.',
        'The transmitter remains at its minimum output regardless of process pressure.'
    ],

    [
        'high',
        'Transmitter stuck at 20 mA',
        'Reduce process pressure and measure loop current.',
        'The transmitter remains at its maximum output regardless of process pressure.'
    ],

    [
        'lowSupply',
        'Low power supply voltage',
        'Check supply voltage and transmitter terminal voltage at high pressure.',
        'The supply produces only 14 V. Available voltage limits the achievable loop current.'
    ],

    [
        'resistance',
        'Excessive cable resistance',
        'Increase pressure and measure the voltage drop between TP3 and TP4.',
        'An additional 750 ohms of series resistance reduces the available transmitter voltage and limits loop current.'
    ],

    [
        'scaling',
        'Incorrect PLC scaling',
        'Compare measured current with actual process pressure and the PLC display.',
        'The electrical signal is correct, but the PLC is configured for 0-200 PSI instead of 0-100 PSI.'
    ]

];


// =========================================
// Current Loop Simulation Engine
// =========================================

function etsMaModel(fault, pressure) {

    const supply =
        fault === 'supply' ? 0 :
        fault === 'lowSupply' ? 14 :
        24;

    const wireR =
        fault === 'resistance' ? 750 : 0;

    const request =
        fault === 'low' ? 4 :
        fault === 'high' ? 20 :
        4 + 0.16 * pressure;

    const open =
        fault === 'signal' ||
        fault === 'return';

    // Minimum transmitter voltage: 12 V
    // Analog input burden: 250 ohms

    const ma = open
        ? 0
        : Math.min(
            request,
            Math.max(
                0,
                (supply - 12) * 1000 /
                (250 + wireR)
            )
        );

    const aiV = ma * 0.25;

    const v = [

        0,

        supply,

        supply,

        aiV + ma * wireR / 1000,

        aiV,

        0

    ];

    // Floating electrical nodes

    if (fault === 'signal') {
        v[3] = null;
    }

    if (fault === 'return') {
        v[3] = v[4] = v[5] = null;
    }

    // Generic simulated raw count:
    // 0-20 mA corresponds to 0-20000 counts

    const raw = Math.round(ma * 1000);

    // PLC engineering-unit scaling

    const pv =
        ma < 4 || ma > 20
            ? null
            : (ma - 4) / 16 *
                (fault === 'scaling' ? 200 : 100);

    return {
        ma,
        v,
        raw,
        pv
    };
}


// Calculate voltage between test points

function etsMaVoltage(model, red, black) {

    if (red === black) return 0;

    const a = model.v[red];
    const b = model.v[black];

    // In this model, floating nodes belong
    // to one unenergized relative-potential group.

    if (a === null && b === null) {
        return 0;
    }

    if (a === null || b === null) {
        return null;
    }

    return a - b;
}


// =========================================
// Current Loop Schematic
// =========================================

function etsMaSchematic() {

    return `

        <svg viewBox="0 0 680 300"
            xmlns="http://www.w3.org/2000/svg"
            role="img"
            aria-label="Two-wire pressure transmitter current loop">

            <!-- Power supply -->

            <rect x="20" y="65"
                width="130" height="180"
                rx="7"
                fill="#172435"
                stroke="#94a3b8"/>

            <g text-anchor="middle"
                font-size="13"
                fill="#38bdf8">

                <text x="85" y="145">
                    DC SUPPLY
                </text>

                <text x="85" y="165">
                    24 VDC
                </text>

            </g>

            <text x="138" y="100"
                fill="#f87171"
                text-anchor="end">+</text>

            <text x="138" y="215"
                fill="#93c5fd"
                text-anchor="end">0V</text>

            <!-- Transmitter -->

            <rect x="235" y="65"
                width="160" height="100"
                rx="7"
                fill="#172435"
                stroke="#94a3b8"/>

            <text x="315" y="91"
                text-anchor="middle"
                fill="#38bdf8"
                font-size="14">
                TRANSMITTER
            </text>

            <text x="315" y="140"
                text-anchor="middle"
                fill="#cbd5e1"
                font-size="12">
                0-100 PSI
            </text>

            <text x="245" y="104"
                fill="#cbd5e1"
                font-size="11">TX+</text>

            <text x="385" y="104"
                text-anchor="end"
                fill="#cbd5e1"
                font-size="11">TX-</text>

            <!-- Analog input -->

            <rect x="510" y="65"
                width="150" height="180"
                rx="7"
                fill="#172435"
                stroke="#94a3b8"/>

            <text x="585" y="90"
                text-anchor="middle"
                fill="#38bdf8"
                font-size="14">
                PLC ANALOG IN
            </text>

            <text x="520" y="103"
                fill="#cbd5e1"
                font-size="11">AI+</text>

            <text x="520" y="213"
                fill="#cbd5e1"
                font-size="11">AI-</text>

            <!-- Input burden resistor -->

            <path d="M510 110 H570 V135
                     l-9 6 l18 10 l-18 10
                     l18 10 l-9 6 V220 H510"
                fill="none"
                stroke="#fbbf24"
                stroke-width="2.5"/>

            <text x="610" y="157"
                text-anchor="middle"
                fill="#fbbf24"
                font-size="13">
                250 Ω
            </text>

            <!-- Positive supply -->

            <path d="M150 110 H235"
                stroke="#ef4444"
                stroke-width="3"
                fill="none"/>

            <!-- Transmitter signal -->

            <path d="M395 110 H510"
                stroke="#4ade80"
                stroke-width="3"
                fill="none"/>

            <text x="452" y="80"
                text-anchor="middle"
                fill="#4ade80"
                font-size="12">
                4-20 mA
            </text>

            <text x="452" y="155"
                text-anchor="middle"
                fill="#94a3b8"
                font-size="11">
                Signal cable
            </text>

            <!-- Return conductor -->

            <path d="M510 220 H150"
                stroke="#60a5fa"
                stroke-width="3"
                fill="none"/>

            <!-- Multimeter test points -->

            ${[
                [175, 220, 'TP0'],
                [165, 110, 'TP1'],
                [220, 110, 'TP2'],
                [410, 110, 'TP3'],
                [495, 110, 'TP4'],
                [495, 220, 'TP5']
            ].map(([x, y, label]) => `

                <circle cx="${x}" cy="${y}"
                    r="6"
                    fill="#fbbf24"
                    stroke="#111827"
                    stroke-width="2"/>

                <text x="${x}" y="${y + 22}"
                    text-anchor="middle"
                    fill="#fbbf24"
                    font-size="11"
                    font-weight="bold">
                    ${label}
                </text>

            `).join('')}

            <text x="340" y="280"
                text-anchor="middle"
                fill="#94a3b8"
                font-size="12">
                Reference circuit - hidden faults are not displayed
            </text>

        </svg>
    `;
}


// =========================================
// Process Pressure Gauge
// =========================================

function etsMaGauge() {

    return `

        <svg viewBox="0 0 300 185"
            style="width:100%;max-width:300px;
                   display:block;margin:auto">

            <circle cx="150" cy="90"
                r="78"
                fill="#111827"
                stroke="#64748b"
                stroke-width="5"/>

            <path d="M100 140 A70 70 0 1 1 200 140"
                fill="none"
                stroke="#475569"
                stroke-width="3"/>

            ${[0, 25, 50, 75, 100].map(value => {

                const a =
                    (135 + value * 2.7) *
                    Math.PI / 180;

                const x1 =
                    150 + Math.cos(a) * 58;

                const y1 =
                    90 + Math.sin(a) * 58;

                const x2 =
                    150 + Math.cos(a) * 68;

                const y2 =
                    90 + Math.sin(a) * 68;

                const tx =
                    150 + Math.cos(a) * 45;

                const ty =
                    90 + Math.sin(a) * 45 + 4;

                return `

                    <path d="M${x1} ${y1}
                             L${x2} ${y2}"
                        stroke="#cbd5e1"
                        stroke-width="2"/>

                    <text x="${tx}" y="${ty}"
                        fill="#cbd5e1"
                        text-anchor="middle"
                        font-size="11">
                        ${value}
                    </text>

                `;

            }).join('')}

            <line id="etsMaNeedle"
                x1="150" y1="90"
                x2="150" y2="35"
                stroke="#ef4444"
                stroke-width="3.5"
                stroke-linecap="round"/>

            <circle cx="150" cy="90"
                r="6"
                fill="#94a3b8"/>

            <text id="etsMaGaugeValue"
                x="150" y="127"
                text-anchor="middle"
                fill="#38bdf8"
                font-size="18"
                font-weight="bold">
                50 PSI
            </text>

            <text x="150" y="148"
                text-anchor="middle"
                fill="#94a3b8"
                font-size="10">
                ACTUAL PRESSURE
            </text>

        </svg>
    `;
}


// =========================================
// Analog Simulator HTML
// =========================================

function electricalAnalogSimulatorHTML() {

    const options = ETS_MA_POINTS.map(
        (name, i) =>
            `<option value="${i}">${name}</option>`
    ).join('');

    return `

        <div id="electricalAnalogSimulator"
            style="display:grid;gap:14px;min-width:0">

            <div class="subpanel">

                <h3>
                    4-20 mA Troubleshooting Simulator
                </h3>

                <p class="footNote">
                    Trace the current loop and identify
                    instrumentation or PLC scaling faults.
                </p>

            </div>

            <div class="etSafety">

                <strong>VIRTUAL TRAINING ONLY</strong>

                <p>
                    All readings are simulated.
                    Never connect a current-mode meter
                    directly across a voltage supply.
                    Follow approved electrical safe-work
                    and isolation procedures.
                </p>

            </div>

            <!-- Scenario controls -->

            <div class="etsPanel">

                <div class="etsGrid">

                    <div>

                        <label for="etsMaMode">
                            Difficulty
                        </label>

                        <select id="etsMaMode">

                            <option value="guided">
                                Guided
                            </option>

                            <option value="challenge">
                                Challenge
                            </option>

                        </select>

                    </div>

                    <div>

                        <label>Training Score</label>

                        <div id="etsMaScore"
                            class="etsScore">
                            100
                        </div>

                    </div>

                </div>

                <button type="button" id="etsMaNew">
                    New Fault Scenario
                </button>

                <div class="etsNotice">

                    <strong>Service Call:</strong>

                    <p>
                        The pressure measurement system
                        is not operating correctly
                        somewhere within its range.
                        Identify the hidden fault.
                    </p>

                </div>

            </div>

            <!-- Process pressure -->

            <div class="etsPanel">

                <h4>Actual Process Pressure</h4>

                ${etsMaGauge()}

                <label for="etsMaPressure">
                    Adjust Process Pressure
                </label>

                <input type="range"
                    id="etsMaPressure"
                    min="0"
                    max="100"
                    step="1"
                    value="50"
                    style="width:100%;accent-color:#38bdf8">

                <div style="display:flex;
                            justify-content:space-between;
                            color:#94a3b8;font-size:12px">

                    <span>0 PSI</span>
                    <span>50 PSI</span>
                    <span>100 PSI</span>

                </div>

                <div class="etsGrid">

                    <button type="button" data-ma-pressure="0">
                        0 PSI
                    </button>

                    <button type="button" data-ma-pressure="25">
                        25 PSI
                    </button>

                    <button type="button" data-ma-pressure="50">
                        50 PSI
                    </button>

                    <button type="button" data-ma-pressure="100">
                        100 PSI
                    </button>

                </div>

            </div>

            <!-- PLC monitoring -->

            <div class="etsPanel">

                <h4>PLC / HMI Monitoring</h4>

                <div class="etsGrid">

                    <div>

                        <label>PLC Raw Value</label>

                        <div id="etsMaRaw"
                            class="etsMachine">
                            12000
                        </div>

                    </div>

                    <div>

                        <label>HMI Pressure</label>

                        <div id="etsMaPV"
                            class="etsMachine">
                            50 PSI
                        </div>

                    </div>

                </div>

                <p id="etsMaInputStatus"
                    class="etsSmall">
                </p>

                <p class="etsSmall">
                    Generic simulated raw counts:
                    0-20 mA = 0-20000.
                    Actual PLC raw values are module-specific.
                </p>

            </div>

            <!-- Electrical schematic -->

            <div class="etsPanel">

                <h4>Two-Wire Transmitter Circuit</h4>

                <div class="etsGraphic">
                    ${etsMaSchematic()}
                </div>

                <p class="etsSmall">
                    Nominal supply: 24 VDC |
                    Input burden: 250 ohms |
                    Transmitter minimum: 12 V
                </p>

            </div>

            <!-- Virtual multimeter -->

            <div class="etsPanel">

                <h4>Digital Process Multimeter</h4>

                <div class="etsMeter">

                    <div class="etsMeterBrand">
                        MTT PROCESS MULTIMETER
                    </div>

                    <div id="etsMaDisplay"
                        class="etsMeterDisplay"
                        aria-live="polite">
                        ----
                    </div>

                    <div id="etsMaMeterMode"
                        class="etsMeterMode">
                        DC VOLTAGE
                    </div>

                    <div class="etsMeterPorts">

                        <div class="etsPort">
                            <span class="etsBlackPort"></span>
                            COM
                        </div>

                        <div class="etsPort">
                            <span class="etsRedPort"></span>
                            <span id="etsMaPortLabel">V</span>
                        </div>

                    </div>

                </div>

                <label for="etsMaFunction">
                    Measurement Mode
                </label>

                <select id="etsMaFunction">

                    <option value="voltage">
                        DC Voltage
                    </option>

                    <option value="current">
                        Simulated Loop Current
                    </option>

                </select>

                <div id="etsMaProbes"
                    class="etsGrid">

                    <div>

                        <label class="etsRedText">
                            Red Probe (+)
                        </label>

                        <select id="etsMaRed">
                            ${options}
                        </select>

                    </div>

                    <div>

                        <label>Black Probe (COM)</label>

                        <select id="etsMaBlack">
                            ${options}
                        </select>

                    </div>

                </div>

                <button type="button"
                    id="etsMaMeasure">
                    Take Measurement
                </button>

                <div id="etsMaMeterNote"
                    class="etsSmall">
                </div>

            </div>

            <!-- Measurement history -->

            <details class="etsPanel" open>

                <summary>Measurement History</summary>

                <div id="etsMaHistory"
                    class="etsHistory">
                </div>

            </details>

            <!-- Diagnosis -->

            <div class="etsPanel">

                <h4>Identify the Fault</h4>

                <button type="button"
                    id="etsMaHint">
                    Request Diagnostic Hint
                </button>

                <div id="etsMaHintText"
                    class="etsSmall">
                </div>

                <label for="etsMaDiagnosis">
                    Suspected Fault
                </label>

                <select id="etsMaDiagnosis">

                    <option value="">
                        Select a fault...
                    </option>

                    ${ETS_MA_FAULTS.map(f => `

                        <option value="${f[0]}">
                            ${f[1]}
                        </option>

                    `).join('')}

                </select>

                <button type="button"
                    id="etsMaSubmit">
                    Submit Diagnosis
                </button>

                <div id="etsMaResult"
                    aria-live="polite">
                </div>

            </div>

        </div>
    `;
}


// =========================================
// Simulator Initialization
// =========================================

function electricalAnalogSimulatorInit() {

    const root = document.getElementById(
        'electricalAnalogSimulator'
    );

    if (!root || root.dataset.initialized) return;

    root.dataset.initialized = 'true';

    const q = id =>
        root.querySelector('#' + id);

    let state;


    function clearMeter() {

        q('etsMaDisplay').textContent = '----';

        q('etsMaMeterNote').textContent =
            q('etsMaFunction').value === 'current'

                ? 'Virtual series-current measurement. No physical probe connection is simulated.'

                : 'Select two voltage test points.';
    }


    function updateMeterMode() {

        const current =
            q('etsMaFunction').value === 'current';

        q('etsMaMeterMode').textContent =
            current ? 'DC MILLIAMPS' : 'DC VOLTAGE';

        q('etsMaPortLabel').textContent =
            current ? 'mA' : 'V';

        q('etsMaProbes').style.display =
            current ? 'none' : 'grid';

        clearMeter();
    }


    function render() {

        const model = etsMaModel(
            state.fault,
            state.pressure
        );

        // Pressure gauge needle

        const angle =
            (135 + state.pressure * 2.7) *
            Math.PI / 180;

        q('etsMaNeedle').setAttribute(
            'x2',
            150 + Math.cos(angle) * 55
        );

        q('etsMaNeedle').setAttribute(
            'y2',
            90 + Math.sin(angle) * 55
        );

        q('etsMaGaugeValue').textContent =
            state.pressure + ' PSI';

        q('etsMaPressure').value =
            state.pressure;

        // PLC / HMI readings

        q('etsMaRaw').textContent =
            model.raw;

        q('etsMaPV').textContent =
            model.pv === null
                ? 'INVALID'
                : model.pv.toFixed(1) + ' PSI';

        q('etsMaPV').classList.toggle(
            'etsRunning',
            model.pv !== null
        );

        q('etsMaInputStatus').textContent =
            model.ma < 4

                ? 'Analog input status: Below configured signal range.'

                : 'Analog input status: Within configured signal range.';

        // Score and diagnosis controls

        q('etsMaScore').textContent =
            state.score;

        q('etsMaHint').disabled =
            state.hintUsed ||
            state.solved ||
            state.mode === 'challenge';

        q('etsMaSubmit').disabled =
            state.solved;

        q('etsMaDiagnosis').disabled =
            state.solved;

        // Measurement history

        q('etsMaHistory').innerHTML =
            state.history.length

                ? state.history.map(h => `

                    <div class="etsHistoryRow">

                        <div>
                            ${h.test}

                            <small>
                                Actual pressure:
                                ${h.pressure} PSI
                            </small>
                        </div>

                        <strong>
                            ${h.reading}
                        </strong>

                    </div>

                `).join('')

                : 'No measurements recorded.';
    }


    // Create a randomized scenario

    function newScenario() {

        const previous =
            state ? state.fault : null;

        const available =
            ETS_MA_FAULTS.filter(
                f => f[0] !== previous
            );

        const chosen = available[
            Math.floor(
                Math.random() * available.length
            )
        ];

        state = {

            fault: chosen[0],

            mode: q('etsMaMode').value,

            pressure: 50,

            score: 100,

            solved: false,

            hintUsed: false,

            history: []

        };

        q('etsMaRed').value = '1';

        q('etsMaBlack').value = '0';

        q('etsMaFunction').value = 'voltage';

        q('etsMaDiagnosis').value = '';

        q('etsMaResult').innerHTML = '';

        q('etsMaHintText').textContent =
            state.mode === 'challenge'

                ? 'Hints unavailable in challenge mode.'

                : 'Hints cost 15 points.';

        updateMeterMode();
        render();
    }


    // Adjust process pressure

    function setPressure(value) {

        state.pressure = Math.min(
            100,
            Math.max(0, Number(value))
        );

        clearMeter();
        render();
    }


    q('etsMaPressure').addEventListener(
        'input',
        () => setPressure(
            q('etsMaPressure').value
        )
    );


    root.querySelectorAll(
        '[data-ma-pressure]'
    ).forEach(button => {

        button.addEventListener(
            'click',
            () => setPressure(
                button.dataset.maPressure
            )
        );
    });


    // Measurement mode

    q('etsMaFunction').addEventListener(
        'change',
        updateMeterMode
    );


    // Take voltage or current measurement

    q('etsMaMeasure').addEventListener(
        'click',
        () => {

            const model = etsMaModel(
                state.fault,
                state.pressure
            );

            const current =
                q('etsMaFunction').value === 'current';

            let reading;
            let test;

            if (current) {

                reading =
                    model.ma.toFixed(2) + ' mA';

                test = 'Loop current';

                q('etsMaMeterNote').textContent =
                    'Simulated series-loop current.';

            } else {

                const red =
                    Number(q('etsMaRed').value);

                const black =
                    Number(q('etsMaBlack').value);

                const voltage =
                    etsMaVoltage(model, red, black);

                reading = voltage === null

                    ? 'FLOAT'

                    : voltage.toFixed(2) + ' V';

                test =
                    `TP${red} to TP${black}`;

                q('etsMaMeterNote').textContent =
                    voltage === null

                        ? 'Floating voltage is indeterminate in this simplified model.'

                        : 'Simulated red-to-black DC voltage.';
            }

            q('etsMaDisplay').textContent =
                reading;

            state.history.unshift({

                test,

                pressure: state.pressure,

                reading

            });

            state.history =
                state.history.slice(0, 30);

            render();
        }
    );


    // Clear readings when probes change

    q('etsMaRed').addEventListener(
        'change',
        clearMeter
    );

    q('etsMaBlack').addEventListener(
        'change',
        clearMeter
    );


    // Diagnostic hint

    q('etsMaHint').addEventListener(
        'click',
        () => {

            if (
                state.hintUsed ||
                state.solved ||
                state.mode === 'challenge'
            ) return;

            const fault =
                ETS_MA_FAULTS.find(
                    f => f[0] === state.fault
                );

            state.hintUsed = true;

            state.score = Math.max(
                0,
                state.score - 15
            );

            q('etsMaHintText').textContent =
                fault[2];

            render();
        }
    );


    // Submit diagnosis

    q('etsMaSubmit').addEventListener(
        'click',
        () => {

            if (state.solved) return;

            const selected =
                q('etsMaDiagnosis').value;

            if (!selected) {

                q('etsMaResult').innerHTML = `

                    <div class="etsNotice">
                        Select a suspected fault first.
                    </div>

                `;

                return;
            }

            if (selected === state.fault) {

                state.solved = true;

                const fault =
                    ETS_MA_FAULTS.find(
                        f => f[0] === state.fault
                    );

                q('etsMaResult').innerHTML = `

                    <div class="etsSuccess">

                        <strong>
                            CORRECT DIAGNOSIS
                        </strong>

                        <h4>${fault[1]}</h4>

                        <p>${fault[3]}</p>

                        <p>
                            Final score:
                            ${state.score}/100
                        </p>

                    </div>

                `;

            } else {

                state.score = Math.max(
                    0,
                    state.score - 25
                );

                q('etsMaResult').innerHTML = `

                    <div class="etsFailure">

                        <strong>
                            INCORRECT DIAGNOSIS
                        </strong>

                        <p>
                            Continue troubleshooting.
                            Check the voltage budget,
                            loop current and PLC scaling.
                        </p>

                        <p>
                            Score penalty: 25 points.
                        </p>

                    </div>

                `;
            }

            render();
        }
    );


    // Scenario controls

    q('etsMaNew').addEventListener(
        'click',
        newScenario
    );

    q('etsMaMode').addEventListener(
        'change',
        newScenario
    );

    newScenario();
}
