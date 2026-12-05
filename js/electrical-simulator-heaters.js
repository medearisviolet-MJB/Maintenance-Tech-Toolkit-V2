
// =========================================
// MTT V2 - SSR Heating Circuit Simulator
// =========================================

const ETS_HT_POINTS = [
    'TP0 - Neutral',
    'TP1 - Incoming line',
    'TP2 - After contactor K1',
    'TP3 - SSR output / heater'
];

const ETS_HT_FAULTS = [

    [
        'supply',
        'Missing AC supply',
        'Measure TP1 to TP0.',
        'The AC heater supply is unavailable even though the control circuit is operating.'
    ],

    [
        'controller',
        'Failed controller output',
        'Compare heat demand with the DC voltage at the SSR input.',
        'The controller requests heat but fails to provide the SSR control signal.'
    ],

    [
        'ssrOpen',
        'SSR failed open',
        'With heat requested, compare SSR input voltage with the AC voltage across its output terminals.',
        'The SSR receives its control signal but fails to conduct.'
    ],

    [
        'short',
        'SSR failed shorted',
        'Lower the setpoint below the measured temperature and check heater current.',
        'The SSR continues conducting without a control signal. The independent high-limit contactor can interrupt heater power.'
    ],

    [
        'element',
        'Open heating element',
        'Check heater terminal voltage and current. Then virtually isolate and disconnect the element for resistance testing.',
        'The heater receives voltage but its open resistance element prevents current flow.'
    ],

    [
        'limit',
        'High-limit trip',
        'Review the independent high-limit indication and K1 coil command.',
        'The high-limit shutdown prevents K1 from energizing. Investigate the original trip condition before restoring operation.'
    ],

    [
        'contactor',
        'Failed high-limit contactor K1',
        'Compare the K1 coil control voltage with the contactor feedback and power-side readings.',
        'The contactor receives its coil command but its main power contact fails to close.'
    ],

    [
        'tc',
        'Thermocouple reading error',
        'Compare the controller process value with the independent temperature reference.',
        'The temperature feedback reads 40 degrees Celsius too high, causing incorrect heating demand.'
    ]

];


// =========================================
// Heater Electrical Simulation Engine
// =========================================

function etsHtModel(s) {

    const f = s.fault;

    const pv =
        s.temp + (f === 'tc' ? 40 : 0);

    const demand =
        pv < s.setpoint;

    const limit =
        s.tripped || f === 'limit';

    const supply =
        s.isolated || f === 'supply'
            ? 0
            : 120;

    const coil =
        !s.isolated && !limit;

    const k1 =
        coil && f !== 'contactor';

    const dc =
        !s.isolated &&
        demand &&
        f !== 'controller'
            ? 24
            : 0;

    const ssr =
        f === 'short' ||
        (dc > 0 && f !== 'ssrOpen');

    const intact =
        f !== 'element';

    // Rated heater resistance: 12 ohms
    // Rated current: 10 A
    // Rated power: 1200 W

    const amps =
        k1 && ssr && intact
            ? supply / 12
            : 0;

    // Idealized AC node voltages
    // null indicates a floating node

    const p2 = k1
        ? supply
        : ssr && intact
            ? 0
            : null;

    const p3 = ssr
        ? p2
        : intact
            ? 0
            : null;

    return {

        pv,
        demand,
        limit,
        supply,
        coil,
        k1,
        dc,
        ssr,
        amps,

        v: [0, supply, p2, p3]

    };
}


// =========================================
// AC Voltage Measurement
// =========================================

function etsHtVoltage(model, red, black) {

    const sameSSRPath =
        model.ssr && (
            (red === 2 && black === 3) ||
            (red === 3 && black === 2)
        );

    if (red === black || sameSSRPath) {
        return 0;
    }

    const a = model.v[red];
    const b = model.v[black];

    if (a === null || b === null) {
        return null;
    }

    return Math.abs(a - b);
}


// =========================================
// Thermal Simulation Engine
// =========================================

function etsHtAdvance(s, seconds) {

    for (let t = 0; t < seconds; t++) {

        const model = etsHtModel(s);

        // Simplified thermal behavior
        // Ambient temperature: 25 C

        const heat =
            model.amps > 0 ? 1.2 : 0;

        const cooling =
            (s.temp - 25) * 0.004;

        s.temp = Math.max(
            25,
            s.temp + heat - cooling
        );

        // Independent high-limit shutdown

        if (s.temp >= 180) {

            s.tripped = true;
        }

        s.elapsed++;
    }
}


// =========================================
// Heater Circuit Schematic
// =========================================

function etsHtSchematic() {

    return `

        <svg viewBox="0 0 720 380"
            xmlns="http://www.w3.org/2000/svg"
            role="img"
            aria-label="SSR heater control schematic">

            <g font-size="14"
                text-anchor="middle"
                fill="#38bdf8">

                <text x="360" y="25">
                    HEATER CONTROL SYSTEM
                </text>

            </g>

            <!-- Temperature controller -->

            <rect x="25" y="55"
                width="190" height="95"
                rx="7"
                fill="#172435"
                stroke="#94a3b8"/>

            <text x="120" y="78"
                text-anchor="middle"
                fill="#38bdf8"
                font-size="13">
                TEMP CONTROLLER
            </text>

            <text id="etsHtSvgPV"
                x="120" y="105"
                text-anchor="middle"
                fill="#4ade80"
                font-size="20">
                PV 60.0 C
            </text>

            <text id="etsHtSvgSP"
                x="120" y="130"
                text-anchor="middle"
                fill="#cbd5e1"
                font-size="15">
                SP 100 C
            </text>

            <!-- SSR input -->

            <rect x="315" y="65"
                width="120" height="75"
                rx="6"
                fill="#172435"
                stroke="#94a3b8"/>

            <text x="375" y="87"
                text-anchor="middle"
                fill="#38bdf8"
                font-size="13">
                SSR INPUT
            </text>

            <circle id="etsHtSSRLamp"
                cx="375" cy="110"
                r="8"
                fill="#64748b"/>

            <text x="375" y="130"
                text-anchor="middle"
                fill="#94a3b8"
                font-size="10">
                INPUT LED
            </text>

            <path d="M215 85 H315"
                stroke="#ef4444"
                stroke-width="2.5"/>

            <path d="M215 125 H315"
                stroke="#60a5fa"
                stroke-width="2.5"/>

            <text x="265" y="75"
                text-anchor="middle"
                fill="#f87171"
                font-size="11">
                +24 VDC
            </text>

            <text x="265" y="142"
                text-anchor="middle"
                fill="#93c5fd"
                font-size="11">
                0 VDC
            </text>

            <!-- Independent high limit -->

            <rect x="500" y="55"
                width="190" height="95"
                rx="7"
                fill="#172435"
                stroke="#f59e0b"/>

            <text x="595" y="78"
                text-anchor="middle"
                fill="#fbbf24"
                font-size="13">
                INDEPENDENT HIGH LIMIT
            </text>

            <text x="595" y="103"
                text-anchor="middle"
                fill="#cbd5e1"
                font-size="15">
                LIMIT: 180 C
            </text>

            <text id="etsHtLimitSVG"
                x="595" y="130"
                text-anchor="middle"
                fill="#94a3b8"
                font-size="13">
                NORMAL
            </text>

            <!-- Functional shutdown path -->

            <path d="M595 150 V180 H200 V225"
                fill="none"
                stroke="#f59e0b"
                stroke-width="2"
                stroke-dasharray="5 5"/>

            <text x="520" y="170"
                text-anchor="middle"
                fill="#fbbf24"
                font-size="11">
                K1 shutdown command
            </text>

            <!-- SSR input/output relationship -->

            <path d="M375 140 V225"
                stroke="#64748b"
                stroke-width="2"
                stroke-dasharray="5 5"/>

            <!-- AC power circuit -->

            <g stroke="#cbd5e1"
                stroke-width="2.5"
                fill="none">

                <path d="M20 255 H70"/>

                <rect x="70" y="240"
                    width="45" height="30"
                    rx="3"/>

                <path d="M70 255 H115
                         M115 255 H175"/>

                <!-- K1 normally open contact -->

                <path d="M175 255 H188
                         M212 255 H300"/>

                <path d="M188 240 V270
                         M212 240 V270"/>

                <!-- SSR power terminals -->

                <path d="M300 255 H325"/>

                <rect x="325" y="225"
                    width="100" height="60"
                    rx="5"
                    fill="#172435"/>

                <path d="M425 255 H500"/>

                <!-- Heating element -->

                <path d="M500 255 H520
                         l8 -12 l12 24
                         l12 -24 l12 24
                         l12 -24 l8 12
                         H700"/>

            </g>

            <!-- Component labels -->

            <g text-anchor="middle"
                fill="#38bdf8"
                font-size="13">

                <text x="92" y="225">F1</text>

                <text x="200" y="215">K1</text>

                <text x="375" y="248">SSR</text>

                <text x="375" y="270">
                    AC OUTPUT
                </text>

                <text x="550" y="225">
                    HEATER
                </text>

                <text x="550" y="285">
                    12 OHMS
                </text>

            </g>

            <text x="20" y="235"
                fill="#f87171"
                font-size="12">
                L - 120 VAC
            </text>

            <text x="700" y="235"
                text-anchor="end"
                fill="#93c5fd"
                font-size="12">
                N
            </text>

            <!-- Measurement test points -->

            ${[
                [45, 'TP1'],
                [270, 'TP2'],
                [465, 'TP3'],
                [680, 'TP0']
            ].map(([x, label]) => `

                <circle cx="${x}" cy="255"
                    r="6"
                    fill="#fbbf24"
                    stroke="#111827"
                    stroke-width="2"/>

                <text x="${x}" y="310"
                    text-anchor="middle"
                    fill="#fbbf24"
                    font-size="12"
                    font-weight="bold">
                    ${label}
                </text>

            `).join('')}

            <text x="360" y="345"
                text-anchor="middle"
                fill="#94a3b8"
                font-size="12">
                Reference circuit - hidden faults not displayed
            </text>

            <text x="360" y="365"
                text-anchor="middle"
                fill="#94a3b8"
                font-size="11">
                Functional schematic - isolation and grounding details omitted
            </text>

        </svg>
    `;
}


// =========================================
// Simulator HTML
// =========================================

function electricalHeaterSimulatorHTML() {

    const points = ETS_HT_POINTS.map(
        (label, i) =>
            `<option value="${i}">${label}</option>`
    ).join('');

    return `

        <div id="electricalHeaterSimulator"
            style="display:grid;gap:14px;min-width:0">

            <div class="subpanel">

                <h3>SSR Heating Circuit Simulator</h3>

                <p class="footNote">
                    Diagnose temperature control,
                    heater power and feedback faults.
                </p>

            </div>

            <div class="etSafety">

                <strong>VIRTUAL TRAINING ONLY</strong>

                <p>
                    All measurements and isolation actions
                    are simulated. An SSR OFF command is
                    not electrical isolation. Real resistance
                    testing requires approved LOTO, absence
                    of voltage verification and appropriate
                    component disconnection.
                </p>

            </div>

            <!-- Scenario controls -->

            <div class="etsPanel">

                <div class="etsGrid">

                    <div>

                        <label>Difficulty</label>

                        <select id="etsHtMode">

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

                        <div id="etsHtScore"
                            class="etsScore">100</div>

                    </div>

                </div>

                <button type="button" id="etsHtNew">
                    New Fault Scenario
                </button>

                <div class="etsNotice">

                    <strong>Service Call:</strong>

                    <p>
                        A heater zone is not controlling
                        temperature correctly. Identify
                        the hidden fault.
                    </p>

                </div>

            </div>

            <!-- Temperature controller -->

            <div class="etsPanel">

                <h4>Temperature Controller</h4>

                <div class="etsGrid">

                    <div>
                        <label>Controller PV</label>

                        <div id="etsHtPV"
                            class="etsMachine">
                            60 C
                        </div>
                    </div>

                    <div>
                        <label>Setpoint SP</label>

                        <div id="etsHtSP"
                            class="etsMachine">
                            100 C
                        </div>
                    </div>

                </div>

                <label for="etsHtSetpoint">
                    Adjust Setpoint (C)
                </label>

                <input type="range"
                    id="etsHtSetpoint"
                    min="40"
                    max="150"
                    step="5"
                    value="100"
                    style="width:100%;accent-color:#38bdf8">

                <div class="etsGrid">

                    ${[40, 75, 100, 150].map(v => `

                        <button type="button"
                            data-ht-sp="${v}">
                            ${v} C
                        </button>

                    `).join('')}

                </div>

                <div id="etsHtDemand"
                    class="etsMachine">
                    HEAT DEMAND ON
                </div>

            </div>

            <!-- Independent temperature reference -->

            <div class="etsPanel">

                <h4>Actual Heater Temperature</h4>

                <div id="etsHtActual"
                    style="font-size:32px;
                           font-weight:800;
                           text-align:center;
                           color:#38bdf8">

                    60.0 C

                </div>

                <div style="background:#334155;
                            height:22px;
                            border-radius:5px;
                            overflow:hidden">

                    <div id="etsHtTempBar"
                        style="height:100%;
                               width:30%;
                               background:#f59e0b;
                               transition:width .2s ease">
                    </div>

                </div>

                <div style="display:flex;
                            justify-content:space-between;
                            color:#94a3b8;
                            font-size:11px">

                    <span>25 C</span>
                    <span>180 C limit</span>
                    <span>200 C</span>

                </div>

                <div class="etsGrid">

                    <button type="button"
                        data-ht-time="10">
                        Advance 10 sec
                    </button>

                    <button type="button"
                        data-ht-time="60">
                        Advance 60 sec
                    </button>

                </div>

                <p id="etsHtElapsed"
                    class="etsSmall">
                    Elapsed simulated time: 0 sec
                </p>

                <p class="etsSmall">
                    Time advances only when an advance
                    button is pressed. Temperature changes
                    according to heater current and cooling.
                </p>

            </div>

            <!-- Observable equipment states -->

            <div class="etsPanel">

                <h4>Equipment Status</h4>

                <div class="etsGrid">

                    ${[
                        ['etsHtSSRStatus', 'SSR Input LED'],
                        ['etsHtK1Status', 'K1 Feedback'],
                        ['etsHtLimitStatus', 'High Limit'],
                        ['etsHtIsolationStatus', 'Isolation']
                    ].map(([id, label]) => `

                        <div>
                            <label>${label}</label>

                            <div id="${id}"
                                class="etsMachine"
                                style="font-size:12px">
                                OFF
                            </div>
                        </div>

                    `).join('')}

                </div>

                <button type="button"
                    id="etsHtIsolate"
                    class="etsRed">

                    Virtually Isolate and Disconnect Heater

                </button>

                <p class="etsSmall">
                    The virtual isolation action disconnects
                    both supplies and the heater element.
                    Resistance testing is enabled only
                    in that simulated state.
                </p>

                <div id="etsHtLimitNotice"></div>

            </div>

            <!-- Schematic -->

            <div class="etsPanel">

                <h4>Electrical Schematic</h4>

                <div class="etsGraphic">
                    ${etsHtSchematic()}
                </div>

                <p class="etsSmall">
                    Nominal supply: 120 VAC |
                    Heater: 1200 W |
                    Resistance: 12 ohms |
                    Rated current: 10 A
                </p>

            </div>

            <!-- Virtual multimeter -->

            <div class="etsPanel">

                <h4>Digital Multimeter</h4>

                <div class="etsMeter">

                    <div class="etsMeterBrand">
                        MTT DIGITAL MULTIMETER
                    </div>

                    <div id="etsHtDisplay"
                        class="etsMeterDisplay"
                        aria-live="polite">
                        ----
                    </div>

                    <div id="etsHtMeterMode"
                        class="etsMeterMode">
                        AC VOLTAGE
                    </div>

                    <div class="etsMeterPorts">

                        <div class="etsPort">
                            <span class="etsBlackPort"></span>
                            COM
                        </div>

                        <div class="etsPort">
                            <span class="etsRedPort"></span>
                            <span id="etsHtPort">V</span>
                        </div>

                    </div>

                </div>

                <label>Measurement Function</label>

                <select id="etsHtFunction">

                    <option value="ac">
                        AC Voltage
                    </option>

                    <option value="dc">
                        DC Control Voltage
                    </option>

                    <option value="amps">
                        Clamp Meter - Heater Current
                    </option>

                    <option value="ohms">
                        Isolated Heater Resistance
                    </option>

                </select>

                <div id="etsHtACProbes"
                    class="etsGrid">

                    <div>

                        <label class="etsRedText">
                            Red Probe
                        </label>

                        <select id="etsHtRedProbe">
                            ${points}
                        </select>

                    </div>

                    <div>

                        <label>Black Probe</label>

                        <select id="etsHtBlackProbe">
                            ${points}
                        </select>

                    </div>

                </div>

                <div id="etsHtDCProbes">

                    <label>Control Voltage Test</label>

                    <select id="etsHtDCPoint">

                        <option value="ssr">
                            SSR input + to -
                        </option>

                        <option value="k1">
                            K1 coil A1 to A2
                        </option>

                    </select>

                </div>

                <button type="button"
                    id="etsHtMeasure">
                    Take Measurement
                </button>

                <p id="etsHtMeterNote"
                    class="etsSmall">
                </p>

            </div>

            <!-- Measurement history -->

            <details class="etsPanel" open>

                <summary>Measurement History</summary>

                <div id="etsHtHistory"
                    class="etsHistory">
                </div>

            </details>

            <!-- Fault diagnosis -->

            <div class="etsPanel">

                <h4>Identify the Fault</h4>

                <button type="button" id="etsHtHint">
                    Request Diagnostic Hint
                </button>

                <p id="etsHtHintText"
                    class="etsSmall">
                </p>

                <label>Suspected Fault</label>

                <select id="etsHtDiagnosis">

                    <option value="">
                        Select a fault...
                    </option>

                    ${ETS_HT_FAULTS.map(f => `

                        <option value="${f[0]}">
                            ${f[1]}
                        </option>

                    `).join('')}

                </select>

                <button type="button"
                    id="etsHtSubmit">
                    Submit Diagnosis
                </button>

                <div id="etsHtResult"
                    aria-live="polite">
                </div>

            </div>

        </div>
    `;
}


// =========================================
// Simulator Initialization
// =========================================

function electricalHeaterSimulatorInit() {

    const root = document.getElementById(
        'electricalHeaterSimulator'
    );

    if (!root || root.dataset.initialized) return;

    root.dataset.initialized = 'true';

    const q = id =>
        root.querySelector('#' + id);

    let state;


    function clearMeter() {

        q('etsHtDisplay').textContent = '----';

        const mode = q('etsHtFunction').value;

        const messages = {

            ac: 'Select two AC circuit test points.',

            dc: 'Select a DC control voltage test.',

            amps: 'Simulated clamp around one heater conductor.',

            ohms: 'Virtual isolation and element disconnection are required.'

        };

        q('etsHtMeterNote').textContent =
            messages[mode];
    }


    function updateMeterMode() {

        const mode = q('etsHtFunction').value;

        const labels = {

            ac: 'AC VOLTAGE',
            dc: 'DC VOLTAGE',
            amps: 'CLAMP AC CURRENT',
            ohms: 'RESISTANCE'

        };

        q('etsHtMeterMode').textContent =
            labels[mode];

        q('etsHtPort').textContent =
            mode === 'ohms' ? 'V / Ω' : 'V';

        q('etsHtACProbes').style.display =
            mode === 'ac' ? 'grid' : 'none';

        q('etsHtDCProbes').style.display =
            mode === 'dc' ? 'block' : 'none';

        clearMeter();
    }


    // Equipment status helper

    function status(id, label, active) {

        q(id).textContent = label;

        q(id).classList.toggle(
            'etsRunning',
            active
        );
    }


    // Render the current simulation

    function render() {

        const m = etsHtModel(state);

        q('etsHtPV').textContent =
            m.pv.toFixed(1) + ' C';

        q('etsHtSP').textContent =
            state.setpoint + ' C';

        q('etsHtActual').textContent =
            state.temp.toFixed(1) + ' C';

        q('etsHtSetpoint').value =
            state.setpoint;

        q('etsHtTempBar').style.width =
            Math.min(
                100,
                (state.temp - 25) / 175 * 100
            ) + '%';

        q('etsHtTempBar').style.background =
            m.limit ? '#ef4444' : '#f59e0b';

        q('etsHtActual').style.color =
            m.limit ? '#f87171' : '#38bdf8';

        q('etsHtElapsed').textContent =
            'Elapsed simulated time: ' +
            state.elapsed + ' sec';

        status(
            'etsHtDemand',
            m.demand
                ? 'HEAT DEMAND ON'
                : 'HEAT DEMAND OFF',
            m.demand
        );

        status(
            'etsHtSSRStatus',
            m.dc > 0 ? 'ON' : 'OFF',
            m.dc > 0
        );

        status(
            'etsHtK1Status',
            m.k1 ? 'CLOSED' : 'OPEN',
            m.k1
        );

        status(
            'etsHtLimitStatus',
            m.limit ? 'TRIPPED' : 'NORMAL',
            !m.limit
        );

        status(
            'etsHtIsolationStatus',
            state.isolated ? 'ISOLATED' : 'CONNECTED',
            state.isolated
        );

        q('etsHtSvgPV').textContent =
            'PV ' + m.pv.toFixed(1) + ' C';

        q('etsHtSvgSP').textContent =
            'SP ' + state.setpoint + ' C';

        q('etsHtSSRLamp').setAttribute(
            'fill',
            m.dc > 0 ? '#4ade80' : '#64748b'
        );

        q('etsHtLimitSVG').textContent =
            m.limit ? 'TRIPPED' : 'NORMAL';

        q('etsHtLimitSVG').setAttribute(
            'fill',
            m.limit ? '#f87171' : '#4ade80'
        );

        q('etsHtIsolate').textContent =
            state.isolated

                ? 'Restore Virtual Heater Circuit'

                : 'Virtually Isolate and Disconnect Heater';

        q('etsHtLimitNotice').innerHTML =
            m.limit

                ? `<div class="etsFailure">

                    <strong>
                        HIGH-LIMIT SHUTDOWN ACTIVE
                    </strong>

                    <p>
                        K1 coil command removed.
                        The shutdown remains latched
                        for this training scenario.
                    </p>

                   </div>`

                : '';

        q('etsHtScore').textContent =
            state.score;

        q('etsHtHint').disabled =
            state.hintUsed ||
            state.solved ||
            state.mode === 'challenge';

        q('etsHtSubmit').disabled =
            state.solved;

        q('etsHtDiagnosis').disabled =
            state.solved;

        q('etsHtHistory').innerHTML =
            state.history.length

                ? state.history.map(h => `

                    <div class="etsHistoryRow">

                        <div>
                            ${h.test}

                            <small>
                                PV: ${h.pv} C |
                                SP: ${h.sp} C |
                                ${h.isolated
                                    ? 'Isolated'
                                    : 'Connected'}
                                | ${h.time}s
                            </small>

                        </div>

                        <strong>${h.reading}</strong>

                    </div>

                `).join('')

                : 'No measurements recorded.';
    }


    // Create a randomized scenario

    function newScenario() {

        const previous =
            state ? state.fault : null;

        const available =
            ETS_HT_FAULTS.filter(
                f => f[0] !== previous
            );

        const chosen = available[
            Math.floor(
                Math.random() * available.length
            )
        ];

        state = {

            fault: chosen[0],

            mode: q('etsHtMode').value,

            temp: 60,
            setpoint: 100,
            elapsed: 0,

            isolated: false,
            tripped: false,

            score: 100,

            hintUsed: false,
            solved: false,

            history: []

        };

        q('etsHtFunction').value = 'ac';

        q('etsHtRedProbe').value = '1';

        q('etsHtBlackProbe').value = '0';

        q('etsHtDCPoint').value = 'ssr';

        q('etsHtDiagnosis').value = '';

        q('etsHtResult').innerHTML = '';

        q('etsHtHintText').textContent =
            state.mode === 'challenge'

                ? 'Hints unavailable in challenge mode.'

                : 'Hints cost 15 points.';

        updateMeterMode();
        render();
    }


    // Temperature setpoint controls

    function setSetpoint(value) {

        state.setpoint = Math.min(
            150,
            Math.max(40, Number(value))
        );

        clearMeter();
        render();
    }


    q('etsHtSetpoint').addEventListener(
        'input',
        () => setSetpoint(
            q('etsHtSetpoint').value
        )
    );


    root.querySelectorAll(
        '[data-ht-sp]'
    ).forEach(button => {

        button.addEventListener(
            'click',
            () => setSetpoint(
                button.dataset.htSp
            )
        );
    });


    // Advance virtual heating / cooling time

    root.querySelectorAll(
        '[data-ht-time]'
    ).forEach(button => {

        button.addEventListener(
            'click',
            () => {

                etsHtAdvance(
                    state,
                    Number(button.dataset.htTime)
                );

                clearMeter();
                render();
            }
        );
    });


    // Virtual isolation control

    q('etsHtIsolate').addEventListener(
        'click',
        () => {

            state.isolated = !state.isolated;

            clearMeter();
            render();
        }
    );


    // Meter function selection

    q('etsHtFunction').addEventListener(
        'change',
        updateMeterMode
    );


    // Take simulated measurements

    q('etsHtMeasure').addEventListener(
        'click',
        () => {

            const model = etsHtModel(state);

            const mode =
                q('etsHtFunction').value;

            let reading;
            let test;
            let note;

            if (mode === 'ohms') {

                if (!state.isolated) {

                    q('etsHtDisplay').textContent =
                        'LOCKED';

                    q('etsHtMeterNote').textContent =
                        'Resistance measurement blocked. Virtually isolate and disconnect the heater first.';

                    return;
                }

                reading =
                    state.fault === 'element'
                        ? 'OL'
                        : '12.0 Ω';

                test = 'Heater resistance';

                note =
                    'Simulated isolated element measurement.';

            } else if (state.isolated) {

                q('etsHtDisplay').textContent =
                    'ISOLATED';

                q('etsHtMeterNote').textContent =
                    'The virtual circuit is disconnected. Select isolated resistance mode for element testing.';

                return;

            } else if (mode === 'amps') {

                reading =
                    model.amps.toFixed(2) + ' A';

                test = 'Heater current';

                note =
                    'Simulated clamp-current measurement.';

            } else if (mode === 'dc') {

                const point =
                    q('etsHtDCPoint').value;

                const voltage =
                    point === 'ssr'

                        ? model.dc

                        : model.coil ? 24 : 0;

                reading =
                    voltage.toFixed(1) + ' VDC';

                test =
                    point === 'ssr'

                        ? 'SSR input voltage'

                        : 'K1 coil voltage';

                note =
                    'Simulated DC control voltage.';

            } else {

                const red = Number(
                    q('etsHtRedProbe').value
                );

                const black = Number(
                    q('etsHtBlackProbe').value
                );

                const voltage =
                    etsHtVoltage(
                        model,
                        red,
                        black
                    );

                reading =
                    voltage === null

                        ? 'FLOAT'

                        : voltage.toFixed(1) + ' VAC';

                test =
                    `TP${red} to TP${black}`;

                note =
                    voltage === null

                        ? 'Floating voltage is indeterminate in this idealized model.'

                        : 'Simulated AC RMS voltage.';
            }

            q('etsHtDisplay').textContent =
                reading;

            q('etsHtMeterNote').textContent =
                note;

            state.history.unshift({

                test,
                reading,

                pv: model.pv.toFixed(1),

                sp: state.setpoint,

                isolated: state.isolated,

                time: state.elapsed

            });

            state.history =
                state.history.slice(0, 30);

            render();
        }
    );


    // Clear old measurements after probe changes

    [
        'etsHtRedProbe',
        'etsHtBlackProbe',
        'etsHtDCPoint'
    ].forEach(id => {

        q(id).addEventListener(
            'change',
            clearMeter
        );
    });


    // Diagnostic hints

    q('etsHtHint').addEventListener(
        'click',
        () => {

            if (
                state.hintUsed ||
                state.solved ||
                state.mode === 'challenge'
            ) return;

            const fault =
                ETS_HT_FAULTS.find(
                    f => f[0] === state.fault
                );

            state.hintUsed = true;

            state.score = Math.max(
                0,
                state.score - 15
            );

            q('etsHtHintText').textContent =
                fault[2];

            render();
        }
    );


    // Submit diagnosis

    q('etsHtSubmit').addEventListener(
        'click',
        () => {

            if (state.solved) return;

            const selected =
                q('etsHtDiagnosis').value;

            if (!selected) {

                q('etsHtResult').innerHTML = `

                    <div class="etsNotice">
                        Select a suspected fault first.
                    </div>

                `;

                return;
            }

            if (selected === state.fault) {

                state.solved = true;

                const fault =
                    ETS_HT_FAULTS.find(
                        f => f[0] === state.fault
                    );

                q('etsHtResult').innerHTML = `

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

                q('etsHtResult').innerHTML = `

                    <div class="etsFailure">

                        <strong>
                            INCORRECT DIAGNOSIS
                        </strong>

                        <p>
                            Continue troubleshooting.
                            Compare temperature feedback,
                            control voltage, heater voltage
                            and current.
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


    // Scenario and difficulty controls

    q('etsHtNew').addEventListener(
        'click',
        newScenario
    );

    q('etsHtMode').addEventListener(
        'change',
        newScenario
    );

    newScenario();
}
