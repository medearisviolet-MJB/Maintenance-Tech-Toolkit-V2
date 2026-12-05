
// =========================================
// MTT V2 - PLC Sensor Troubleshooting
// =========================================

const ETS_SN_POINTS = [
    'TP0 - Supply 0V',
    'TP1 - Supply +24V',
    'TP2 - Sensor brown',
    'TP3 - Sensor blue',
    'TP4 - Sensor black output',
    'TP5 - PLC input terminal',
    'TP6 - PLC input common'
];

const ETS_SN_FAULTS = [

    ['supply',
        'Failed 24 VDC supply',
        'Measure directly across the power supply.',
        'The power supply is producing no control voltage.'],

    ['brown',
        'Open brown conductor',
        'Compare supply voltage with voltage at the sensor brown wire.',
        'The positive supply conductor is interrupted.'],

    ['blue',
        'Open blue conductor',
        'Measure between sensor brown and blue.',
        'The sensor has lost its return conductor.'],

    ['stuckOff',
        'Sensor stuck OFF',
        'Verify sensor supply voltage and observe the LED with the target present.',
        'The powered sensor fails to detect the target and activate its output.'],

    ['stuckOn',
        'Sensor stuck ON',
        'Remove the target and observe the sensor LED.',
        'The sensor output remains active without a target.'],

    ['signal',
        'Open black conductor',
        'Compare sensor output voltage with the PLC input terminal.',
        'The sensor operates, but the interrupted signal conductor prevents current from reaching the PLC input.'],

    ['common',
        'Open PLC input common',
        'Measure between the PLC input and its common terminal.',
        'The input current path is interrupted at the common conductor.'],

    ['input',
        'Failed PLC input channel',
        'Compare input-to-common voltage with the PLC input indication.',
        'The correct electrical signal reaches the input, but the simulated input channel fails to register it.']

];


// =========================================
// Sensor Electrical Simulation Engine
// =========================================

function etsSnModel(type, fault, target) {

    const supply =
        fault === 'supply' ? 0 : 24;

    const pnp = type === 'PNP';

    const brown =
        fault === 'brown' ? 0 : supply;

    const blue =
        fault === 'blue' ? supply : 0;

    const powered = brown - blue === 24;

    const led = powered && (
        fault === 'stuckOn' ||
        (target && fault !== 'stuckOff')
    );

    const active = pnp ? supply : 0;

    const reference = pnp ? 0 : supply;

    const signalOK = fault !== 'signal';

    const commonOK = fault !== 'common';

    const output = led
        ? active
        : signalOK && commonOK
            ? reference
            : null;

    const input = signalOK
        ? output
        : commonOK
            ? reference
            : null;

    const common = commonOK
        ? reference
        : led && signalOK
            ? active
            : null;

    const bit =
        led &&
        signalOK &&
        commonOK &&
        fault !== 'input';

    return {

        v: [
            0,
            supply,
            brown,
            blue,
            output,
            input,
            common
        ],

        led,
        bit,
        powered

    };
}


// =========================================
// Sensor Schematic
// =========================================

function etsSnSchematic() {

    return `

        <svg viewBox="0 0 680 340"
            xmlns="http://www.w3.org/2000/svg"
            role="img"
            aria-label="Proximity sensor and PLC input circuit">

            <!-- Power supply -->

            <rect x="20" y="70"
                width="140" height="170"
                rx="8"
                fill="#172435"
                stroke="#94a3b8"/>

            <g fill="#38bdf8"
                font-size="14"
                text-anchor="middle">

                <text x="90" y="135">
                    POWER SUPPLY
                </text>

                <text x="90" y="155">
                    24 VDC
                </text>

            </g>

            <text x="145" y="91"
                fill="#f87171"
                font-size="12"
                text-anchor="end">+</text>

            <text x="145" y="214"
                fill="#93c5fd"
                font-size="12"
                text-anchor="end">0V</text>

            <!-- Proximity sensor -->

            <rect x="245" y="70"
                width="150" height="170"
                rx="8"
                fill="#172435"
                stroke="#94a3b8"/>

            <text x="320" y="124"
                text-anchor="middle"
                fill="#38bdf8"
                font-size="15">
                PROX SENSOR
            </text>

            <text id="etsSnTypeLabel"
                x="320" y="145"
                text-anchor="middle"
                fill="#cbd5e1"
                font-size="12">
                PNP - NO
            </text>

            <!-- Movable target -->

            <rect id="etsSnTargetGraphic"
                x="420" y="20"
                width="75" height="28"
                rx="4"
                fill="#94a3b8"
                stroke="#cbd5e1"/>

            <text id="etsSnTargetLabel"
                x="457" y="38"
                text-anchor="middle"
                fill="#111827"
                font-size="11">
                TARGET
            </text>

            <path d="M320 70 V48"
                stroke="#38bdf8"
                stroke-width="2"
                stroke-dasharray="4 4"/>

            <!-- Sensor brown and blue conductors -->

            <path d="M160 95 H245"
                stroke="#b77945"
                stroke-width="3"/>

            <path d="M160 220 H245"
                stroke="#60a5fa"
                stroke-width="3"/>

            <text x="202" y="82"
                text-anchor="middle"
                fill="#d6a77a"
                font-size="11">BROWN</text>

            <text x="202" y="207"
                text-anchor="middle"
                fill="#93c5fd"
                font-size="11">BLUE</text>

            <!-- Sensor output indicator -->

            <circle id="etsSnSensorLamp"
                cx="320" cy="174"
                r="8"
                fill="#64748b"/>

            <text x="320" y="198"
                text-anchor="middle"
                fill="#cbd5e1"
                font-size="11">
                OUTPUT LED
            </text>

            <!-- PLC input module -->

            <rect x="510" y="70"
                width="150" height="170"
                rx="8"
                fill="#172435"
                stroke="#94a3b8"/>

            <text x="585" y="97"
                text-anchor="middle"
                fill="#38bdf8"
                font-size="15">
                PLC INPUT
            </text>

            <text id="etsSnInputType"
                x="585" y="118"
                text-anchor="middle"
                fill="#94a3b8"
                font-size="11">
                SINKING
            </text>

            <text x="525" y="146"
                fill="#cbd5e1"
                font-size="11">IN 0</text>

            <circle id="etsSnPLCLamp"
                cx="585" cy="172"
                r="8"
                fill="#64748b"/>

            <text x="585" y="196"
                text-anchor="middle"
                fill="#cbd5e1"
                font-size="11">
                INPUT STATUS
            </text>

            <text x="585" y="224"
                text-anchor="middle"
                fill="#cbd5e1"
                font-size="11">COM</text>

            <!-- Black signal conductor -->

            <path d="M395 155 H510"
                stroke="#cbd5e1"
                stroke-width="3"/>

            <text x="452" y="140"
                text-anchor="middle"
                fill="#94a3b8"
                font-size="11">
                BLACK
            </text>

            <!-- Common connection -->

            <path id="etsSnCommonWire"
                d="M90 240 V280 H585 V240"
                fill="none"
                stroke="#60a5fa"
                stroke-width="3"/>

            <text id="etsSnCommonLabel"
                x="337" y="270"
                text-anchor="middle"
                fill="#93c5fd"
                font-size="12">
                PLC COMMON FEED: 0 V
            </text>

            <!-- Meter test points -->

            ${[
                [170, 220, 'TP0'],
                [170, 95, 'TP1'],
                [235, 95, 'TP2'],
                [235, 220, 'TP3'],
                [405, 155, 'TP4'],
                [500, 155, 'TP5'],
                [585, 250, 'TP6']
            ].map(([x, y, name]) => `

                <circle cx="${x}" cy="${y}"
                    r="5"
                    fill="#fbbf24"
                    stroke="#111827"
                    stroke-width="1.5"/>

                <text x="${x}" y="${y + 20}"
                    text-anchor="middle"
                    font-size="11"
                    fill="#fbbf24">
                    ${name}
                </text>

            `).join('')}

            <text x="340" y="322"
                text-anchor="middle"
                fill="#94a3b8"
                font-size="12">
                Reference wiring - hidden faults are not shown
            </text>

        </svg>
    `;
}


// =========================================
// Sensor Simulator HTML
// =========================================

function electricalSensorSimulatorHTML() {

    const options = ETS_SN_POINTS.map(
        (name, i) =>
            `<option value="${i}">${name}</option>`
    ).join('');

    return `

        <div id="electricalSensorSimulator">

            <div class="subpanel">
                <h3>PLC Sensor Troubleshooting</h3>

                <p class="footNote">
                    Investigate a hidden sensor or
                    PLC input circuit fault.
                </p>
            </div>

            <div class="etSafety">
                <strong>VIRTUAL TRAINING ONLY</strong>

                <p>
                    All readings are simulated.
                    Follow approved electrical safe-work
                    procedures and LOTO requirements
                    when servicing real equipment.
                </p>
            </div>

            <div class="etsPanel">

                <div class="etsGrid">

                    <div>
                        <label>Sensor Configuration</label>

                        <select id="etsSnType">
                            <option value="PNP">
                                PNP - Normally Open
                            </option>

                            <option value="NPN">
                                NPN - Normally Open
                            </option>
                        </select>
                    </div>

                    <div>
                        <label>Difficulty</label>

                        <select id="etsSnMode">
                            <option value="guided">
                                Guided
                            </option>

                            <option value="challenge">
                                Challenge
                            </option>
                        </select>
                    </div>

                </div>

                <label>Training Score</label>

                <div id="etsSnScore"
                    class="etsScore">100</div>

                <button type="button"
                    id="etsSnNew">
                    New Fault Scenario
                </button>

                <div class="etsNotice">
                    <strong>Service Call:</strong>

                    <p>
                        The proximity sensor circuit is
                        not responding correctly.
                        Find the hidden fault.
                    </p>
                </div>

            </div>

            <div class="etsPanel">

                <h4>Sensor Circuit</h4>

                <div class="etsGraphic">
                    ${etsSnSchematic()}
                </div>

                <button type="button"
                    id="etsSnTarget"
                    class="etsGreen">
                    Move Target Into Range
                </button>

                <div class="etsGrid">

                    <div id="etsSnSensorStatus"
                        class="etsMachine">
                        SENSOR OFF
                    </div>

                    <div id="etsSnPLCStatus"
                        class="etsMachine">
                        PLC INPUT OFF
                    </div>

                </div>

                <div id="etsSnWiringNote"
                    class="etsSmall">
                </div>

            </div>

            <!-- Virtual multimeter -->

            <div class="etsPanel">

                <h4>Digital Multimeter</h4>

                <div class="etsMeter">

                    <div class="etsMeterBrand">
                        MTT DIGITAL MULTIMETER
                    </div>

                    <div id="etsSnDisplay"
                        class="etsMeterDisplay"
                        aria-live="polite">
                        ----
                    </div>

                    <div class="etsMeterMode">
                        DC VOLTAGE
                    </div>

                    <div class="etsMeterPorts">

                        <div class="etsPort">
                            <span class="etsBlackPort"></span>
                            COM
                        </div>

                        <div class="etsPort">
                            <span class="etsRedPort"></span>
                            V
                        </div>

                    </div>

                </div>

                <div class="etsGrid">

                    <div>
                        <label class="etsRedText">
                            Red Probe (+)
                        </label>

                        <select id="etsSnRed">
                            ${options}
                        </select>
                    </div>

                    <div>
                        <label>Black Probe (COM)</label>

                        <select id="etsSnBlack">
                            ${options}
                        </select>
                    </div>

                </div>

                <button type="button"
                    id="etsSnMeasure">
                    Take Measurement
                </button>

                <div id="etsSnMeterNote"
                    class="etsSmall">
                </div>

            </div>

            <details class="etsPanel" open>

                <summary>Measurement History</summary>

                <div id="etsSnHistory"
                    class="etsHistory">
                </div>

            </details>

            <div class="etsPanel">

                <h4>Identify the Fault</h4>

                <button type="button"
                    id="etsSnHint">
                    Request Diagnostic Hint
                </button>

                <div id="etsSnHintText"
                    class="etsSmall">
                </div>

                <label>Suspected Fault</label>

                <select id="etsSnDiagnosis">

                    <option value="">
                        Select a fault...
                    </option>

                    ${ETS_SN_FAULTS.map(f => `
                        <option value="${f[0]}">
                            ${f[1]}
                        </option>
                    `).join('')}

                </select>

                <button type="button"
                    id="etsSnSubmit">
                    Submit Diagnosis
                </button>

                <div id="etsSnResult"
                    aria-live="polite">
                </div>

            </div>

        </div>
    `;
}


// =========================================
// Sensor Simulator Initialization
// =========================================

function electricalSensorSimulatorInit() {

    const root = document.getElementById(
        'electricalSensorSimulator'
    );

    if (!root || root.dataset.initialized) return;

    root.dataset.initialized = 'true';

    const q = id =>
        root.querySelector('#' + id);

    let state;


    function clearMeter() {

        q('etsSnDisplay').textContent = '----';

        q('etsSnMeterNote').textContent =
            'Select two test points and measure.';
    }


    function render() {

        const model = etsSnModel(
            state.type,
            state.fault,
            state.target
        );

        const pnp = state.type === 'PNP';

        q('etsSnTypeLabel').textContent =
            state.type + ' - NO';

        q('etsSnInputType').textContent =
            pnp ? 'SINKING' : 'SOURCING';

        q('etsSnCommonLabel').textContent =
            pnp
                ? 'PLC COMMON FEED: 0 V'
                : 'PLC COMMON FEED: +24 V';

        q('etsSnCommonWire').setAttribute(
            'stroke',
            pnp ? '#60a5fa' : '#ef4444'
        );

        q('etsSnCommonLabel').setAttribute(
            'fill',
            pnp ? '#93c5fd' : '#f87171'
        );

        q('etsSnTargetGraphic').setAttribute(
            'x',
            state.target ? '283' : '420'
        );

        q('etsSnTargetLabel').setAttribute(
            'x',
            state.target ? '320' : '457'
        );

        q('etsSnTarget').textContent =
            state.target
                ? 'Remove Target'
                : 'Move Target Into Range';

        q('etsSnTarget').setAttribute(
            'aria-pressed',
            String(state.target)
        );

        q('etsSnSensorLamp').setAttribute(
            'fill',
            model.led ? '#4ade80' : '#64748b'
        );

        q('etsSnPLCLamp').setAttribute(
            'fill',
            model.bit ? '#4ade80' : '#64748b'
        );

        q('etsSnSensorStatus').textContent =
            model.led ? 'SENSOR ON' : 'SENSOR OFF';

        q('etsSnPLCStatus').textContent =
            model.bit ? 'PLC INPUT ON' : 'PLC INPUT OFF';

        q('etsSnSensorStatus').classList.toggle(
            'etsRunning',
            model.led
        );

        q('etsSnPLCStatus').classList.toggle(
            'etsRunning',
            model.bit
        );

        q('etsSnWiringNote').textContent =
            pnp
                ? 'PNP sources positive voltage when active. PLC common connects to 0V.'
                : 'NPN sinks current toward 0V when active. PLC common connects to +24V.';

        q('etsSnScore').textContent = state.score;

        q('etsSnHint').disabled =
            state.hintUsed ||
            state.solved ||
            state.mode === 'challenge';

        q('etsSnSubmit').disabled = state.solved;

        q('etsSnDiagnosis').disabled = state.solved;

        q('etsSnHistory').innerHTML =
            state.history.length

                ? state.history.map(h => `

                    <div class="etsHistoryRow">

                        <div>
                            TP${h.red} to TP${h.black}

                            <small>
                                Target:
                                ${h.target ? 'Present' : 'Absent'}
                            </small>
                        </div>

                        <strong>${h.reading}</strong>

                    </div>

                `).join('')

                : 'No measurements recorded.';
    }


    function newScenario() {

        const previous = state
            ? state.fault
            : null;

        const available = ETS_SN_FAULTS.filter(
            f => f[0] !== previous
        );

        const selected = available[
            Math.floor(Math.random() * available.length)
        ];

        state = {

            type: q('etsSnType').value,
            mode: q('etsSnMode').value,

            fault: selected[0],

            target: false,

            score: 100,

            solved: false,
            hintUsed: false,

            history: []

        };

        q('etsSnRed').value = '1';
        q('etsSnBlack').value = '0';

        q('etsSnDiagnosis').value = '';

        q('etsSnResult').innerHTML = '';

        q('etsSnHintText').textContent =
            state.mode === 'challenge'
                ? 'Hints unavailable in challenge mode.'
                : 'Hints cost 15 points.';

        clearMeter();
        render();
    }


    // Move or remove target

    q('etsSnTarget').addEventListener(
        'click',
        () => {

            state.target = !state.target;

            clearMeter();
            render();
        }
    );


    // Take voltage measurement

    q('etsSnMeasure').addEventListener(
        'click',
        () => {

            const red =
                Number(q('etsSnRed').value);

            const black =
                Number(q('etsSnBlack').value);

            const model = etsSnModel(
                state.type,
                state.fault,
                state.target
            );

            const a = model.v[red];
            const b = model.v[black];

            const sameSignalConductor =
                state.fault !== 'signal' &&
                (
                    (red === 4 && black === 5) ||
                    (red === 5 && black === 4)
                );

            const voltage =
                red === black || sameSignalConductor
                    ? 0
                    : a === null || b === null
                        ? null
                        : a - b;

            const reading =
                voltage === null
                    ? 'FLOAT'
                    : voltage.toFixed(1) + ' V';

            q('etsSnDisplay').textContent =
                reading;

            q('etsSnMeterNote').textContent =
                voltage === null
                    ? 'Indeterminate floating voltage in this model.'
                    : 'Simulated red-to-black DC voltage.';

            state.history.unshift({

                red,
                black,
                reading,

                target: state.target

            });

            state.history =
                state.history.slice(0, 30);

            render();
        }
    );


    // Probe changes

    q('etsSnRed').addEventListener(
        'change',
        clearMeter
    );

    q('etsSnBlack').addEventListener(
        'change',
        clearMeter
    );


    // Diagnostic hints

    q('etsSnHint').addEventListener(
        'click',
        () => {

            if (
                state.hintUsed ||
                state.solved ||
                state.mode === 'challenge'
            ) return;

            const fault = ETS_SN_FAULTS.find(
                f => f[0] === state.fault
            );

            state.hintUsed = true;

            state.score = Math.max(
                0,
                state.score - 15
            );

            q('etsSnHintText').textContent =
                fault[2];

            render();
        }
    );


    // Submit fault diagnosis

    q('etsSnSubmit').addEventListener(
        'click',
        () => {

            if (state.solved) return;

            const selected =
                q('etsSnDiagnosis').value;

            if (!selected) {

                q('etsSnResult').innerHTML = `
                    <div class="etsNotice">
                        Select a suspected fault first.
                    </div>
                `;

                return;
            }

            if (selected === state.fault) {

                state.solved = true;

                const fault = ETS_SN_FAULTS.find(
                    f => f[0] === state.fault
                );

                q('etsSnResult').innerHTML = `

                    <div class="etsSuccess">

                        <strong>CORRECT DIAGNOSIS</strong>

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

                q('etsSnResult').innerHTML = `

                    <div class="etsFailure">

                        <strong>INCORRECT DIAGNOSIS</strong>

                        <p>
                            Continue tracing the circuit
                            and checking the readings.
                        </p>

                        <p>Score penalty: 25 points.</p>

                    </div>

                `;
            }

            render();
        }
    );


    q('etsSnNew').addEventListener(
        'click',
        newScenario
    );

    q('etsSnType').addEventListener(
        'change',
        newScenario
    );

    q('etsSnMode').addEventListener(
        'change',
        newScenario
    );

    newScenario();
}


// =========================================
// Multi-Circuit Simulator Container
// =========================================

function electricalTrainingHTML() {

    return `

        <div id="electricalTraining"
            style="display:grid;gap:14px;min-width:0">

            <div class="etsPanel">

                <h4>Electrical Training Bench</h4>

                <label for="etsCircuitSelect">
                    Select Training Circuit
                </label>

                <select id="etsCircuitSelect">

                    <option value="motor">
                        Three-Wire Motor Starter
                    </option>

                    <option value="reversing">
                        Forward / Reverse Motor Starter
                    </option>
                    
                    <option value="vfd">
                        Variable Frequency Drive Starter
                    </option>

                    <option value="sensor">
                        PLC Proximity Sensor Circuit
                    </option>
                    
                    <option value="analog">
                        4-20 mA Current Loop
                    </option>

                    <option value="heater">
                        SSR Heating Circuit
                    </option>

                </select>

                <p class="etsSmall">
                    Changing circuits starts a new scenario.
                </p>

            </div>

            <div id="etsCircuitHost"
                style="min-width:0">
            </div>

        </div>
    `;
}


function electricalTrainingInit() {

    const selector = document.getElementById(
        'etsCircuitSelect'
    );

    const host = document.getElementById(
        'etsCircuitHost'
    );

    if (!selector || !host) return;

    function loadCircuit() {

        if (selector.value === 'sensor') {

            host.innerHTML =
                electricalSensorSimulatorHTML();

            electricalSensorSimulatorInit();
            
        } else if (selector.value === 'analog') {

            host.innerHTML =
                electricalAnalogSimulatorHTML();

            electricalAnalogSimulatorInit();

        } else if (selector.value === 'heater') {

            host.innerHTML =
                electricalHeaterSimulatorHTML();

            electricalHeaterSimulatorInit();

        } else if (selector.value === 'reversing') {

            host.innerHTML =
               electricalReversingSimulatorHTML();

            electricalReversingSimulatorInit();

        } else if (selector.value === 'vfd') {

            host.innerHTML =
               electricalVFDSimulatorHTML();

            electricalVFDSimulatorInit();
         
            } else {

            host.innerHTML =
                electricalSimulatorHTML();

            electricalSimulatorInit();
        }
    }

    selector.addEventListener(
        'change',
        loadCircuit
    );

    loadCircuit();
}
