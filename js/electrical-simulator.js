
// =========================================
// MTT V2 - Electrical Troubleshooting Simulator
// =========================================

const ETS_POINTS = [
    ['P0', 'TP0 - Supply 0V'],
    ['P1', 'TP1 - Supply +24V'],
    ['P2', 'TP2 - After fuse'],
    ['P3', 'TP3 - After STOP'],
    ['P4', 'TP4 - After overload'],
    ['P5', 'TP5 - Coil A1'],
    ['P6', 'TP6 - Coil A2']
];

const ETS_FAULTS = [

    {
        id: 'supply',
        name: 'Failed 24 VDC power supply',
        hint: 'Verify the control supply before tracing downstream.',
        explanation:
            'The control source produces 0 V in this scenario. No control voltage is available.'
    },

    {
        id: 'fuse',
        name: 'Open control fuse',
        hint: 'Compare voltage before and after F1 while START is held.',
        explanation:
            'Voltage is available before F1, but the open fuse interrupts the control circuit.'
    },

    {
        id: 'stop',
        name: 'Failed STOP contact',
        hint: 'Compare voltage on both sides of the released STOP button.',
        explanation:
            'The normally closed STOP contact remains electrically open even when released.'
    },

    {
        id: 'overload',
        name: 'Tripped overload',
        hint: 'Investigate the normally closed overload contact.',
        explanation:
            'The open overload contact interrupts the control circuit. Investigate the cause of the trip before resetting.'
    },

    {
        id: 'start',
        name: 'Failed START contact',
        hint: 'Hold START and compare TP4 with TP5.',
        explanation:
            'The START contact fails to close when operated, preventing the coil from energizing.'
    },

    {
        id: 'coil',
        name: 'Open contactor coil',
        hint: 'Measure directly across A1 and A2 while holding START.',
        explanation:
            'Rated control voltage is present across the coil, but the open winding prevents coil current and contactor operation.'
    },

    {
        id: 'return',
        name: 'Broken coil return conductor',
        hint: 'Measure A2 relative to supply 0V while holding START.',
        explanation:
            'The return path is open. Both coil terminals rise toward supply voltage, leaving approximately zero voltage across the coil.'
    },

    {
        id: 'aux',
        name: 'Failed seal-in auxiliary contact',
        hint: 'Observe the contactor while holding START and again after releasing it.',
        explanation:
            'The contactor energizes during the START command, but its auxiliary holding contact fails to maintain the circuit.'
    }

];


// =========================================
// Electrical Circuit Simulation Engine
// =========================================

function etsCircuit(s) {

    const wires = [];

    const link = (a, b, closed) => {
        if (closed) wires.push([a, b]);
    };

    // Control fuse
    link('P1', 'P2', s.fault !== 'fuse');

    // Normally closed STOP
    link(
        'P2',
        'P3',
        !s.stop && s.fault !== 'stop'
    );

    // Normally closed overload
    link(
        'P3',
        'P4',
        s.fault !== 'overload'
    );

    // START and seal-in contact in parallel
    link(
        'P4',
        'P5',
        (s.start && s.fault !== 'start') ||
        (s.coil && s.fault !== 'aux')
    );

    // Coil return conductor
    link(
        'P6',
        'P0',
        s.fault !== 'return'
    );

    return wires;
}


// Find electrical connectivity

function etsReach(edges, from, to) {

    const seen = new Set([from]);
    const queue = [from];

    while (queue.length) {

        const n = queue.shift();

        if (n === to) return true;

        for (const [a, b] of edges) {

            const next =
                a === n ? b :
                b === n ? a :
                null;

            if (
                next !== null &&
                !seen.has(next)
            ) {
                seen.add(next);
                queue.push(next);
            }
        }
    }

    return false;
}


// Update contactor state

function etsUpdate(s) {

    const wires = etsCircuit(s);

    s.coil =
        s.fault !== 'supply' &&
        s.fault !== 'coil' &&
        etsReach(wires, 'P1', 'P5') &&
        etsReach(wires, 'P6', 'P0');
}


// Calculate idealized multimeter voltage

function etsVoltage(s, red, black) {

    const wires = etsCircuit(s);

    // Include the coil winding when electrically intact
    const edges = s.fault === 'coil'
        ? wires
        : [...wires, ['P5', 'P6']];

    const supply =
        s.fault === 'supply' ? 0 : 24;

    function potential(p) {

        // Direct conductive path

        if (etsReach(wires, p, 'P1')) {
            return supply;
        }

        if (etsReach(wires, p, 'P0')) {
            return 0;
        }

        // Connection through intact coil winding

        if (etsReach(edges, p, 'P1')) {
            return supply;
        }

        if (etsReach(edges, p, 'P0')) {
            return 0;
        }

        // Electrically floating node
        return null;
    }

    const a = potential(red);
    const b = potential(black);

    if (etsReach(wires, red, black)) {
        return 0;
    }

    if (a === null || b === null) {
        return null;
    }

    return a - b;
}


// =========================================
// Motor Starter Schematic
// =========================================

function etsSchematic() {

    return `

        <svg viewBox="0 0 760 290"
            xmlns="http://www.w3.org/2000/svg"
            role="img"
            aria-label="Three-wire motor starter schematic">

            <g fill="none"
                stroke="#cbd5e1"
                stroke-width="2.5"
                stroke-linejoin="round">

                <!-- Control supply and fuse -->

                <path d="M32 100 H95"/>

                <rect x="95" y="85"
                    width="50" height="30"
                    rx="3"/>

                <path d="M95 100 H145"/>

                <!-- STOP -->

                <path d="M145 100 H208
                         M232 100 H308"/>

                <path d="M208 85 V115
                         M232 85 V115
                         M203 118 L237 82"/>

                <!-- Overload -->

                <path d="M308 85 V115
                         M332 85 V115
                         M303 118 L337 82"/>

                <path d="M332 100 H443"/>

                <!-- START -->

                <path d="M443 85 V115
                         M467 85 V115"/>

                <path d="M467 100 H575"/>

                <!-- Holding contact -->

                <path d="M390 100 V210 H443
                         M467 210 H520 V100"/>

                <path d="M443 195 V225
                         M467 195 V225"/>

                <!-- Contactor coil -->

                <rect x="575" y="77"
                    width="65" height="46"
                    rx="5"
                    fill="#172435"/>

                <path d="M640 100 H730"/>

            </g>

            <!-- Branch junctions -->

            <g fill="#cbd5e1">
                <circle cx="390" cy="100" r="4"/>
                <circle cx="520" cy="100" r="4"/>
            </g>

            <!-- Component labels -->

            <g fill="#38bdf8"
                font-size="13"
                font-weight="bold"
                text-anchor="middle">

                <text x="120" y="65">F1</text>

                <text x="220" y="65">STOP</text>

                <text x="320" y="65">OL</text>

                <text x="455" y="65">START</text>

                <text x="455" y="180">KM AUX</text>

                <text x="607" y="104">KM</text>

            </g>

            <!-- Terminal labels -->

            <g fill="#94a3b8"
                font-size="11"
                text-anchor="middle">

                <text x="220" y="135">NC 11-12</text>

                <text x="320" y="135">NC 95-96</text>

                <text x="455" y="135">NO 13-14</text>

                <text x="455" y="245">NO 13-14</text>

                <text x="567" y="68">A1</text>

                <text x="648" y="68">A2</text>

            </g>

            <text x="32" y="35"
                fill="#f87171"
                font-size="14"
                font-weight="bold">
                +24 VDC
            </text>

            <text x="730" y="35"
                text-anchor="end"
                fill="#93c5fd"
                font-size="14"
                font-weight="bold">
                0 VDC
            </text>

            <!-- Multimeter test points -->

            ${[
                [55, 'TP1'],
                [170, 'TP2'],
                [270, 'TP3'],
                [365, 'TP4'],
                [550, 'TP5'],
                [680, 'TP6'],
                [730, 'TP0']
            ].map(([x, label]) => `

                <circle cx="${x}" cy="100"
                    r="6"
                    fill="#fbbf24"
                    stroke="#111827"
                    stroke-width="2"/>

                <text x="${x}" y="157"
                    text-anchor="middle"
                    fill="#fbbf24"
                    font-size="12"
                    font-weight="bold">
                    ${label}
                </text>

            `).join('')}

            <!-- Observable contactor status -->

            <circle id="etsCoilLamp"
                cx="607" cy="190" r="9"
                fill="#64748b"/>

            <text id="etsCoilState"
                x="607" y="215"
                text-anchor="middle"
                fill="#cbd5e1"
                font-size="12">
                KM OFF
            </text>

            <text x="380" y="278"
                text-anchor="middle"
                fill="#94a3b8"
                font-size="12">
                Reference schematic - contacts shown in normal state
            </text>

        </svg>
    `;
}


// =========================================
// Simulator HTML
// =========================================

function electricalSimulatorHTML() {

    const pointOptions = ETS_POINTS.map(
        ([id, label]) =>
            `<option value="${id}">${label}</option>`
    ).join('');

    return `

        <div id="electricalSimulator">

            <div class="subpanel">

                <h3>
                    Electrical Troubleshooting Simulator
                </h3>

                <p class="footNote">
                    Trace the circuit, collect measurements
                    and identify the hidden electrical fault.
                </p>

            </div>

            <div class="etSafety">

                <strong>VIRTUAL TRAINING ONLY</strong>

                <p>
                    All measurements are simulated.
                    Real electrical troubleshooting requires
                    qualified personnel, appropriate test
                    equipment and approved safe-work procedures.
                    Follow LOTO requirements.
                </p>

            </div>

            <!-- Scenario controls -->

            <div class="etsPanel">

                <div class="etsGrid">

                    <div>

                        <label for="etsMode">
                            Difficulty
                        </label>

                        <select id="etsMode">
                            <option value="guided">
                                Guided
                            </option>

                            <option value="challenge">
                                Challenge
                            </option>
                        </select>

                    </div>

                    <div>

                        <span class="trainingScoreLabel">Training score</span>

                        <div id="etsScore"
                            class="etsScore">
                            100
                        </div>

                    </div>

                </div>

                <button type="button"
                    id="etsNew">
                    New Fault Scenario
                </button>

                <div class="etsNotice">
                    <strong>Service Call:</strong>

                    <p>
                        The motor starter is not operating
                        correctly. Determine the electrical
                        fault using the available test points.
                    </p>
                </div>

            </div>

            <!-- Electrical schematic -->

            <div class="etsPanel">

                <h4>24 VDC Motor Starter</h4>

                <div class="etsGraphic">
                    ${etsSchematic()}
                </div>

                <div class="etsGrid">

                    <button type="button"
                        id="etsStart"
                        class="etsGreen">
                        Hold START
                    </button>

                    <button type="button"
                        id="etsStop"
                        class="etsRed">
                        Press STOP
                    </button>

                </div>

                <div id="etsMachine"
                    class="etsMachine">
                    CONTACTOR OFF
                </div>

                <p class="etsSmall">
                    START and STOP toggle between held
                    and released positions for testing.
                </p>

            </div>

            <!-- Virtual multimeter -->

            <div class="etsPanel">

                <h4>Digital Multimeter</h4>

                <div class="etsMeter">

                    <div class="etsMeterBrand">
                        MTT DIGITAL MULTIMETER
                    </div>

                    <div id="etsMeterDisplay"
                        class="etsMeterDisplay"
                        aria-live="polite">
                        ----
                    </div>

                    <div class="etsMeterMode">
                        DC VOLTAGE
                    </div>

                    <div class="etsMeterPorts">

                        <div class="etsPort">
                            <span class="etsBlackPort">
                            </span>
                            COM
                        </div>

                        <div class="etsPort">
                            <span class="etsRedPort">
                            </span>
                            V
                        </div>

                    </div>

                </div>

                <div class="etsGrid">

                    <div>

                        <label for="etsRedProbe"
                            class="etsRedText">
                            Red Probe (+)
                        </label>

                        <select id="etsRedProbe">
                            ${pointOptions}
                        </select>

                    </div>

                    <div>

                        <label for="etsBlackProbe">
                            Black Probe (COM)
                        </label>

                        <select id="etsBlackProbe">
                            ${pointOptions}
                        </select>

                    </div>

                </div>

                <button type="button"
                    id="etsMeasure">
                    Take Measurement
                </button>

                <div id="etsMeterNote"
                    class="etsSmall">
                    Select two circuit test points.
                </div>

            </div>

            <!-- Measurement history -->

            <details class="etsPanel" open>

                <summary>
                    Measurement History
                </summary>

                <div id="etsHistory"
                    class="etsHistory">
                    No measurements recorded.
                </div>

            </details>

            <!-- Diagnostic tools -->

            <div class="etsPanel">

                <h4>Identify the Fault</h4>

                <button type="button"
                    id="etsHint">
                    Request Diagnostic Hint
                </button>

                <div id="etsHintText"
                    class="etsSmall">
                    Hints cost 15 points.
                </div>

                <label for="etsDiagnosis">
                    Suspected Fault
                </label>

                <select id="etsDiagnosis">

                    <option value="">
                        Select a fault...
                    </option>

                    ${ETS_FAULTS.map(fault => `
                        <option value="${fault.id}">
                            ${fault.name}
                        </option>
                    `).join('')}

                </select>

                <button type="button"
                    id="etsSubmit">
                    Submit Diagnosis
                </button>

                <div id="etsResult"
                    aria-live="polite">
                </div>

            </div>

        </div>
    `;
}


// =========================================
// Simulator Initialization
// =========================================

function electricalSimulatorInit() {

    const root = document.getElementById(
        'electricalSimulator'
    );

    if (!root || root.dataset.initialized) {
        return;
    }

    root.dataset.initialized = 'true';

    const q = id =>
        root.querySelector('#' + id);

    let state;


    // Update observable machine state

    function render() {

        q('etsStart').textContent =
            state.start
                ? 'Release START'
                : 'Hold START';

        q('etsStop').textContent =
            state.stop
                ? 'Release STOP'
                : 'Press STOP';

        q('etsStart').setAttribute(
            'aria-pressed',
            String(state.start)
        );

        q('etsStop').setAttribute(
            'aria-pressed',
            String(state.stop)
        );

        q('etsMachine').textContent =
            state.coil
                ? 'CONTACTOR ENERGIZED'
                : 'CONTACTOR OFF';

        q('etsMachine').classList.toggle(
            'etsRunning',
            state.coil
        );

        q('etsCoilLamp').setAttribute(
            'fill',
            state.coil
                ? '#4ade80'
                : '#64748b'
        );

        q('etsCoilState').textContent =
            state.coil ? 'KM ON' : 'KM OFF';

        q('etsScore').textContent =
            state.score;

        q('etsHint').disabled =
            state.mode === 'challenge' ||
            state.hintUsed ||
            state.solved;

        q('etsSubmit').disabled =
            state.solved;

        q('etsDiagnosis').disabled =
            state.solved;

        renderHistory();
    }


    // Measurement history

    function renderHistory() {

        if (!state.history.length) {

            q('etsHistory').textContent =
                'No measurements recorded.';

            return;
        }

        q('etsHistory').innerHTML =
            state.history.map(item => `

                <div class="etsHistoryRow">

                    <div>
                        ${item.red} to ${item.black}

                        <small>
                            START:
                            ${item.start ? 'Held' : 'Released'}
                            |
                            STOP:
                            ${item.stop ? 'Pressed' : 'Released'}
                        </small>
                    </div>

                    <strong>
                        ${item.reading}
                    </strong>

                </div>

            `).join('');
    }


    // Clear old meter reading after circuit changes

    function clearMeter() {

        q('etsMeterDisplay').textContent =
            '----';

        q('etsMeterNote').textContent =
            'Take a new measurement.';
    }


    // Load randomized hidden fault

    function newScenario() {

        const previous = state
            ? state.fault
            : null;

        const available = ETS_FAULTS.filter(
            fault => fault.id !== previous
        );

        const chosen = available[
            Math.floor(
                Math.random() * available.length
            )
        ];

        state = {

            fault: chosen.id,

            mode: q('etsMode').value,

            start: false,
            stop: false,
            coil: false,

            score: 100,

            hintUsed: false,
            solved: false,

            history: []
        };

        q('etsRedProbe').value = 'P1';
        q('etsBlackProbe').value = 'P0';

        q('etsDiagnosis').value = '';

        q('etsResult').innerHTML = '';

        q('etsHintText').textContent =
            state.mode === 'challenge'
                ? 'Hints unavailable in challenge mode.'
                : 'Hints cost 15 points.';

        clearMeter();

        etsUpdate(state);
        render();
    }


    // START pushbutton

    q('etsStart').addEventListener(
        'click',
        () => {

            state.start = !state.start;

            etsUpdate(state);

            clearMeter();
            render();
        }
    );


    // STOP pushbutton

    q('etsStop').addEventListener(
        'click',
        () => {

            state.stop = !state.stop;

            etsUpdate(state);

            clearMeter();
            render();
        }
    );


    // Multimeter

    q('etsMeasure').addEventListener(
        'click',
        () => {

            const red =
                q('etsRedProbe').value;

            const black =
                q('etsBlackProbe').value;

            const voltage =
                etsVoltage(state, red, black);

            const reading = voltage === null
                ? 'FLOAT'
                : voltage.toFixed(1) + ' V';

            q('etsMeterDisplay').textContent =
                reading;

            q('etsMeterNote').textContent =
                voltage === null
                    ? 'Floating node: voltage is indeterminate in this idealized model.'
                    : 'Simulated DC potential difference.';

            state.history.unshift({

                red: red.replace('P', 'TP'),

                black: black.replace('P', 'TP'),

                reading,

                start: state.start,

                stop: state.stop

            });

            // Keep latest 30 measurements
            state.history =
                state.history.slice(0, 30);

            render();
        }
    );


    // Probe changes

    q('etsRedProbe').addEventListener(
        'change',
        clearMeter
    );

    q('etsBlackProbe').addEventListener(
        'change',
        clearMeter
    );


    // Diagnostic hint

    q('etsHint').addEventListener(
        'click',
        () => {

            if (
                state.hintUsed ||
                state.mode === 'challenge' ||
                state.solved
            ) {
                return;
            }

            const fault = ETS_FAULTS.find(
                f => f.id === state.fault
            );

            state.hintUsed = true;

            state.score = Math.max(
                0,
                state.score - 15
            );

            q('etsHintText').textContent =
                fault.hint;

            render();
        }
    );


    // Submit diagnosis

    q('etsSubmit').addEventListener(
        'click',
        () => {

            if (state.solved) return;

            const selected =
                q('etsDiagnosis').value;

            if (!selected) {

                q('etsResult').innerHTML = `
                    <div class="etsNotice">
                        Select a suspected fault first.
                    </div>
                `;

                return;
            }

            if (selected === state.fault) {

                state.solved = true;

                const fault = ETS_FAULTS.find(
                    f => f.id === state.fault
                );

                q('etsResult').innerHTML = `

                    <div class="etsSuccess">

                        <strong>
                            CORRECT DIAGNOSIS
                        </strong>

                        <h4>${fault.name}</h4>

                        <p>
                            ${fault.explanation}
                        </p>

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

                q('etsResult').innerHTML = `

                    <div class="etsFailure">

                        <strong>
                            INCORRECT DIAGNOSIS
                        </strong>

                        <p>
                            Continue troubleshooting.
                            Review your voltage readings
                            before submitting again.
                        </p>

                        <p>
                            Score penalty: 25 points
                        </p>

                    </div>

                `;
            }

            render();
        }
    );


    // Scenario and difficulty controls

    q('etsNew').addEventListener(
        'click',
        newScenario
    );

    q('etsMode').addEventListener(
        'change',
        newScenario
    );

    newScenario();
}
