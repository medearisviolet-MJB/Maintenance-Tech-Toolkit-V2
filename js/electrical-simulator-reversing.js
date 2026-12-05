
// =========================================
// MTT V2 - Forward / Reverse Simulator
// =========================================

const ETS_RV_POINTS = [
    'TP0 - Supply 0V',
    'TP1 - Supply +24V',
    'TP2 - After fuse',
    'TP3 - After STOP',
    'TP4 - After overload',
    'TP5 - Forward command',
    'TP6 - KF coil A1',
    'TP7 - Reverse command',
    'TP8 - KR coil A1'
];

const ETS_RV_FAULTS = [

    [
        'fuse',
        'Open control fuse',
        'Compare TP1 and TP2 with a start command held.',
        'The common control fuse interrupts both directions.'
    ],

    [
        'overload',
        'Tripped overload',
        'Compare TP3 and TP4 with a start command held.',
        'The overload NC contact is open. Investigate the trip cause before resetting.'
    ],

    [
        'fPB',
        'Failed forward pushbutton',
        'Hold FORWARD and compare TP4 and TP5.',
        'The forward NO pushbutton fails to close.'
    ],

    [
        'rPB',
        'Failed reverse pushbutton',
        'Hold REVERSE and compare TP4 and TP7.',
        'The reverse NO pushbutton fails to close.'
    ],

    [
        'fCoil',
        'Open forward contactor coil',
        'Measure TP6 to TP0 while holding FORWARD.',
        'Rated coil voltage is present, but the KF winding is open.'
    ],

    [
        'rCoil',
        'Open reverse contactor coil',
        'Measure TP8 to TP0 while holding REVERSE.',
        'Rated coil voltage is present, but the KR winding is open.'
    ],

    [
        'fAux',
        'Failed forward holding contact',
        'Observe KF while holding FORWARD and after releasing it.',
        'KF operates while FORWARD is held, but its NO holding contact fails to seal in.'
    ],

    [
        'fInterlock',
        'Failed forward NC interlock',
        'With KF released, hold REVERSE and compare TP7 and TP8.',
        'The KF normally closed interlock remains open, preventing KR operation.'
    ]

];


// =========================================
// Electrical Simulation Engine
// =========================================

function etsRvEdges(s) {

    const e = [];

    const add = (a, b, ok) => {
        if (ok) e.push([a, b]);
    };

    // Common control circuit

    add(1, 2, s.fault !== 'fuse');

    add(2, 3, !s.stop);

    add(3, 4, s.fault !== 'overload');

    // Forward command and holding contact

    add(
        4, 5,

        (s.held === 'f' && s.fault !== 'fPB') ||
        (s.kf && s.fault !== 'fAux')
    );

    // Reverse NC electrical interlock

    add(5, 6, !s.kr);

    // Reverse command and holding contact

    add(
        4, 7,

        (s.held === 'r' && s.fault !== 'rPB') ||
        s.kr
    );

    // Forward NC electrical interlock

    add(
        7, 8,

        !s.kf && s.fault !== 'fInterlock'
    );

    return e;
}


// Electrical connectivity

function etsRvReach(edges, a, b) {

    const visited = new Set([a]);

    const queue = [a];

    while (queue.length) {

        const n = queue.shift();

        if (n === b) return true;

        for (const [x, y] of edges) {

            const next =
                x === n ? y :
                y === n ? x :
                null;

            if (
                next !== null &&
                !visited.has(next)
            ) {

                visited.add(next);

                queue.push(next);
            }
        }
    }

    return false;
}


// Simulated multimeter voltage

function etsRvVoltage(s, red, black) {

    const wires = etsRvEdges(s);

    const all = [...wires];

    // Intact coil windings

    if (s.fault !== 'fCoil') {
        all.push([6, 0]);
    }

    if (s.fault !== 'rCoil') {
        all.push([8, 0]);
    }

    function potential(p) {

        if (etsRvReach(wires, p, 1)) {
            return 24;
        }

        if (etsRvReach(wires, p, 0)) {
            return 0;
        }

        if (etsRvReach(all, p, 1)) {
            return 24;
        }

        if (etsRvReach(all, p, 0)) {
            return 0;
        }

        return null;
    }

    if (etsRvReach(wires, red, black)) {
        return 0;
    }

    const a = potential(red);
    const b = potential(black);

    return a === null || b === null
        ? null
        : a - b;
}


// Update forward and reverse contactors

function etsRvUpdate(s) {

    const previous =
        s.kf ? 'f' :
        s.kr ? 'r' :
        '';

    for (let i = 0; i < 3; i++) {

        const wires = etsRvEdges(s);

        const f =
            s.fault !== 'fCoil' &&
            etsRvReach(wires, 1, 6);

        const r =
            s.fault !== 'rCoil' &&
            etsRvReach(wires, 1, 8);

        // Ideal mechanical interlock.
        // Simultaneous closure is prohibited.

        if (f && r) {

            s.kf = false;
            s.kr = false;

            break;
        }

        if (f === s.kf && r === s.kr) {
            break;
        }

        s.kf = f;
        s.kr = r;
    }

    if (previous && !s.kf && !s.kr) {
        s.coast = previous;
    }
}


// =========================================
// SVG Schematic Helpers
// =========================================

function etsRvWire(d, color = '#cbd5e1') {

    return `
        <path d="${d}"
            stroke="${color}"
            stroke-width="2.5"
            fill="none"
            stroke-linejoin="round"/>
    `;
}


function etsRvText(
    x, y, label,
    color = '#cbd5e1',
    size = 12
) {

    return `
        <text x="${x}" y="${y}"
            fill="${color}"
            font-size="${size}"
            text-anchor="middle">
            ${label}
        </text>
    `;
}


function etsRvContact(x, y, label, nc = false) {

    return `

        ${etsRvWire(
            `M${x - 40} ${y} H${x - 12}
             M${x + 12} ${y} H${x + 40}`
        )}

        ${etsRvWire(
            `M${x - 12} ${y - 14} V${y + 14}
             M${x + 12} ${y - 14} V${y + 14}`
        )}

        ${nc
            ? etsRvWire(
                `M${x - 18} ${y + 18}
                 L${x + 18} ${y - 18}`
            )
            : ''
        }

        ${etsRvText(
            x, y - 25, label,
            '#38bdf8', 13
        )}

        ${etsRvText(
            x, y + 32,
            nc ? 'NC' : 'NO',
            '#94a3b8', 11
        )}

    `;
}


function etsRvPoint(x, y, label) {

    return `

        <circle cx="${x}" cy="${y}"
            r="5.5"
            fill="#fbbf24"
            stroke="#111827"
            stroke-width="1.5"/>

        ${etsRvText(
            x, y - 12, label,
            '#fbbf24', 11
        )}

    `;
}


// =========================================
// Forward / Reverse Control Schematic
// =========================================

function etsRvSchematic() {

    function rung(y, forward) {

        const own = forward ? 'KF' : 'KR';

        const other = forward ? 'KR' : 'KF';

        return `

            <!-- Main command path -->

            ${etsRvWire(
                `M30 ${y} H105`
            )}

            ${etsRvContact(
                145,
                y,
                forward ? 'FORWARD' : 'REVERSE'
            )}

            ${etsRvWire(
                `M185 ${y} H380`
            )}

            <!-- Holding branch -->

            ${etsRvWire(
                `M75 ${y}
                 V${y + 80}
                 H105`
            )}

            ${etsRvContact(
                145,
                y + 80,
                own + ' AUX'
            )}

            ${etsRvWire(
                `M185 ${y + 80}
                 H250 V${y}`
            )}

            <circle cx="75" cy="${y}"
                r="4" fill="#cbd5e1"/>

            <circle cx="250" cy="${y}"
                r="4" fill="#cbd5e1"/>

            <!-- Opposing contactor interlock -->

            ${etsRvContact(
                420,
                y,
                other + ' INTERLOCK',
                true
            )}

            ${etsRvWire(
                `M460 ${y} H580`
            )}

            <!-- Contactor coil -->

            <rect id="etsRvCoil${own}"
                x="580"
                y="${y - 22}"
                width="85"
                height="44"
                rx="5"
                fill="#172435"
                stroke="#94a3b8"
                stroke-width="2"/>

            ${etsRvText(
                622, y + 5,
                own + ' COIL',
                '#38bdf8', 13
            )}

            ${etsRvText(
                575, y - 30,
                'A1',
                '#94a3b8', 11
            )}

            ${etsRvText(
                670, y - 30,
                'A2',
                '#94a3b8', 11
            )}

            ${etsRvWire(
                `M665 ${y} H730`
            )}

            ${etsRvPoint(
                320, y,
                forward ? 'TP5' : 'TP7'
            )}

            ${etsRvPoint(
                515, y,
                forward ? 'TP6' : 'TP8'
            )}

        `;
    }

    return `

        <svg viewBox="0 0 760 500"
            xmlns="http://www.w3.org/2000/svg"
            role="img"
            aria-label="Forward reverse starter control circuit">

            ${etsRvText(
                380, 25,
                '24 VDC REVERSING CONTROL',
                '#38bdf8', 16
            )}

            ${etsRvText(
                35, 55,
                '+24 V',
                '#f87171', 12
            )}

            <!-- Common control supply -->

            ${etsRvWire('M30 85 H85')}

            <rect x="85" y="70"
                width="50" height="30"
                rx="3"
                fill="none"
                stroke="#cbd5e1"
                stroke-width="2"/>

            ${etsRvWire(
                'M85 85 H135 H200'
            )}

            ${etsRvText(
                110, 60,
                'F1',
                '#38bdf8'
            )}

            ${etsRvContact(
                240, 85,
                'STOP', true
            )}

            ${etsRvWire(
                'M280 85 H340'
            )}

            ${etsRvContact(
                380, 85,
                'OL 95-96', true
            )}

            ${etsRvWire(
                'M420 85 H470 V145 H30 V365'
            )}

            <!-- Return rail -->

            ${etsRvWire(
                'M730 160 V365',
                '#60a5fa'
            )}

            ${etsRvText(
                730, 145,
                '0 V',
                '#93c5fd'
            )}

            ${etsRvPoint(55, 85, 'TP1')}

            ${etsRvPoint(165, 85, 'TP2')}

            ${etsRvPoint(310, 85, 'TP3')}

            ${etsRvPoint(470, 85, 'TP4')}

            ${etsRvPoint(730, 200, 'TP0')}

            <!-- Forward and reverse rungs -->

            ${rung(200, true)}

            ${rung(365, false)}

            <!-- Mechanical interlock reference -->

            <path d="M622 225 V340"
                stroke="#f59e0b"
                stroke-width="2"
                stroke-dasharray="5 5"/>

            ${etsRvText(
                622, 280,
                'MECHANICAL',
                '#fbbf24', 10
            )}

            ${etsRvText(
                622, 295,
                'INTERLOCK',
                '#fbbf24', 10
            )}

            ${etsRvText(
                380, 485,
                'Reference schematic - hidden faults not shown',
                '#94a3b8', 12
            )}

        </svg>
    `;
}


// =========================================
// Motor Power and Rotation Graphic
// =========================================

function etsRvMotorGraphic() {

    return `

        <svg viewBox="0 0 640 230"
            xmlns="http://www.w3.org/2000/svg"
            role="img"
            aria-label="Reversing starter power overview">

            ${etsRvText(
                320, 22,
                'THREE-PHASE POWER OVERVIEW',
                '#38bdf8', 15
            )}

            <rect x="20" y="65"
                width="105" height="90"
                rx="6"
                fill="#172435"
                stroke="#94a3b8"/>

            ${etsRvText(
                72, 92,
                'SUPPLY',
                '#38bdf8'
            )}

            ${etsRvText(
                72, 117,
                'L1 L2 L3',
                '#fbbf24'
            )}

            ${etsRvText(
                72, 140,
                'Protected',
                '#94a3b8', 11
            )}

            ${etsRvWire(
                'M125 110 H150 V70 H180'
            )}

            ${etsRvWire(
                'M150 110 V150 H180'
            )}

            ${['KF', 'KR'].map((id, i) => {

                const y = i === 0 ? 45 : 125;

                return `

                    <rect id="etsRvPower${id}"
                        x="180" y="${y}"
                        width="110" height="50"
                        rx="5"
                        fill="#172435"
                        stroke="#94a3b8"/>

                    ${etsRvText(
                        235, y + 20,
                        id,
                        '#38bdf8', 15
                    )}

                    ${etsRvText(
                        235, y + 38,
                        i === 0
                            ? 'FORWARD'
                            : 'REVERSE',
                        '#cbd5e1', 11
                    )}

                `;

            }).join('')}

            <path d="M235 95 V125"
                stroke="#f59e0b"
                stroke-width="2"
                stroke-dasharray="4 4"/>

            ${etsRvWire(
                'M290 70 H325 V110 H350'
            )}

            ${etsRvWire(
                'M290 150 H325 V110'
            )}

            <rect x="350" y="85"
                width="80" height="50"
                rx="5"
                fill="#172435"
                stroke="#94a3b8"/>

            ${etsRvText(
                390, 105, 'OL',
                '#38bdf8', 15
            )}

            ${etsRvText(
                390, 122,
                'Overload',
                '#94a3b8', 11
            )}

            ${etsRvWire(
                'M430 110 H480'
            )}

            <!-- Motor housing -->

            <rect x="480" y="55"
                width="125" height="110"
                rx="15"
                fill="#334155"
                stroke="#94a3b8"
                stroke-width="2"/>

            ${[65, 75, 85, 135, 145, 155]
                .map(y => etsRvWire(
                    `M495 ${y} H590`,
                    '#64748b'
                )).join('')}

            <circle cx="542" cy="110"
                r="41"
                fill="#111827"
                stroke="#94a3b8"
                stroke-width="3"/>

            <!-- Animated motor rotor -->

            <g id="etsRvRotor">

                <circle cx="542" cy="110"
                    r="30"
                    fill="#172435"
                    stroke="#64748b"/>

                ${[0, 60, 120, 180, 240, 300]
                    .map(a => `

                        <path
                            d="M542 110 L542 84"
                            stroke="#38bdf8"
                            stroke-width="5"
                            stroke-linecap="round"
                            transform="rotate(
                                ${a} 542 110
                            )"/>

                    `).join('')}

                <circle cx="542" cy="110"
                    r="8"
                    fill="#94a3b8"/>

            </g>

            ${etsRvText(
                542, 185,
                'M1 - 3 PHASE',
                '#cbd5e1', 12
            )}

            <text id="etsRvPhaseSVG"
                x="320" y="215"
                fill="#94a3b8"
                font-size="12"
                text-anchor="middle">
                Motor supply disconnected
            </text>

        </svg>
    `;
}


// =========================================
// Simulator HTML
// =========================================

function electricalReversingSimulatorHTML() {

    const options = ETS_RV_POINTS.map(
        (label, i) =>
            `<option value="${i}">${label}</option>`
    ).join('');

    return `

        <div id="electricalReversingSimulator"
            style="display:grid;gap:14px;min-width:0">

            <div class="subpanel">

                <h3>
                    Forward / Reverse Motor Starter
                </h3>

                <p class="footNote">
                    Diagnose reversing contactors,
                    control wiring and electrical interlocks.
                </p>

            </div>

            <div class="etSafety">

                <strong>VIRTUAL TRAINING ONLY</strong>

                <p>
                    All readings and motor movements are
                    simulated. Never defeat electrical or
                    mechanical interlocks. Follow approved
                    LOTO and electrical safe-work procedures
                    when servicing real equipment.
                </p>

            </div>

            <!-- Scenario controls -->

            <div class="etsPanel">

                <div class="etsGrid">

                    <div>

                        <label>Difficulty</label>

                        <select id="etsRvMode">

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

                        <div id="etsRvScore"
                            class="etsScore">
                            100
                        </div>

                    </div>

                </div>

                <button type="button" id="etsRvNew">
                    New Fault Scenario
                </button>

                <div class="etsNotice">

                    <strong>Service Call:</strong>

                    <p>
                        A reversing motor starter is not
                        operating correctly. Test both
                        directions and identify the hidden
                        electrical fault.
                    </p>

                </div>

            </div>

            <!-- Motor control station -->

            <div class="etsPanel">

                <h4>Motor Control Station</h4>

                <div class="etsGraphic">
                    ${etsRvMotorGraphic()}
                </div>

                <div class="etsGrid">

                    <button type="button"
                        id="etsRvForward"
                        class="etsGreen">
                        Hold FORWARD
                    </button>

                    <button type="button"
                        id="etsRvReverse">
                        Hold REVERSE
                    </button>

                </div>

                <button type="button"
                    id="etsRvStop"
                    class="etsRed">
                    Press STOP
                </button>

                <button type="button"
                    id="etsRvCoast"
                    disabled>
                    Complete Simulated Coast-Down
                </button>

                <div id="etsRvMotorStatus"
                    class="etsMachine">
                    MOTOR STOPPED
                </div>

                <p class="etsSmall">
                    FORWARD and REVERSE toggle between
                    held and released positions. Stop and
                    complete simulated coast-down before
                    starting in the opposite direction.
                </p>

            </div>

            <!-- Contactor status -->

            <div class="etsPanel">

                <h4>Contactor Feedback</h4>

                <div class="etsGrid">

                    <div>

                        <label>KF Forward Contactor</label>

                        <div id="etsRvKF"
                            class="etsMachine">
                            OFF
                        </div>

                    </div>

                    <div>

                        <label>KR Reverse Contactor</label>

                        <div id="etsRvKR"
                            class="etsMachine">
                            OFF
                        </div>

                    </div>

                </div>

                <div id="etsRvInterlock"
                    class="etsSmall">
                </div>

            </div>

            <!-- Control schematic -->

            <div class="etsPanel">

                <h4>Electrical Control Schematic</h4>

                <div class="etsGraphic">
                    ${etsRvSchematic()}
                </div>

                <p class="etsSmall">
                    Both coils are rated 24 VDC.
                    Their A2 terminals connect to supply 0V.
                    Contact symbols show their normal state.
                </p>

            </div>

            <!-- Virtual multimeter -->

            <div class="etsPanel">

                <h4>Digital Multimeter</h4>

                <div class="etsMeter">

                    <div class="etsMeterBrand">
                        MTT DIGITAL MULTIMETER
                    </div>

                    <div id="etsRvDisplay"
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

                        <select id="etsRvRed">
                            ${options}
                        </select>

                    </div>

                    <div>

                        <label>Black Probe (COM)</label>

                        <select id="etsRvBlack">
                            ${options}
                        </select>

                    </div>

                </div>

                <button type="button"
                    id="etsRvMeasure">
                    Take Measurement
                </button>

                <p id="etsRvMeterNote"
                    class="etsSmall">
                </p>

            </div>

            <!-- Measurement history -->

            <details class="etsPanel" open>

                <summary>Measurement History</summary>

                <div id="etsRvHistory"
                    class="etsHistory">
                </div>

            </details>

            <!-- Fault diagnosis -->

            <div class="etsPanel">

                <h4>Identify the Fault</h4>

                <button type="button"
                    id="etsRvHint">
                    Request Diagnostic Hint
                </button>

                <p id="etsRvHintText"
                    class="etsSmall">
                </p>

                <label>Suspected Fault</label>

                <select id="etsRvDiagnosis">

                    <option value="">
                        Select a fault...
                    </option>

                    ${ETS_RV_FAULTS.map(f => `

                        <option value="${f[0]}">
                            ${f[1]}
                        </option>

                    `).join('')}

                </select>

                <button type="button"
                    id="etsRvSubmit">
                    Submit Diagnosis
                </button>

                <div id="etsRvResult"
                    aria-live="polite">
                </div>

            </div>

        </div>
    `;
}


// =========================================
// Simulator Initialization
// =========================================

function electricalReversingSimulatorInit() {

    const root = document.getElementById(
        'electricalReversingSimulator'
    );

    if (!root || root.dataset.initialized) return;

    root.dataset.initialized = 'true';

    const q = id =>
        root.querySelector('#' + id);

    let state;


    function clearMeter() {

        q('etsRvDisplay').textContent = '----';

        q('etsRvMeterNote').textContent =
            'Select two circuit test points.';
    }


    function render() {

        const s = state;

        // Pushbutton status

        q('etsRvForward').textContent =
            s.held === 'f'
                ? 'Release FORWARD'
                : 'Hold FORWARD';

        q('etsRvReverse').textContent =
            s.held === 'r'
                ? 'Release REVERSE'
                : 'Hold REVERSE';

        q('etsRvStop').textContent =
            s.stop ? 'Release STOP' : 'Press STOP';

        q('etsRvForward').setAttribute(
            'aria-pressed',
            String(s.held === 'f')
        );

        q('etsRvReverse').setAttribute(
            'aria-pressed',
            String(s.held === 'r')
        );

        q('etsRvStop').setAttribute(
            'aria-pressed',
            String(s.stop)
        );

        q('etsRvForward').disabled =
            s.stop ||
            Boolean(s.coast) ||
            s.held === 'r';

        q('etsRvReverse').disabled =
            s.stop ||
            Boolean(s.coast) ||
            s.held === 'f';

        q('etsRvCoast').disabled =
            !s.coast;


        // Independent contactor indications

        [
            ['KF', s.kf],
            ['KR', s.kr]

        ].forEach(([name, active]) => {

            q('etsRv' + name).textContent =
                active ? 'ENERGIZED' : 'OFF';

            q('etsRv' + name).classList.toggle(
                'etsRunning',
                active
            );

            [
                'etsRvCoil' + name,
                'etsRvPower' + name

            ].forEach(id => {

                q(id).setAttribute(
                    'fill',
                    active
                        ? '#14532d'
                        : '#172435'
                );

                q(id).setAttribute(
                    'stroke',
                    active
                        ? '#4ade80'
                        : '#94a3b8'
                );
            });
        });


        // Motor rotation animation

        const rotor = q('etsRvRotor');

        rotor.classList.toggle(
            'etsRvSpinForward',
            s.kf || s.coast === 'f'
        );

        rotor.classList.toggle(
            'etsRvSpinReverse',
            s.kr || s.coast === 'r'
        );

        rotor.classList.toggle(
            'etsRvCoasting',
            Boolean(s.coast)
        );


        // Motor status

        q('etsRvMotorStatus').textContent =
            s.kf ? 'MOTOR RUNNING FORWARD' :
            s.kr ? 'MOTOR RUNNING REVERSE' :
            s.coast ? 'MOTOR COASTING' :
            'MOTOR STOPPED';

        q('etsRvMotorStatus').classList.toggle(
            'etsRunning',
            s.kf || s.kr
        );

        q('etsRvPhaseSVG').textContent =
            s.kf
                ? 'L1 → T1 | L2 → T2 | L3 → T3'
                : s.kr
                    ? 'L1 → T3 | L2 → T2 | L3 → T1'
                    : 'Motor supply disconnected';

        q('etsRvInterlock').textContent =
            s.kf
                ? 'KF active: KR command is inhibited by the interlock.'
                : s.kr
                    ? 'KR active: KF command is inhibited by the interlock.'
                    : s.coast
                        ? 'Complete virtual coast-down before another start.'
                        : 'Both contactors released.';


        // Score and diagnosis

        q('etsRvScore').textContent =
            s.score;

        q('etsRvHint').disabled =
            s.hintUsed ||
            s.solved ||
            s.mode === 'challenge';

        q('etsRvSubmit').disabled =
            s.solved;

        q('etsRvDiagnosis').disabled =
            s.solved;


        // Measurement history

        q('etsRvHistory').innerHTML =
            s.history.length

                ? s.history.map(h => `

                    <div class="etsHistoryRow">

                        <div>

                            ${h.test}

                            <small>
                                Command: ${h.command} |
                                STOP: ${h.stop} |
                                KF: ${h.kf} |
                                KR: ${h.kr}
                            </small>

                        </div>

                        <strong>
                            ${h.reading}
                        </strong>

                    </div>

                `).join('')

                : 'No measurements recorded.';
    }


    // Randomized training scenario

    function newScenario() {

        const previous =
            state ? state.fault : null;

        const available =
            ETS_RV_FAULTS.filter(
                f => f[0] !== previous
            );

        const chosen = available[
            Math.floor(
                Math.random() * available.length
            )
        ];

        state = {

            fault: chosen[0],

            mode: q('etsRvMode').value,

            held: '',
            stop: false,

            kf: false,
            kr: false,

            coast: '',

            score: 100,

            hintUsed: false,
            solved: false,

            history: []

        };

        q('etsRvRed').value = '1';

        q('etsRvBlack').value = '0';

        q('etsRvDiagnosis').value = '';

        q('etsRvResult').innerHTML = '';

        q('etsRvHintText').textContent =
            state.mode === 'challenge'

                ? 'Hints unavailable in challenge mode.'

                : 'Hints cost 15 points.';

        clearMeter();
        render();
    }


    // Forward and reverse pushbuttons

    function directionCommand(direction) {

        if (state.stop || state.coast) return;

        if (
            state.held &&
            state.held !== direction
        ) return;

        state.held =
            state.held === direction
                ? ''
                : direction;

        etsRvUpdate(state);

        clearMeter();
        render();
    }


    q('etsRvForward').addEventListener(
        'click',
        () => directionCommand('f')
    );


    q('etsRvReverse').addEventListener(
        'click',
        () => directionCommand('r')
    );


    // STOP pushbutton

    q('etsRvStop').addEventListener(
        'click',
        () => {

            state.stop = !state.stop;

            // Require a fresh start command

            state.held = '';

            etsRvUpdate(state);

            clearMeter();
            render();
        }
    );


    // Complete simulated coast-down

    q('etsRvCoast').addEventListener(
        'click',
        () => {

            state.coast = '';

            state.held = '';

            etsRvUpdate(state);

            clearMeter();
            render();
        }
    );


    // Multimeter measurement

    q('etsRvMeasure').addEventListener(
        'click',
        () => {

            const red = Number(
                q('etsRvRed').value
            );

            const black = Number(
                q('etsRvBlack').value
            );

            const voltage = etsRvVoltage(
                state,
                red,
                black
            );

            const reading =
                voltage === null

                    ? 'FLOAT'

                    : voltage.toFixed(1) + ' V';

            q('etsRvDisplay').textContent =
                reading;

            q('etsRvMeterNote').textContent =
                voltage === null

                    ? 'Floating voltage is indeterminate in this idealized model.'

                    : 'Simulated red-to-black DC voltage.';

            state.history.unshift({

                test: `TP${red} to TP${black}`,

                reading,

                command:
                    state.held === 'f'
                        ? 'Forward'
                        : state.held === 'r'
                            ? 'Reverse'
                            : 'Released',

                stop:
                    state.stop
                        ? 'Pressed'
                        : 'Released',

                kf: state.kf ? 'ON' : 'OFF',

                kr: state.kr ? 'ON' : 'OFF'

            });

            state.history =
                state.history.slice(0, 30);

            render();
        }
    );


    // Probe changes

    q('etsRvRed').addEventListener(
        'change',
        clearMeter
    );

    q('etsRvBlack').addEventListener(
        'change',
        clearMeter
    );


    // Diagnostic hint

    q('etsRvHint').addEventListener(
        'click',
        () => {

            if (
                state.hintUsed ||
                state.solved ||
                state.mode === 'challenge'
            ) return;

            const fault =
                ETS_RV_FAULTS.find(
                    f => f[0] === state.fault
                );

            state.hintUsed = true;

            state.score = Math.max(
                0,
                state.score - 15
            );

            q('etsRvHintText').textContent =
                fault[2];

            render();
        }
    );


    // Submit diagnosis

    q('etsRvSubmit').addEventListener(
        'click',
        () => {

            if (state.solved) return;

            const selected =
                q('etsRvDiagnosis').value;

            if (!selected) {

                q('etsRvResult').innerHTML = `

                    <div class="etsNotice">
                        Select a suspected fault first.
                    </div>

                `;

                return;
            }

            if (selected === state.fault) {

                state.solved = true;

                const fault =
                    ETS_RV_FAULTS.find(
                        f => f[0] === state.fault
                    );

                q('etsRvResult').innerHTML = `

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

                q('etsRvResult').innerHTML = `

                    <div class="etsFailure">

                        <strong>
                            INCORRECT DIAGNOSIS
                        </strong>

                        <p>
                            Continue troubleshooting.
                            Compare both direction circuits,
                            coil voltages and holding
                            contact operation.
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

    q('etsRvNew').addEventListener(
        'click',
        newScenario
    );

    q('etsRvMode').addEventListener(
        'change',
        newScenario
    );

    newScenario();
}
