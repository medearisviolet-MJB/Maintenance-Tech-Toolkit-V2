
// =========================================
// MTT V2 - Machine Safety Simulator
// =========================================

const ETS_SAFE_FAULTS = [

    [
        'power',
        'Failed 24 VDC safety supply',
        'Measure the safety controller supply voltage.',
        'The safety controller has lost its control power.'
    ],

    [
        'estop2',
        'Open E-stop channel 2',
        'Release the emergency stop and compare both channels.',
        'Channel 2 remains open even when the emergency stop is released.'
    ],

    [
        'guard1',
        'Open guard interlock channel 1',
        'Close the guard and compare both guard channels.',
        'The first guard interlock channel remains open.'
    ],

    [
        'osdd2',
        'Failed OSSD channel 2',
        'Clear the light curtain and compare OSSD 1 and OSSD 2.',
        'The second electronic safety output remains inactive.'
    ],

    [
        'reset',
        'Stuck reset pushbutton',
        'Observe the reset input while pressing and releasing RESET.',
        'The reset signal remains active. The monitored reset sequence cannot be completed.'
    ],

    [
        'welded',
        'Welded K1 contactor',
        'Compare K1 mechanical feedback with its output command.',
        'K1 fails to release. Its designated mirror contact remains open, preventing reset.'
    ],

    [
        'edm',
        'Open EDM feedback conductor',
        'Compare the individual mirror contacts with the EDM input.',
        'Both contactors are released, but the feedback circuit is interrupted.'
    ],

    [
        'sto2',
        'Open STO channel 2',
        'Complete the safety reset and compare both drive STO inputs.',
        'The safety controller enables, but the second STO input remains inactive. Drive torque is inhibited.'
    ]

];


// =========================================
// Safety Simulation Engine
// =========================================

function etsSafeModel(s) {

    const f = s.fault;

    const power = f !== 'power';

    // Emergency stop channels

    const e1 = power && !s.estop;

    const e2 = e1 && f !== 'estop2';

    // Guard interlock channels

    const g2 = power && s.guard;

    const g1 = g2 && f !== 'guard1';

    // Light curtain OSSD channels

    const l1 = power && s.curtain;

    const l2 = l1 && f !== 'osdd2';

    // All safety input conditions

    const clear =
        e1 && e2 &&
        g1 && g2 &&
        l1 && l2;

    // Safety controller output command

    const out =
        power &&
        clear &&
        s.enabled;

    // Mechanical contactor positions

    const k1 =
        out || f === 'welded';

    const k2 = out;

    // Normally closed mirror contacts

    const fb1 = !k1;

    const fb2 = !k2;

    // External device monitoring

    const edm =
        power &&
        fb1 &&
        fb2 &&
        f !== 'edm';

    // Monitored reset input

    const reset =
        power &&
        (s.resetHeld || f === 'reset');

    // Drive Safe Torque Off inputs

    const sto1 = out;

    const sto2 =
        out && f !== 'sto2';

    // Separate normal run command required

    const torque =
        sto1 &&
        sto2 &&
        s.run;

    return {

        power,

        e1, e2,

        g1, g2,

        l1, l2,

        clear,

        out,

        k1, k2,

        fb1, fb2,

        edm,

        reset,

        sto1, sto2,

        torque,

        ready:
            clear &&
            edm &&
            !out
    };
}


// =========================================
// Safety Demand / Restart Prevention
// =========================================

function etsSafeSettle(s) {

    const m = etsSafeModel(s);

    if (!m.clear) {

        s.enabled = false;

        s.armed = false;

        s.run = false;
    }

    if (!s.enabled) {

        s.run = false;
    }
}


// =========================================
// Monitored Manual Reset
// =========================================

function etsSafeReset(s) {

    const before = etsSafeModel(s);

    s.resetHeld = !s.resetHeld;

    const after = etsSafeModel(s);

    if (s.resetHeld) {

        // Valid rising edge required

        s.armed =
            before.ready &&
            !before.reset &&
            after.reset;

    } else {

        // Valid falling edge required

        if (
            s.armed &&
            after.ready &&
            !after.reset
        ) {

            s.enabled = true;

            // Reset must not initiate motion

            s.run = false;
        }

        s.armed = false;
    }

    etsSafeSettle(s);
}


// =========================================
// Virtual Measurement Points
// =========================================

function etsSafePoints(m) {

    return {

        '0V': 0,

        '24V': m.power ? 24 : 0,

        'E1': m.e1 ? 24 : 0,

        'E2': m.e2 ? 24 : 0,

        'G1': m.g1 ? 24 : 0,

        'G2': m.g2 ? 24 : 0,

        'L1': m.l1 ? 24 : 0,

        'L2': m.l2 ? 24 : 0,

        'RESET': m.reset ? 24 : 0,

        'EDM': m.edm ? 24 : 0,

        'OUT1': m.out ? 24 : 0,

        'OUT2': m.out ? 24 : 0,

        'STO1': m.sto1 ? 24 : 0,

        'STO2': m.sto2 ? 24 : 0
    };
}

const ETS_SAFE_POINTS = [

    ['0V', 'Control common 0V'],

    ['24V', 'Safety supply +24V'],

    ['E1', 'E-stop channel 1'],

    ['E2', 'E-stop channel 2'],

    ['G1', 'Guard channel 1'],

    ['G2', 'Guard channel 2'],

    ['L1', 'Light curtain OSSD 1'],

    ['L2', 'Light curtain OSSD 2'],

    ['RESET', 'Reset input'],

    ['EDM', 'EDM feedback input'],

    ['OUT1', 'Safety output 1'],

    ['OUT2', 'Safety output 2'],

    ['STO1', 'Drive STO channel 1'],

    ['STO2', 'Drive STO channel 2']

];


// =========================================
// Functional Safety Schematic
// =========================================

function etsSafeSchematic() {

    function device(y, title, a, b) {

        return `

            <rect x="20" y="${y}"
                width="165" height="80"
                rx="6"
                fill="#172435"
                stroke="#94a3b8"/>

            <text x="102" y="${y + 20}"
                text-anchor="middle"
                fill="#38bdf8"
                font-size="13">

                ${title}

            </text>

            <text x="60" y="${y + 45}"
                text-anchor="middle"
                fill="#cbd5e1"
                font-size="11">

                CH 1

            </text>

            <text x="145" y="${y + 45}"
                text-anchor="middle"
                fill="#cbd5e1"
                font-size="11">

                CH 2

            </text>

            <circle id="etsSafeLamp${a}"
                cx="60"
                cy="${y + 62}"
                r="6"
                fill="#64748b"/>

            <circle id="etsSafeLamp${b}"
                cx="145"
                cy="${y + 62}"
                r="6"
                fill="#64748b"/>

            <path id="etsSafeWire${a}"
                d="M185 ${y + 30}
                   H270"
                stroke="#64748b"
                stroke-width="2.5"/>

            <path id="etsSafeWire${b}"
                d="M185 ${y + 60}
                   H270"
                stroke="#64748b"
                stroke-width="2.5"/>

        `;
    }

    function output(y, label, id) {

        return `

            <rect x="540" y="${y}"
                width="150" height="55"
                rx="5"
                fill="#172435"
                stroke="#94a3b8"/>

            <text x="615" y="${y + 20}"
                text-anchor="middle"
                fill="#38bdf8"
                font-size="12">

                ${label}

            </text>

            <text id="${id}"
                x="615" y="${y + 40}"
                text-anchor="middle"
                fill="#94a3b8"
                font-size="12">

                OFF

            </text>

        `;
    }

    return `

        <svg viewBox="0 0 720 490"
            xmlns="http://www.w3.org/2000/svg"
            role="img"
            aria-label="Functional machine safety trainer">

            <text x="360" y="25"
                text-anchor="middle"
                fill="#38bdf8"
                font-size="16">

                MACHINE SAFETY ARCHITECTURE

            </text>

            ${device(
                55,
                'EMERGENCY STOP',
                'E1',
                'E2'
            )}

            ${device(
                160,
                'GUARD INTERLOCK',
                'G1',
                'G2'
            )}

            ${device(
                265,
                'LIGHT CURTAIN',
                'L1',
                'L2'
            )}

            <!-- Central safety controller -->

            <rect id="etsSafeRelayBox"
                x="270" y="55"
                width="185" height="290"
                rx="8"
                fill="#172435"
                stroke="#f59e0b"
                stroke-width="2"/>

            <text x="362" y="82"
                text-anchor="middle"
                fill="#fbbf24"
                font-size="15">

                SAFETY LOGIC

            </text>

            <circle id="etsSafePowerLamp"
                cx="362" cy="110"
                r="7"
                fill="#64748b"/>

            <text x="362" y="132"
                text-anchor="middle"
                fill="#94a3b8"
                font-size="11">

                POWER

            </text>

            <text id="etsSafeRelaySVG"
                x="362" y="185"
                text-anchor="middle"
                fill="#cbd5e1"
                font-size="13">

                OUTPUTS OFF

            </text>

            <text x="362" y="215"
                text-anchor="middle"
                fill="#94a3b8"
                font-size="11">

                Dual-channel monitoring

            </text>

            <text x="362" y="240"
                text-anchor="middle"
                fill="#94a3b8"
                font-size="11">

                Manual reset

            </text>

            <text x="362" y="265"
                text-anchor="middle"
                fill="#94a3b8"
                font-size="11">

                Feedback supervision

            </text>

            <!-- Final switching devices -->

            ${output(
                60,
                'K1 CONTACTOR',
                'etsSafeK1SVG'
            )}

            ${output(
                130,
                'K2 CONTACTOR',
                'etsSafeK2SVG'
            )}

            ${output(
                215,
                'DRIVE STO 1',
                'etsSafeSTO1SVG'
            )}

            ${output(
                285,
                'DRIVE STO 2',
                'etsSafeSTO2SVG'
            )}

            ${[87,157,242,312].map((y, i) => `

                <path id="etsSafeOutputWire${i}"
                    d="M455 ${y} H540"
                    stroke="#64748b"
                    stroke-width="3"/>

            `).join('')}

            <!-- Reset and EDM functional paths -->

            <rect x="20" y="380"
                width="165" height="50"
                rx="5"
                fill="#172435"
                stroke="#94a3b8"/>

            <text x="102" y="400"
                text-anchor="middle"
                fill="#38bdf8"
                font-size="12">

                RESET INPUT

            </text>

            <text id="etsSafeResetSVG"
                x="102" y="418"
                text-anchor="middle"
                fill="#94a3b8"
                font-size="11">

                LOW

            </text>

            <path d="M185 405 H310 V345"
                stroke="#38bdf8"
                stroke-width="2"
                fill="none"/>

            <rect x="540" y="380"
                width="150" height="50"
                rx="5"
                fill="#172435"
                stroke="#f59e0b"/>

            <text x="615" y="400"
                text-anchor="middle"
                fill="#fbbf24"
                font-size="12">

                EDM FEEDBACK

            </text>

            <text id="etsSafeEDMSVG"
                x="615" y="418"
                text-anchor="middle"
                fill="#94a3b8"
                font-size="11">

                OPEN

            </text>

            <path d="M540 405 H415 V345"
                stroke="#f59e0b"
                stroke-width="2"
                stroke-dasharray="5 4"
                fill="none"/>

            <text x="360" y="455"
                text-anchor="middle"
                fill="#94a3b8"
                font-size="12">

                Functional signal paths only

            </text>

            <text x="360" y="475"
                text-anchor="middle"
                fill="#94a3b8"
                font-size="11">

                Not a terminal-to-terminal installation drawing

            </text>

        </svg>
    `;
}


// =========================================
// Simulator HTML
// =========================================

function electricalSafetySimulatorHTML() {

    const options = ETS_SAFE_POINTS.map(
        ([id, label]) => `
            <option value="${id}">
                ${label}
            </option>
        `
    ).join('');

    return `

        <div id="electricalSafetySimulator"
            style="display:grid;gap:14px;min-width:0">

            <div class="subpanel">

                <h3>Machine Safety Simulator</h3>

                <p class="footNote">
                    Diagnose safety inputs, monitored reset,
                    contactor feedback and drive STO faults.
                </p>

            </div>

            <div class="etSafety">

                <strong>VIRTUAL TRAINING ONLY</strong>

                <p>
                    This simulator is not a safety-rated
                    control system or installation design.
                    Never bypass safety devices.
                    STO does not provide electrical isolation.
                    Follow approved LOTO procedures.
                </p>

            </div>

            <!-- Scenario controls -->

            <div class="etsPanel">

                <div class="etsGrid">

                    <div>

                        <label>Training Mode</label>

                        <select id="etsSafeMode">

                            <option value="guided">
                                Guided Troubleshooting
                            </option>

                            <option value="challenge">
                                Challenge
                            </option>

                            <option value="practice">
                                Healthy Practice Circuit
                            </option>

                        </select>

                    </div>

                    <div>

                        <label>Training Score</label>

                        <div id="etsSafeScore"
                            class="etsScore">
                            100
                        </div>

                    </div>

                </div>

                <button type="button"
                    id="etsSafeNew">

                    New Scenario

                </button>

                <div id="etsSafeService"
                    class="etsNotice">

                </div>

            </div>

            <!-- Machine operator station -->

            <div class="etsPanel">

                <h4>Machine Operator Station</h4>

                <button type="button"
                    id="etsSafeEStop"
                    class="etsRed"
                    style="min-height:55px">

                    PRESS EMERGENCY STOP

                </button>

                <div class="etsGrid">

                    <button type="button"
                        id="etsSafeGuard">

                        Open Guard

                    </button>

                    <button type="button"
                        id="etsSafeCurtain">

                        Block Light Curtain

                    </button>

                </div>

                <button type="button"
                    id="etsSafeReset">

                    Press Safety RESET

                </button>

                <p class="etsSmall">
                    Press and release RESET to complete
                    the monitored reset sequence.
                    Reset does not start the machine.
                </p>

                <div class="etsGrid">

                    <button type="button"
                        id="etsSafeStart"
                        class="etsGreen">

                        MACHINE START

                    </button>

                    <button type="button"
                        id="etsSafeStop"
                        class="etsRed">

                        MACHINE STOP

                    </button>

                </div>

                <div id="etsSafeMachine"
                    class="etsMachine">

                    TORQUE INHIBITED

                </div>

                <div id="etsSafeMessage"
                    class="etsSmall">
                </div>

            </div>

            <!-- Safety schematic -->

            <div class="etsPanel">

                <h4>Live Safety Architecture</h4>

                <div class="etsGraphic">

                    ${etsSafeSchematic()}

                </div>

            </div>

            <!-- Diagnostic monitor -->

            <div class="etsPanel">

                <h4>Safety Input Monitor</h4>

                <div class="etsGrid">

                    ${[

                        ['E1','E-stop Channel 1'],
                        ['E2','E-stop Channel 2'],

                        ['G1','Guard Channel 1'],
                        ['G2','Guard Channel 2'],

                        ['L1','OSSD Channel 1'],
                        ['L2','OSSD Channel 2'],

                        ['RESET','Reset Input'],
                        ['EDM','EDM Input']

                    ].map(([id, label]) => `

                        <div>

                            <label>${label}</label>

                            <div id="etsSafeMon${id}"
                                class="etsMachine"
                                style="font-size:12px">

                                OFF

                            </div>

                        </div>

                    `).join('')}

                </div>

            </div>

            <!-- Contactor and drive feedback -->

            <div class="etsPanel">

                <h4>Final Device Monitoring</h4>

                <div class="etsGrid">

                    ${[

                        ['OUT','Safety Output Command'],
                        ['K1','K1 Mechanical Position'],
                        ['K2','K2 Mechanical Position'],
                        ['FB1','K1 NC Mirror Contact'],
                        ['FB2','K2 NC Mirror Contact'],
                        ['STO1','Drive STO Channel 1'],
                        ['STO2','Drive STO Channel 2'],
                        ['TORQUE','Drive Torque Command']

                    ].map(([id, label]) => `

                        <div>

                            <label>${label}</label>

                            <div id="etsSafeMon${id}"
                                class="etsMachine"
                                style="font-size:12px">

                                OFF

                            </div>

                        </div>

                    `).join('')}

                </div>

                <p class="etsSmall">
                    In this example, K1 and K2 control
                    a separate contactor-switched load.
                    STO controls the drive torque path.
                    These are functional training paths.
                </p>

                <p class="etsSmall">
                    NC mirror contacts close when the
                    corresponding main contacts release.
                    EDM is therefore expected to be low
                    while the contactors are energized.
                </p>

            </div>

            <!-- Virtual multimeter -->

            <div class="etsPanel">

                <h4>Digital Multimeter</h4>

                <div class="etsMeter">

                    <div class="etsMeterBrand">

                        MTT DIGITAL MULTIMETER

                    </div>

                    <div id="etsSafeDisplay"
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

                        <label class="etsRedText">

                            Red Probe (+)

                        </label>

                        <select id="etsSafeRed">
                            ${options}
                        </select>

                    </div>

                    <div>

                        <label>Black Probe (COM)</label>

                        <select id="etsSafeBlack">
                            ${options}
                        </select>

                    </div>

                </div>

                <button type="button"
                    id="etsSafeMeasure">

                    Take Measurement

                </button>

                <p id="etsSafeMeterNote"
                    class="etsSmall">

                    Select two virtual test points.

                </p>

            </div>

            <!-- Measurement history -->

            <details class="etsPanel" open>

                <summary>Measurement History</summary>

                <div id="etsSafeHistory"
                    class="etsHistory">
                </div>

            </details>

            <!-- Diagnosis -->

            <div class="etsPanel"
                id="etsSafeDiagnosisPanel">

                <h4>Identify the Fault</h4>

                <button type="button"
                    id="etsSafeHint">

                    Request Diagnostic Hint

                </button>

                <p id="etsSafeHintText"
                    class="etsSmall">
                </p>

                <label>Suspected Fault</label>

                <select id="etsSafeDiagnosis">

                    <option value="">

                        Select a fault...

                    </option>

                    ${ETS_SAFE_FAULTS.map(f => `

                        <option value="${f[0]}">

                            ${f[1]}

                        </option>

                    `).join('')}

                </select>

                <button type="button"
                    id="etsSafeSubmit">

                    Submit Diagnosis

                </button>

                <div id="etsSafeResult"
                    aria-live="polite">
                </div>

            </div>

        </div>
    `;
}


// =========================================
// Simulator Initialization
// =========================================

function electricalSafetySimulatorInit() {

    const root = document.getElementById(
        'electricalSafetySimulator'
    );

    if (!root || root.dataset.initialized) {

        return;
    }

    root.dataset.initialized = 'true';

    const q = id =>
        root.querySelector('#' + id);

    let state;


    // Clear previous meter reading

    function clearMeter() {

        q('etsSafeDisplay').textContent =
            '----';

        q('etsSafeMeterNote').textContent =
            'Select two virtual test points.';
    }


    // Status indicator helper

    function status(id, text, active) {

        q(id).textContent = text;

        q(id).classList.toggle(
            'etsRunning',
            Boolean(active)
        );
    }


    function svgStatus(id, text, active) {

        q(id).textContent = text;

        q(id).setAttribute(
            'fill',
            active ? '#4ade80' : '#94a3b8'
        );
    }


    // Render simulator

    function render() {

        const s = state;

        const m = etsSafeModel(s);

        // Operator controls

        q('etsSafeEStop').textContent =
            s.estop

                ? 'RELEASE EMERGENCY STOP'

                : 'PRESS EMERGENCY STOP';

        q('etsSafeGuard').textContent =
            s.guard

                ? 'Open Guard'

                : 'Close Guard';

        q('etsSafeCurtain').textContent =
            s.curtain

                ? 'Block Light Curtain'

                : 'Clear Light Curtain';

        q('etsSafeReset').textContent =
            s.resetHeld

                ? 'Release Safety RESET'

                : 'Press Safety RESET';

        q('etsSafeStart').disabled =
            !m.out || s.run;

        q('etsSafeStop').disabled =
            !s.run;


        // Update input channel monitors

        const channels = {

            E1: m.e1,

            E2: m.e2,

            G1: m.g1,

            G2: m.g2,

            L1: m.l1,

            L2: m.l2
        };

        Object.entries(channels).forEach(
            ([id, active]) => {

                status(
                    'etsSafeMon' + id,
                    active ? 'ON' : 'OFF',
                    active
                );

                q(
                    'etsSafeLamp' + id
                ).setAttribute(
                    'fill',
                    active
                        ? '#4ade80'
                        : '#64748b'
                );

                q(
                    'etsSafeWire' + id
                ).setAttribute(
                    'stroke',
                    active
                        ? '#4ade80'
                        : '#64748b'
                );
            }
        );


        // Reset and EDM

        status(
            'etsSafeMonRESET',

            m.reset ? 'HIGH' : 'LOW',

            m.reset
        );

        status(
            'etsSafeMonEDM',

            m.edm ? 'CLOSED' : 'OPEN',

            m.edm
        );


        // Final devices

        status(
            'etsSafeMonOUT',

            m.out ? 'ENABLED' : 'OFF',

            m.out
        );

        status(
            'etsSafeMonK1',

            m.k1 ? 'CLOSED' : 'RELEASED',

            m.k1
        );

        status(
            'etsSafeMonK2',

            m.k2 ? 'CLOSED' : 'RELEASED',

            m.k2
        );

        status(
            'etsSafeMonFB1',

            m.fb1 ? 'CLOSED' : 'OPEN',

            m.fb1
        );

        status(
            'etsSafeMonFB2',

            m.fb2 ? 'CLOSED' : 'OPEN',

            m.fb2
        );

        status(
            'etsSafeMonSTO1',

            m.sto1 ? 'HIGH' : 'LOW',

            m.sto1
        );

        status(
            'etsSafeMonSTO2',

            m.sto2 ? 'HIGH' : 'LOW',

            m.sto2
        );

        status(
            'etsSafeMonTORQUE',

            m.torque ? 'ACTIVE' : 'INHIBITED',

            m.torque
        );


        // Machine status

        status(
            'etsSafeMachine',

            m.torque

                ? 'DRIVE TORQUE COMMANDED'

                : m.out && m.sto1 && m.sto2

                    ? 'ENABLED - AWAITING START'

                    : 'DRIVE TORQUE INHIBITED',

            m.torque
        );


        // Diagnostic messages

        let message;

        if (!m.power) {

            message =
                'Safety controller offline.';

        } else if (m.e1 !== m.e2) {

            message =
                'Emergency stop channel discrepancy.';

        } else if (m.g1 !== m.g2) {

            message =
                'Guard interlock channel discrepancy.';

        } else if (m.l1 !== m.l2) {

            message =
                'Light curtain OSSD discrepancy.';

        } else if (!m.clear) {

            message =
                'Active safety demand. Outputs removed.';

        } else if (!m.out && !m.edm) {

            message =
                'Reset inhibited: EDM feedback not satisfied.';

        } else if (!m.out && m.reset) {

            message =
                'Waiting for a valid reset release.';

        } else if (m.out && m.sto1 !== m.sto2) {

            message =
                'Drive STO channel discrepancy. Torque inhibited.';

        } else if (!m.out) {

            message =
                'Manual safety reset required.';

        } else if (!s.run) {

            message =
                'Safety enable restored. Separate START required.';

        } else {

            message =
                'Normal run request active.';
        }

        q('etsSafeMessage').textContent =
            message;


        // Update live functional schematic

        q('etsSafePowerLamp').setAttribute(
            'fill',

            m.power
                ? '#4ade80'
                : '#64748b'
        );

        q('etsSafeRelayBox').setAttribute(
            'stroke',

            m.out
                ? '#4ade80'
                : '#f59e0b'
        );

        svgStatus(
            'etsSafeRelaySVG',

            m.out ? 'OUTPUTS ON' : 'OUTPUTS OFF',

            m.out
        );

        svgStatus(
            'etsSafeK1SVG',

            m.k1 ? 'CLOSED' : 'RELEASED',

            m.k1
        );

        svgStatus(
            'etsSafeK2SVG',

            m.k2 ? 'CLOSED' : 'RELEASED',

            m.k2
        );

        svgStatus(
            'etsSafeSTO1SVG',

            m.sto1 ? 'HIGH' : 'LOW',

            m.sto1
        );

        svgStatus(
            'etsSafeSTO2SVG',

            m.sto2 ? 'HIGH' : 'LOW',

            m.sto2
        );

        svgStatus(
            'etsSafeResetSVG',

            m.reset ? 'HIGH' : 'LOW',

            m.reset
        );

        svgStatus(
            'etsSafeEDMSVG',

            m.edm ? 'CLOSED' : 'OPEN',

            m.edm
        );

        [

            m.out,

            m.out,

            m.sto1,

            m.sto2

        ].forEach((active, i) => {

            q(
                'etsSafeOutputWire' + i
            ).setAttribute(

                'stroke',

                active
                    ? '#4ade80'
                    : '#64748b'
            );
        });


        // Training score

        q('etsSafeScore').textContent =
            s.mode === 'practice'

                ? '—'

                : s.score;

        q('etsSafeHint').disabled =
            s.hintUsed ||
            s.solved ||
            s.mode !== 'guided';

        q('etsSafeSubmit').disabled =
            s.solved;

        q('etsSafeDiagnosis').disabled =
            s.solved;

        q('etsSafeDiagnosisPanel').style.display =
            s.mode === 'practice'
                ? 'none'
                : 'grid';


        // Measurement history

        q('etsSafeHistory').innerHTML =
            s.history.length

                ? s.history.map(h => `

                    <div class="etsHistoryRow">

                        <div>

                            ${h.test}

                            <small>

                                E-stop: ${h.estop} |

                                Guard: ${h.guard} |

                                Curtain: ${h.curtain} |

                                Reset: ${h.reset} |

                                Outputs: ${h.out}

                            </small>

                        </div>

                        <strong>

                            ${h.reading}

                        </strong>

                    </div>

                `).join('')

                : 'No measurements recorded.';
    }


    // =====================================
    // Create scenario
    // =====================================

    function newScenario() {

        const mode = q('etsSafeMode').value;

        const previous =
            state ? state.fault : null;

        const available =
            ETS_SAFE_FAULTS.filter(
                f => f[0] !== previous
            );

        const chosen = available[
            Math.floor(
                Math.random() * available.length
            )
        ];

        state = {

            fault:
                mode === 'practice'
                    ? 'healthy'
                    : chosen[0],

            mode,

            estop: false,

            guard: true,

            curtain: true,

            resetHeld: false,

            enabled: false,

            armed: false,

            run: false,

            score: 100,

            solved: false,

            hintUsed: false,

            history: []
        };

        q('etsSafeRed').value = '24V';

        q('etsSafeBlack').value = '0V';

        q('etsSafeDiagnosis').value = '';

        q('etsSafeResult').innerHTML = '';

        q('etsSafeService').innerHTML =
            mode === 'practice'

                ? `<strong>Practice Mode</strong>

                   <p>
                       No hidden faults. Practice reset,
                       start, stopping and restart prevention.
                   </p>`

                : `<strong>Service Call:</strong>

                   <p>
                       The machine safety system will not
                       permit normal operation.
                       Identify the hidden fault.
                   </p>`;

        q('etsSafeHintText').textContent =
            mode === 'challenge'

                ? 'Hints unavailable in challenge mode.'

                : 'Hints cost 15 points.';

        clearMeter();

        render();
    }


    function update() {

        etsSafeSettle(state);

        clearMeter();

        render();
    }


    // Emergency stop

    q('etsSafeEStop').addEventListener(
        'click',
        () => {

            state.estop = !state.estop;

            update();
        }
    );


    // Guard interlock

    q('etsSafeGuard').addEventListener(
        'click',
        () => {

            state.guard = !state.guard;

            update();
        }
    );


    // Light curtain

    q('etsSafeCurtain').addEventListener(
        'click',
        () => {

            state.curtain = !state.curtain;

            update();
        }
    );


    // Monitored reset

    q('etsSafeReset').addEventListener(
        'click',
        () => {

            etsSafeReset(state);

            update();
        }
    );


    // Separate machine start

    q('etsSafeStart').addEventListener(
        'click',
        () => {

            if (etsSafeModel(state).out) {

                state.run = true;
            }

            update();
        }
    );


    // Normal machine stop

    q('etsSafeStop').addEventListener(
        'click',
        () => {

            state.run = false;

            update();
        }
    );


    // =====================================
    // Virtual multimeter
    // =====================================

    q('etsSafeMeasure').addEventListener(
        'click',
        () => {

            const m = etsSafeModel(state);

            const points = etsSafePoints(m);

            const red = q('etsSafeRed').value;

            const black = q('etsSafeBlack').value;

            const voltage =
                points[red] - points[black];

            const reading =
                voltage.toFixed(1) + ' V';

            q('etsSafeDisplay').textContent =
                reading;

            q('etsSafeMeterNote').textContent =
                'Idealized steady-state DC signal voltage. Diagnostic test pulses are not modeled.';

            state.history.unshift({

                test: `${red} to ${black}`,

                reading,

                estop:
                    state.estop
                        ? 'Pressed'
                        : 'Released',

                guard:
                    state.guard
                        ? 'Closed'
                        : 'Open',

                curtain:
                    state.curtain
                        ? 'Clear'
                        : 'Blocked',

                reset:
                    state.resetHeld
                        ? 'Held'
                        : 'Released',

                out:
                    m.out ? 'ON' : 'OFF'
            });

            state.history =
                state.history.slice(0, 30);

            render();
        }
    );


    q('etsSafeRed').addEventListener(
        'change',
        clearMeter
    );

    q('etsSafeBlack').addEventListener(
        'change',
        clearMeter
    );


    // =====================================
    // Diagnostic hint
    // =====================================

    q('etsSafeHint').addEventListener(
        'click',
        () => {

            if (
                state.mode !== 'guided' ||
                state.hintUsed ||
                state.solved
            ) return;

            const fault =
                ETS_SAFE_FAULTS.find(
                    f => f[0] === state.fault
                );

            state.hintUsed = true;

            state.score = Math.max(
                0,
                state.score - 15
            );

            q('etsSafeHintText').textContent =
                fault[2];

            render();
        }
    );


    // =====================================
    // Submit diagnosis
    // =====================================

    q('etsSafeSubmit').addEventListener(
        'click',
        () => {

            if (
                state.solved ||
                state.mode === 'practice'
            ) return;

            const selected =
                q('etsSafeDiagnosis').value;

            if (!selected) {

                q('etsSafeResult').innerHTML = `

                    <div class="etsNotice">

                        Select a suspected fault first.

                    </div>

                `;

                return;
            }

            if (selected === state.fault) {

                state.solved = true;

                const fault =
                    ETS_SAFE_FAULTS.find(
                        f => f[0] === state.fault
                    );

                q('etsSafeResult').innerHTML = `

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

                q('etsSafeResult').innerHTML = `

                    <div class="etsFailure">

                        <strong>

                            INCORRECT DIAGNOSIS

                        </strong>

                        <p>

                            Review the input channels,
                            monitored reset, contactor
                            feedback and STO status.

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

    q('etsSafeNew').addEventListener(
        'click',
        newScenario
    );

    q('etsSafeMode').addEventListener(
        'change',
        newScenario
    );

    newScenario();
}
