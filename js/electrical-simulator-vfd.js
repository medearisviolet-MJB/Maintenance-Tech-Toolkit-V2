
// =========================================
// MTT V2 - VFD Control Circuit Simulator
// =========================================

const ETS_VFD_FAULTS = [

    [
        'power',
        'Missing drive power',
        'Check the drive display and terminal 11 control voltage.',
        'The drive is not receiving its operating power.'
    ],

    [
        'stop',
        'Open STOP circuit',
        'Measure terminal 01 relative to digital common 04.',
        'The open STOP circuit prevents the drive from accepting a run command.'
    ],

    [
        'runWire',
        'Open PLC run conductor',
        'Compare the PLC run command with terminal 02 voltage.',
        'The PLC issues a run command, but the signal does not reach the drive.'
    ],

    [
        'startSource',
        'Incorrect start source',
        'Compare the configured start source with the requested operating mode.',
        'The drive is configured for keypad operation instead of terminal control.'
    ],

    [
        'speedSource',
        'Incorrect speed reference',
        'Compare the configured speed source with the analog command.',
        'The drive uses its keypad frequency instead of the analog reference.'
    ],

    [
        'loop',
        'Open 4-20 mA reference loop',
        'Measure the analog reference current.',
        'The interrupted current loop prevents the drive from receiving a valid analog reference.'
    ],

    [
        'maxHz',
        'Incorrect maximum frequency',
        'Request 60 Hz and inspect the configured maximum frequency.',
        'The maximum frequency is incorrectly limited to 30 Hz.'
    ],

    [
        'trip',
        'Active drive fault',
        'Review the drive status before troubleshooting the run circuit.',
        'An active simulated drive fault prevents motor operation. Investigate the underlying cause before resetting a real drive.'
    ]

];

const ETS_VFD_POINTS = [
    ['04', '04 - Digital Common'],
    ['11', '11 - 24 VDC Supply'],
    ['01', '01 - STOP Input'],
    ['02', '02 - RUN Forward Input']
];


// =========================================
// VFD Simulation Engine
// =========================================

function etsVfdModel(s) {

    const powered =
        s.fault !== 'power';

    const stopOK =
        powered &&
        !s.stop &&
        s.fault !== 'stop';

    const plcRun =
        s.mode === 'remote' && s.run;

    const di =
        powered &&
        plcRun &&
        s.fault !== 'runWire';

    const startSource =
        s.mode === 'local' ||
        s.fault === 'startSource'
            ? 'keypad'
            : 'terminals';

    const speedSource =
        s.mode === 'local' ||
        s.fault === 'speedSource'
            ? 'keypad'
            : 'analog';

    const ma =
        s.fault === 'loop'
            ? 0
            : 4 + 16 * s.remoteHz / 60;

    const maxHz =
        s.fault === 'maxHz' ? 30 : 60;

    const referenceOK =
        speedSource === 'keypad' ||
        ma >= 4;

    const reference =
        speedSource === 'keypad'
            ? s.localHz
            : Math.max(
                0,
                (ma - 4) * 60 / 16
            );

    const requested =
        startSource === 'keypad'
            ? s.mode === 'local' && s.run
            : di;

    const trip =
        powered &&
        s.fault === 'trip';

    const enabled =
        powered &&
        stopOK &&
        !trip &&
        requested &&
        referenceOK;

    return {

        powered,
        stopOK,
        plcRun,
        di,
        startSource,
        speedSource,
        ma,
        maxHz,
        referenceOK,
        reference,
        requested,
        trip,
        enabled,

        target: enabled
            ? Math.min(reference, maxHz)
            : 0

    };
}


// =========================================
// Acceleration / Deceleration Model
// =========================================

function etsVfdAdvance(s, seconds) {

    const m = etsVfdModel(s);

    if (!m.powered || m.trip) {

        s.hz = 0;
        return;
    }

    // Five-second nominal ramp from 0 to 60 Hz

    const delta = m.target - s.hz;

    s.hz += Math.sign(delta) *
        Math.min(
            Math.abs(delta),
            seconds * 12
        );
}


// =========================================
// Functional Circuit Diagram
// =========================================

function etsVfdSchematic() {

    return `

        <svg viewBox="0 0 720 410"
            xmlns="http://www.w3.org/2000/svg"
            role="img"
            aria-label="VFD control circuit">

            <!-- PLC -->

            <rect x="20" y="70"
                width="165" height="225"
                rx="8"
                fill="#172435"
                stroke="#94a3b8"
                stroke-width="2"/>

            <text x="102" y="96"
                text-anchor="middle"
                fill="#38bdf8"
                font-size="17">
                PLC
            </text>

            <text x="102" y="123"
                text-anchor="middle"
                fill="#cbd5e1"
                font-size="12">
                RUN COMMAND
            </text>

            <circle id="etsVfdPLCLamp"
                cx="102" cy="148"
                r="9"
                fill="#64748b"/>

            <text x="102" y="201"
                text-anchor="middle"
                fill="#cbd5e1"
                font-size="12">
                ANALOG OUTPUT
            </text>

            <text x="102" y="225"
                text-anchor="middle"
                fill="#94a3b8"
                font-size="12">
                4-20 mA
            </text>

            <!-- VFD -->

            <rect x="345" y="45"
                width="195" height="290"
                rx="8"
                fill="#334155"
                stroke="#94a3b8"
                stroke-width="2"/>

            <text x="442" y="70"
                text-anchor="middle"
                fill="#38bdf8"
                font-size="16">
                VFD
            </text>

            <rect x="370" y="85"
                width="145" height="40"
                rx="4"
                fill="#111827"/>

            <text id="etsVfdSvgHz"
                x="442" y="113"
                text-anchor="middle"
                fill="#4ade80"
                font-size="22"
                font-family="monospace">
                0.00 Hz
            </text>

            <!-- RUN signal -->

            <path d="M185 148 H345"
                stroke="#38bdf8"
                stroke-width="3"
                fill="none"/>

            <text x="260" y="135"
                text-anchor="middle"
                fill="#38bdf8"
                font-size="11">
                RUN SIGNAL
            </text>

            <circle id="etsVfdDILamp"
                cx="358" cy="148"
                r="5"
                fill="#64748b"/>

            <text x="375" y="152"
                fill="#cbd5e1"
                font-size="12">
                02 RUN FWD
            </text>

            <!-- Digital common -->

            <path d="M185 177 H345"
                stroke="#60a5fa"
                stroke-width="2.5"/>

            <text x="375" y="181"
                fill="#cbd5e1"
                font-size="12">
                04 DIG COM
            </text>

            <!-- Analog signal -->

            <path d="M185 220 H345"
                stroke="#4ade80"
                stroke-width="3"/>

            <path d="M185 250 H345"
                stroke="#60a5fa"
                stroke-width="2.5"/>

            <text x="375" y="224"
                fill="#cbd5e1"
                font-size="12">
                15 ANALOG IN
            </text>

            <text x="375" y="254"
                fill="#cbd5e1"
                font-size="12">
                14 ANALOG COM
            </text>

            <!-- STOP permissive -->

            <text x="375" y="286"
                fill="#cbd5e1"
                font-size="12">
                01 STOP
            </text>

            <text x="375" y="314"
                fill="#cbd5e1"
                font-size="12">
                11 +24 VDC
            </text>

            <path d="M345 282 H240
                     M345 310 H240"
                fill="none"
                stroke="#cbd5e1"
                stroke-width="2.5"/>

            <circle cx="240" cy="282"
                r="4" fill="#cbd5e1"/>

            <circle cx="240" cy="310"
                r="4" fill="#cbd5e1"/>

            <path d="M240 282 V310"
                stroke="#cbd5e1"
                stroke-width="2.5"/>

            <text x="225" y="298"
                text-anchor="end"
                fill="#f87171"
                font-size="12">
                STOP NC
            </text>

            <!-- Power input -->

            <path d="M442 15 V45"
                stroke="#f59e0b"
                stroke-width="4"/>

            <text x="460" y="28"
                fill="#fbbf24"
                font-size="11">
                AC SUPPLY
            </text>

            <!-- Three-phase motor output -->

            ${[170, 180, 190].map(y => `
                <path d="M540 ${y} H590"
                    stroke="#94a3b8"
                    stroke-width="2.5"/>
            `).join('')}

            <text x="565" y="155"
                text-anchor="middle"
                fill="#94a3b8"
                font-size="10">
                U V W
            </text>

            <!-- Motor housing -->

            <rect x="590" y="130"
                width="110" height="100"
                rx="12"
                fill="#334155"
                stroke="#94a3b8"
                stroke-width="2"/>

            <circle cx="645" cy="180"
                r="40"
                fill="#111827"
                stroke="#94a3b8"
                stroke-width="3"/>

            <!-- Rotating motor graphic -->

            <g id="etsVfdRotor">

                <circle cx="645" cy="180"
                    r="29"
                    fill="#172435"
                    stroke="#64748b"/>

                ${[0,60,120,180,240,300]
                    .map(a => `

                        <path d="M645 180 V155"
                            transform="rotate(
                                ${a} 645 180
                            )"
                            stroke="#38bdf8"
                            stroke-width="5"
                            stroke-linecap="round"/>

                    `).join('')}

                <circle cx="645" cy="180"
                    r="7"
                    fill="#94a3b8"/>

            </g>

            <text x="645" y="250"
                text-anchor="middle"
                fill="#cbd5e1"
                font-size="12">
                3-PHASE MOTOR
            </text>

            <text id="etsVfdSvgRPM"
                x="645" y="273"
                text-anchor="middle"
                fill="#38bdf8"
                font-size="15">
                0 RPM*
            </text>

            <text x="360" y="365"
                text-anchor="middle"
                fill="#94a3b8"
                font-size="12">
                Functional reference - hidden faults not shown
            </text>

            <text x="360" y="388"
                text-anchor="middle"
                fill="#94a3b8"
                font-size="11">
                *Synchronous speed estimate for a 4-pole motor
            </text>

        </svg>
    `;
}


// =========================================
// Simulator HTML
// =========================================

function electricalVfdSimulatorHTML() {

    const points = ETS_VFD_POINTS.map(
        ([id, label]) => `
            <option value="${id}">
                ${label}
            </option>
        `
    ).join('');

    return `

        <div id="electricalVfdSimulator"
            style="display:grid;gap:14px;min-width:0">

            <div class="subpanel">

                <h3>VFD Control Circuit Simulator</h3>

                <p class="footNote">
                    Diagnose run commands, drive parameters
                    and analog speed reference faults.
                </p>

            </div>

            <div class="etSafety">

                <strong>VIRTUAL TRAINING ONLY</strong>

                <p>
                    All measurements and commands are
                    simulated. A stopped VFD can retain
                    hazardous voltage. Follow approved
                    LOTO and drive discharge verification
                    procedures when servicing equipment.
                </p>

            </div>

            <!-- Scenario controls -->

            <div class="etsPanel">

                <div class="etsGrid">

                    <div>

                        <label>Difficulty</label>

                        <select id="etsVfdDifficulty">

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

                        <div id="etsVfdScore"
                            class="etsScore">100</div>

                    </div>

                </div>

                <button type="button"
                    id="etsVfdNew">
                    New Fault Scenario
                </button>

                <div class="etsNotice">

                    <strong>Service Call:</strong>

                    <p>
                        A variable frequency drive is not
                        operating correctly under remote
                        control. Find the hidden fault.
                    </p>

                </div>

            </div>

            <!-- Virtual VFD keypad -->

            <div class="etsPanel">

                <h4>Virtual VFD Keypad</h4>

                <div class="etsVfdKeypad">

                    <div class="etsVfdBrand">
                        MTT AC DRIVE
                    </div>

                    <div class="etsVfdScreen">

                        <div id="etsVfdDisplay">
                            0.00 Hz
                        </div>

                        <small id="etsVfdScreenStatus">
                            STOPPED
                        </small>

                    </div>

                    <div class="etsGrid">

                        <div>
                            <label>RUN</label>

                            <div id="etsVfdRunLED"
                                class="etsVfdLED">
                            </div>
                        </div>

                        <div>
                            <label>FAULT</label>

                            <div id="etsVfdFaultLED"
                                class="etsVfdLED">
                            </div>
                        </div>

                    </div>

                    <div class="etsGrid">

                        <button type="button"
                            id="etsVfdLocalStart"
                            class="etsGreen">
                            START
                        </button>

                        <button type="button"
                            id="etsVfdLocalStop"
                            class="etsRed">
                            STOP
                        </button>

                    </div>

                    <div class="etsGrid">

                        <button type="button"
                            data-vfd-local="-5">
                            ▼ Speed
                        </button>

                        <button type="button"
                            data-vfd-local="5">
                            ▲ Speed
                        </button>

                    </div>

                </div>

                <label>Requested Operating Mode</label>

                <select id="etsVfdMode">

                    <option value="remote">
                        Remote - PLC Control
                    </option>

                    <option value="local">
                        Local - Keypad Control
                    </option>

                </select>

                <p class="etsSmall">
                    Changing operating mode clears the
                    existing run request.
                </p>

                <div class="etsGrid">

                    <div>

                        <label>Keypad Reference</label>

                        <div id="etsVfdLocalHz"
                            class="etsMachine">
                            15 Hz
                        </div>

                    </div>

                    <div>

                        <label>Output Frequency</label>

                        <div id="etsVfdOutput"
                            class="etsMachine">
                            0 Hz
                        </div>

                    </div>

                </div>

            </div>

            <!-- Remote PLC controls -->

            <div class="etsPanel">

                <h4>PLC Remote Control Station</h4>

                <button type="button"
                    id="etsVfdRemoteRun"
                    class="etsGreen">
                    Issue PLC RUN Command
                </button>

                <button type="button"
                    id="etsVfdStopCircuit"
                    class="etsRed">
                    Press External STOP
                </button>

                <label for="etsVfdRemoteHz">

                    PLC Speed Command:

                    <strong id="etsVfdRemoteValue">
                        30 Hz
                    </strong>

                </label>

                <input type="range"
                    id="etsVfdRemoteHz"
                    min="0"
                    max="60"
                    step="1"
                    value="30"
                    style="width:100%;accent-color:#38bdf8">

                <div class="etsGrid">

                    ${[0,15,30,60].map(hz => `

                        <button type="button"
                            data-vfd-speed="${hz}">
                            ${hz} Hz
                        </button>

                    `).join('')}

                </div>

                <div class="etsGrid">

                    <button type="button"
                        data-vfd-time="1">
                        Advance 1 sec
                    </button>

                    <button type="button"
                        data-vfd-time="5">
                        Advance 5 sec
                    </button>

                </div>

                <p class="etsSmall">
                    Simulated frequency ramps at 12 Hz
                    per second. Advance time to observe
                    acceleration and deceleration.
                </p>

            </div>

            <!-- Drive monitoring -->

            <div class="etsPanel">

                <h4>Drive Diagnostic Monitor</h4>

                <div class="etsGrid">

                    ${[
                        ['etsVfdPLCStatus','PLC RUN Command'],
                        ['etsVfdDIStatus','Terminal 02 Input'],
                        ['etsVfdStopStatus','Terminal 01'],
                        ['etsVfdDriveStatus','Drive Status'],
                        ['etsVfdStartSource','Start Source'],
                        ['etsVfdSpeedSource','Speed Reference'],
                        ['etsVfdMaximum','Maximum Frequency'],
                        ['etsVfdCommandHz','Commanded Frequency']
                    ].map(([id,label]) => `

                        <div>

                            <label>${label}</label>

                            <div id="${id}"
                                class="etsMachine"
                                style="font-size:12px">
                                ---
                            </div>

                        </div>

                    `).join('')}

                </div>

                <p class="etsSmall">
                    Source and frequency settings are
                    read-only diagnostic values.
                </p>

            </div>

            <!-- Schematic and animated motor -->

            <div class="etsPanel">

                <h4>VFD Control Schematic</h4>

                <div class="etsGraphic">
                    ${etsVfdSchematic()}
                </div>

                <p class="etsSmall">
                    Functional illustration using selected
                    PowerFlex 525 terminal designations.
                    Not an installation wiring drawing.
                </p>

            </div>

            <!-- Virtual multimeter -->

            <div class="etsPanel">

                <h4>Digital Multimeter</h4>

                <div class="etsMeter">

                    <div class="etsMeterBrand">
                        MTT DIGITAL MULTIMETER
                    </div>

                    <div id="etsVfdMeter"
                        class="etsMeterDisplay"
                        aria-live="polite">
                        ----
                    </div>

                    <div id="etsVfdMeterMode"
                        class="etsMeterMode">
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
                            <span id="etsVfdMeterPort">
                                V
                            </span>
                        </div>

                    </div>

                </div>

                <label>Measurement Function</label>

                <select id="etsVfdFunction">

                    <option value="voltage">
                        DC Control Voltage
                    </option>

                    <option value="current">
                        Simulated Analog Loop Current
                    </option>

                </select>

                <div id="etsVfdProbes"
                    class="etsGrid">

                    <div>

                        <label class="etsRedText">
                            Red Probe
                        </label>

                        <select id="etsVfdRed">
                            ${points}
                        </select>

                    </div>

                    <div>

                        <label>Black Probe</label>

                        <select id="etsVfdBlack">
                            ${points}
                        </select>

                    </div>

                </div>

                <button type="button"
                    id="etsVfdMeasure">
                    Take Measurement
                </button>

                <p id="etsVfdMeterNote"
                    class="etsSmall">
                </p>

            </div>

            <!-- Measurement history -->

            <details class="etsPanel" open>

                <summary>Measurement History</summary>

                <div id="etsVfdHistory"
                    class="etsHistory">
                </div>

            </details>

            <!-- Fault diagnosis -->

            <div class="etsPanel">

                <h4>Identify the Fault</h4>

                <button type="button"
                    id="etsVfdHint">
                    Request Diagnostic Hint
                </button>

                <p id="etsVfdHintText"
                    class="etsSmall">
                </p>

                <label>Suspected Fault</label>

                <select id="etsVfdDiagnosis">

                    <option value="">
                        Select a fault...
                    </option>

                    ${ETS_VFD_FAULTS.map(f => `

                        <option value="${f[0]}">
                            ${f[1]}
                        </option>

                    `).join('')}

                </select>

                <button type="button"
                    id="etsVfdSubmit">
                    Submit Diagnosis
                </button>

                <div id="etsVfdResult"
                    aria-live="polite">
                </div>

            </div>

        </div>
    `;
}


// =========================================
// Simulator Initialization
// =========================================

function electricalVfdSimulatorInit() {

    const root = document.getElementById(
        'electricalVfdSimulator'
    );

    if (!root || root.dataset.initialized) return;

    root.dataset.initialized = 'true';

    const q = id =>
        root.querySelector('#' + id);

    let state;


    function clearMeter() {

        q('etsVfdMeter').textContent = '----';

        q('etsVfdMeterNote').textContent =
            q('etsVfdFunction').value === 'current'

                ? 'Virtual series-current measurement of the analog reference loop.'

                : 'Select two digital control terminals.';
    }


    function updateMeterMode() {

        const current =
            q('etsVfdFunction').value === 'current';

        q('etsVfdMeterMode').textContent =
            current ? 'DC MILLIAMPS' : 'DC VOLTAGE';

        q('etsVfdMeterPort').textContent =
            current ? 'mA' : 'V';

        q('etsVfdProbes').style.display =
            current ? 'none' : 'grid';

        clearMeter();
    }


    function status(id, text, active = false) {

        q(id).textContent = text;

        q(id).classList.toggle(
            'etsRunning',
            active
        );
    }


    // Render drive state and motor animation

    function render() {

        const s = state;

        const m = etsVfdModel(s);

        const driveStatus =
            !m.powered ? 'NO POWER' :
            m.trip ? 'ACTIVE FAULT' :
            !m.stopOK ? 'STOP INPUT OPEN' :
            !m.referenceOK ? 'REFERENCE LOST' :
            m.enabled ? 'RUN ENABLED' :
            s.hz > 0 ? 'DECELERATING' :
            'STOPPED';

        // Virtual keypad display

        q('etsVfdDisplay').textContent =
            !m.powered ? '' :
            m.trip ? 'FAULT' :
            s.hz.toFixed(2) + ' Hz';

        q('etsVfdScreenStatus').textContent =
            m.powered ? driveStatus : '';

        q('etsVfdRunLED').style.background =
            m.enabled ? '#4ade80' : '#475569';

        q('etsVfdFaultLED').style.background =
            m.trip ? '#ef4444' : '#475569';

        // Command controls

        q('etsVfdMode').value = s.mode;

        q('etsVfdRemoteRun').disabled =
            s.mode !== 'remote' || s.stop;

        q('etsVfdLocalStart').disabled =
            s.mode !== 'local' || s.stop;

        q('etsVfdRemoteRun').textContent =
            m.plcRun
                ? 'Remove PLC RUN Command'
                : 'Issue PLC RUN Command';

        q('etsVfdStopCircuit').textContent =
            s.stop
                ? 'Release External STOP'
                : 'Press External STOP';

        q('etsVfdStopCircuit').setAttribute(
            'aria-pressed',
            String(s.stop)
        );

        q('etsVfdRemoteHz').value =
            s.remoteHz;

        q('etsVfdRemoteValue').textContent =
            s.remoteHz + ' Hz';

        q('etsVfdLocalHz').textContent =
            s.localHz + ' Hz';

        status(
            'etsVfdOutput',
            m.powered
                ? s.hz.toFixed(1) + ' Hz'
                : '---',
            s.hz > 0
        );

        // Drive diagnostic values

        status(
            'etsVfdPLCStatus',
            m.plcRun ? 'ON' : 'OFF',
            m.plcRun
        );

        status(
            'etsVfdDIStatus',
            !m.powered ? 'OFFLINE' :
            m.di ? 'ON' : 'OFF',
            m.di
        );

        status(
            'etsVfdStopStatus',
            !m.powered ? 'OFFLINE' :
            m.stopOK ? 'CLOSED' : 'OPEN',
            m.stopOK
        );

        status(
            'etsVfdDriveStatus',
            driveStatus,
            m.enabled
        );

        status(
            'etsVfdStartSource',
            !m.powered ? '---' :
            m.startSource.toUpperCase()
        );

        status(
            'etsVfdSpeedSource',
            !m.powered ? '---' :
            m.speedSource.toUpperCase()
        );

        status(
            'etsVfdMaximum',
            m.powered ? m.maxHz + ' Hz' : '---'
        );

        status(
            'etsVfdCommandHz',
            m.powered
                ? Math.min(
                    m.reference,
                    m.maxHz
                ).toFixed(1) + ' Hz'
                : '---'
        );

        // Update schematic

        q('etsVfdSvgHz').textContent =
            m.powered
                ? s.hz.toFixed(2) + ' Hz'
                : '---';

        q('etsVfdPLCLamp').setAttribute(
            'fill',
            m.plcRun ? '#4ade80' : '#64748b'
        );

        q('etsVfdDILamp').setAttribute(
            'fill',
            m.di ? '#4ade80' : '#64748b'
        );

        // Four-pole synchronous speed = 30 x Hz

        q('etsVfdSvgRPM').textContent =
            Math.round(s.hz * 30) + ' RPM*';

        const rotor = q('etsVfdRotor');

        rotor.classList.toggle(
            'etsVfdSpinning',
            s.hz > 0
        );

        rotor.style.animationDuration =
            Math.max(
                0.25,
                60 / Math.max(s.hz, 1)
            ) + 's';

        // Diagnosis controls

        q('etsVfdScore').textContent =
            s.score;

        q('etsVfdHint').disabled =
            s.hintUsed ||
            s.solved ||
            s.difficulty === 'challenge';

        q('etsVfdSubmit').disabled =
            s.solved;

        q('etsVfdDiagnosis').disabled =
            s.solved;

        // Measurement history

        q('etsVfdHistory').innerHTML =
            s.history.length

                ? s.history.map(h => `

                    <div class="etsHistoryRow">

                        <div>

                            ${h.test}

                            <small>
                                ${h.mode} |
                                Command: ${h.command} Hz |
                                Output: ${h.output} Hz |
                                Request: ${h.run}
                            </small>

                        </div>

                        <strong>${h.reading}</strong>

                    </div>

                `).join('')

                : 'No measurements recorded.';
    }


    // Create randomized fault scenario

    function newScenario() {

        const previous =
            state ? state.fault : null;

        const available =
            ETS_VFD_FAULTS.filter(
                f => f[0] !== previous
            );

        const chosen = available[
            Math.floor(
                Math.random() * available.length
            )
        ];

        state = {

            fault: chosen[0],

            difficulty:
                q('etsVfdDifficulty').value,

            mode: 'remote',

            run: false,
            stop: false,

            remoteHz: 30,
            localHz: 15,

            hz: 0,

            score: 100,

            solved: false,
            hintUsed: false,

            history: []

        };

        q('etsVfdFunction').value = 'voltage';

        q('etsVfdRed').value = '11';

        q('etsVfdBlack').value = '04';

        q('etsVfdDiagnosis').value = '';

        q('etsVfdResult').innerHTML = '';

        q('etsVfdHintText').textContent =
            state.difficulty === 'challenge'

                ? 'Hints unavailable in challenge mode.'

                : 'Hints cost 15 points.';

        updateMeterMode();

        render();
    }


    function update() {

        clearMeter();

        render();
    }


    // Local / remote mode

    q('etsVfdMode').addEventListener(
        'change',
        () => {

            state.mode =
                q('etsVfdMode').value;

            state.run = false;

            update();
        }
    );


    // Local keypad commands

    q('etsVfdLocalStart').addEventListener(
        'click',
        () => {

            if (
                state.mode === 'local' &&
                !state.stop
            ) {

                state.run = true;

                update();
            }
        }
    );

    q('etsVfdLocalStop').addEventListener(
        'click',
        () => {

            state.run = false;

            update();
        }
    );


    // PLC remote run command

    q('etsVfdRemoteRun').addEventListener(
        'click',
        () => {

            if (
                state.mode === 'remote' &&
                !state.stop
            ) {

                state.run = !state.run;

                update();
            }
        }
    );


    // External STOP circuit

    q('etsVfdStopCircuit').addEventListener(
        'click',
        () => {

            state.stop = !state.stop;

            // Require fresh run command

            state.run = false;

            update();
        }
    );


    // Local keypad speed adjustment

    root.querySelectorAll(
        '[data-vfd-local]'
    ).forEach(button => {

        button.addEventListener(
            'click',
            () => {

                state.localHz = Math.max(
                    0,
                    Math.min(
                        60,
                        state.localHz +
                        Number(button.dataset.vfdLocal)
                    )
                );

                update();
            }
        );
    });


    // Remote speed command

    function remoteSpeed(value) {

        state.remoteHz = Math.max(
            0,
            Math.min(60, Number(value))
        );

        update();
    }

    q('etsVfdRemoteHz').addEventListener(
        'input',
        () => remoteSpeed(
            q('etsVfdRemoteHz').value
        )
    );

    root.querySelectorAll(
        '[data-vfd-speed]'
    ).forEach(button => {

        button.addEventListener(
            'click',
            () => remoteSpeed(
                button.dataset.vfdSpeed
            )
        );
    });


    // Advance simulated time

    root.querySelectorAll(
        '[data-vfd-time]'
    ).forEach(button => {

        button.addEventListener(
            'click',
            () => {

                etsVfdAdvance(
                    state,
                    Number(button.dataset.vfdTime)
                );

                update();
            }
        );
    });


    // Meter configuration

    q('etsVfdFunction').addEventListener(
        'change',
        updateMeterMode
    );

    q('etsVfdRed').addEventListener(
        'change',
        clearMeter
    );

    q('etsVfdBlack').addEventListener(
        'change',
        clearMeter
    );


    // Virtual measurements

    q('etsVfdMeasure').addEventListener(
        'click',
        () => {

            const m = etsVfdModel(state);

            const current =
                q('etsVfdFunction').value ===
                'current';

            let reading;

            let test;

            if (current) {

                reading =
                    m.ma.toFixed(2) + ' mA';

                test =
                    'Analog reference loop';

                q('etsVfdMeterNote').textContent =
                    'Simulated series current. Never connect a current-mode meter directly across a voltage source.';

            } else {

                const red =
                    q('etsVfdRed').value;

                const black =
                    q('etsVfdBlack').value;

                const volts = {

                    '04': 0,

                    '11':
                        m.powered ? 24 : 0,

                    '01':
                        m.stopOK ? 24 : 0,

                    '02':
                        m.di ? 24 : 0

                };

                reading = (
                    volts[red] - volts[black]
                ).toFixed(1) + ' V';

                test =
                    `Terminal ${red} to ${black}`;

                q('etsVfdMeterNote').textContent =
                    'Idealized digital control voltage.';
            }

            q('etsVfdMeter').textContent =
                reading;

            state.history.unshift({

                test,
                reading,

                mode: state.mode,

                command: state.remoteHz,

                output: state.hz.toFixed(1),

                run: state.run ? 'ON' : 'OFF'

            });

            state.history =
                state.history.slice(0, 30);

            render();
        }
    );


    // Diagnostic hints

    q('etsVfdHint').addEventListener(
        'click',
        () => {

            if (
                state.hintUsed ||
                state.solved ||
                state.difficulty === 'challenge'
            ) return;

            const fault =
                ETS_VFD_FAULTS.find(
                    f => f[0] === state.fault
                );

            state.hintUsed = true;

            state.score = Math.max(
                0,
                state.score - 15
            );

            q('etsVfdHintText').textContent =
                fault[2];

            render();
        }
    );


    // Submit diagnosis

    q('etsVfdSubmit').addEventListener(
        'click',
        () => {

            if (state.solved) return;

            const selected =
                q('etsVfdDiagnosis').value;

            if (!selected) {

                q('etsVfdResult').innerHTML = `

                    <div class="etsNotice">
                        Select a suspected fault first.
                    </div>

                `;

                return;
            }

            if (selected === state.fault) {

                state.solved = true;

                const fault =
                    ETS_VFD_FAULTS.find(
                        f => f[0] === state.fault
                    );

                q('etsVfdResult').innerHTML = `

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

                q('etsVfdResult').innerHTML = `

                    <div class="etsFailure">

                        <strong>
                            INCORRECT DIAGNOSIS
                        </strong>

                        <p>
                            Continue troubleshooting.
                            Compare input voltage,
                            operating mode, source
                            settings and analog current.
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


    q('etsVfdNew').addEventListener(
        'click',
        newScenario
    );

    q('etsVfdDifficulty').addEventListener(
        'change',
        newScenario
    );

    newScenario();
}
