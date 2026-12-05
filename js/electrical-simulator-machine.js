
// =========================================
// MTT V2 - Complete Machine Simulator
// =========================================

const ETS_MC_FAULTS = [

    ['power',
        'Missing 24 VDC control supply',
        'Verify the control supply voltage.'],

    ['guard',
        'Open guard channel 2',
        'Compare both guard safety channels.'],

    ['drive',
        'Active VFD fault',
        'Compare the drive run input with drive status.'],

    ['runWire',
        'Open VFD run conductor',
        'Compare PLC output voltage with VFD input voltage.'],

    ['photoeye',
        'Station photoeye stuck OFF',
        'Compare physical product position with the photoeye input.'],

    ['air',
        'Low air pressure',
        'Inspect the pneumatic pressure permissive.'],

    ['coil',
        'Open solenoid coil',
        'Compare solenoid command voltage with cylinder movement.'],

    ['extended',
        'Extended-position sensor stuck OFF',
        'Compare physical cylinder position with extended feedback.']

];


// =========================================
// Machine Simulation Engine
// =========================================

function etsMcState(fault, mode = 'practice') {

    return {

        fault,
        mode,

        estop: false,
        guard: true,
        safe: false,
        run: false,

        phase: 'idle',

        x: 0,
        cylinder: 0,

        ticks: 0,
        elapsed: 0,
        count: 0,

        alarm: '',

        score: 100,
        hint: false,
        solved: false,

        history: []

    };
}


function etsMcModel(s) {

    const power = s.fault !== 'power';

    const g1 = power && s.guard;

    const g2 =
        g1 && s.fault !== 'guard';

    const clear =
        power && !s.estop && g1 && g2;

    const safe = clear && s.safe;

    const air =
        power && s.fault !== 'air';

    const driveFault =
        s.fault === 'drive';

    const runDO =
        power &&
        safe &&
        s.run &&
        !s.alarm &&
        ['feed', 'discharge'].includes(s.phase);

    const runDI =
        runDO && s.fault !== 'runWire';

    const moving =
        runDI && !driveFault;

    const pe =
        power &&
        s.x >= 40 &&
        s.x <= 60 &&
        s.fault !== 'photoeye';

    const sol =
        power &&
        safe &&
        s.run &&
        !s.alarm &&
        s.phase === 'extend' &&
        air;

    const home =
        power && s.cylinder === 0;

    const ext =
        power &&
        s.cylinder === 100 &&
        s.fault !== 'extended';

    return {

        power,
        g1,
        g2,
        clear,
        safe,
        air,
        driveFault,
        runDO,
        runDI,
        moving,
        pe,
        sol,
        home,
        ext

    };
}


// =========================================
// Stop and Restart Prevention
// =========================================

function etsMcStop(s, reason = '') {

    if (s.run) {

        s.alarm = reason ||
            'Cycle interrupted - virtual recovery required';
    }

    s.run = false;
}


function etsMcSettle(s) {

    if (!etsMcModel(s).clear) {

        s.safe = false;

        etsMcStop(
            s,
            'Safety demand - virtual recovery required'
        );
    }
}


function etsMcStart(s) {

    const m = etsMcModel(s);

    if (
        !m.safe ||
        !m.air ||
        s.run ||
        s.alarm ||
        !m.home ||
        s.phase !== 'idle'
    ) {
        return false;
    }

    s.run = true;

    s.phase = 'feed';

    s.ticks = 0;

    return true;
}


// =========================================
// Sequential Machine Logic
// =========================================

function etsMcAdvance(s, seconds = 1) {

    for (let i = 0; i < seconds; i++) {

        etsMcSettle(s);

        s.elapsed++;

        if (!s.run) continue;

        const m = etsMcModel(s);

        s.ticks++;

        // Conveyor movement

        if (m.moving) {

            s.x = Math.min(
                100,
                s.x + 20
            );
        }

        // Pneumatic cylinder extension

        if (m.sol && s.fault !== 'coil') {

            s.cylinder = Math.min(
                100,
                s.cylinder + 50
            );
        }

        // Normal cylinder retraction

        if (
            s.phase === 'retract' &&
            m.safe &&
            m.air
        ) {

            s.cylinder = Math.max(
                0,
                s.cylinder - 50
            );
        }

        const next = etsMcModel(s);

        let phase = '';

        // Product reaches processing station

        if (s.phase === 'feed' && next.pe) {

            phase = 'extend';

        // Cylinder extension confirmed

        } else if (
            s.phase === 'extend' &&
            next.ext
        ) {

            phase = 'retract';

        // Cylinder returns home

        } else if (
            s.phase === 'retract' &&
            next.home
        ) {

            phase = 'discharge';

        // Product exits machine

        } else if (
            s.phase === 'discharge' &&
            s.x >= 100
        ) {

            s.count++;

            s.run = false;

            s.phase = 'idle';

            s.x = 0;

            s.ticks = 0;

            continue;
        }

        // Sequence transition

        if (phase) {

            s.phase = phase;

            s.ticks = 0;

        } else if (s.ticks >= 6) {

            s.alarm =
                `${s.phase.toUpperCase()} timeout`;

            s.run = false;
        }
    }
}


// Virtual workpiece recovery

function etsMcRecover(s) {

    if (s.run) return;

    s.phase = 'idle';

    s.x = 0;

    s.cylinder = 0;

    s.ticks = 0;

    s.alarm = '';
}


// =========================================
// Virtual Multimeter Points
// =========================================

const ETS_MC_POINTS = [

    ['COM', 'Control common'],
    ['24V', '24 VDC supply'],

    ['G1', 'Guard channel 1'],
    ['G2', 'Guard channel 2'],

    ['RUN_DO', 'PLC conveyor output'],
    ['RUN_DI', 'VFD run input'],

    ['PE', 'Station photoeye signal'],

    ['AIR', 'Pressure switch signal'],

    ['SOL', 'Solenoid coil voltage'],

    ['HOME', 'Cylinder home sensor'],
    ['EXT', 'Cylinder extended sensor']

];


function etsMcVoltages(m) {

    return {

        COM: 0,

        '24V': m.power ? 24 : 0,

        G1: m.g1 ? 24 : 0,
        G2: m.g2 ? 24 : 0,

        RUN_DO: m.runDO ? 24 : 0,
        RUN_DI: m.runDI ? 24 : 0,

        PE: m.pe ? 24 : 0,

        AIR: m.air ? 24 : 0,

        SOL: m.sol ? 24 : 0,

        HOME: m.home ? 24 : 0,
        EXT: m.ext ? 24 : 0

    };
}


// =========================================
// Interactive Machine Graphic
// =========================================

function etsMcGraphic() {

    return `

        <svg viewBox="0 0 680 350"
            xmlns="http://www.w3.org/2000/svg"
            role="img"
            aria-label="Automated pneumatic processing station">

            <rect x="10" y="10"
                width="660" height="330"
                rx="10"
                fill="#111e2d"
                stroke="#475569"/>

            <text x="340" y="32"
                text-anchor="middle"
                fill="#38bdf8"
                font-size="15">

                AUTOMATED PROCESSING STATION

            </text>

            <!-- Safety enclosure -->

            <rect x="205" y="45"
                width="220" height="205"
                rx="5"
                fill="none"
                stroke="#f59e0b"
                stroke-dasharray="6 4"
                stroke-width="2"/>

            <!-- Pneumatic cylinder -->

            <rect x="225" y="55"
                width="55" height="70"
                rx="5"
                fill="#334155"
                stroke="#94a3b8"
                stroke-width="2"/>

            <text x="252" y="78"
                text-anchor="middle"
                fill="#cbd5e1"
                font-size="12">

                CYL 1

            </text>

            <rect id="etsMcRod"
                x="244" y="125"
                width="16" height="12"
                fill="#94a3b8"/>

            <rect id="etsMcTool"
                x="222" y="137"
                width="60" height="12"
                rx="2"
                fill="#64748b"/>

            <!-- Cylinder feedback LEDs -->

            <circle id="etsMcHomeLamp"
                cx="300" cy="70"
                r="6" fill="#64748b"/>

            <text x="315" y="74"
                fill="#cbd5e1"
                font-size="11">HOME</text>

            <circle id="etsMcExtLamp"
                cx="300" cy="110"
                r="6" fill="#64748b"/>

            <text x="315" y="114"
                fill="#cbd5e1"
                font-size="11">EXT</text>

            <!-- Conveyor -->

            <rect x="45" y="195"
                width="585" height="50"
                rx="24"
                fill="#334155"
                stroke="#94a3b8"
                stroke-width="2"/>

            ${Array.from(
                {length: 13},
                (_, i) => `

                    <circle
                        cx="${70 + i * 44}"
                        cy="220"
                        r="17"
                        fill="#172435"
                        stroke="#64748b"/>

                `
            ).join('')}

            <!-- Product -->

            <g id="etsMcProduct">

                <rect x="72" y="155"
                    width="56" height="40"
                    rx="4"
                    fill="#b77945"
                    stroke="#fbbf24"/>

                <text x="100" y="179"
                    text-anchor="middle"
                    fill="#ffffff"
                    font-size="10">

                    PART

                </text>

            </g>

            <!-- Photoeye -->

            <rect x="235" y="265"
                width="35" height="25"
                rx="4"
                fill="#334155"
                stroke="#94a3b8"/>

            <circle id="etsMcPeLamp"
                cx="252" cy="277"
                r="6"
                fill="#64748b"/>

            <path id="etsMcBeam"
                d="M252 265 V195"
                stroke="#38bdf8"
                stroke-width="2"
                stroke-dasharray="5 4"/>

            <text x="252" y="310"
                text-anchor="middle"
                fill="#cbd5e1"
                font-size="11">

                STATION PHOTOEYE

            </text>

            <!-- Conveyor motor -->

            <rect x="530" y="265"
                width="110" height="50"
                rx="6"
                fill="#334155"
                stroke="#94a3b8"/>

            <circle id="etsMcMotorLamp"
                cx="550" cy="290"
                r="7"
                fill="#64748b"/>

            <text x="593" y="294"
                text-anchor="middle"
                fill="#cbd5e1"
                font-size="12">

                M1 / VFD

            </text>

            <!-- Guard state -->

            <text id="etsMcGuardSVG"
                x="405" y="60"
                text-anchor="end"
                fill="#4ade80"
                font-size="11">

                GUARD CLOSED

            </text>

            <text id="etsMcGraphicStatus"
                x="340" y="330"
                text-anchor="middle"
                fill="#38bdf8"
                font-size="12">

                MACHINE IDLE

            </text>

        </svg>

    `;
}


// =========================================
// Simulator HTML
// =========================================

function electricalMachineSimulatorHTML() {

    const options = ETS_MC_POINTS.map(
        ([id, name]) =>
            `<option value="${id}">${name}</option>`
    ).join('');

    return `

        <div id="electricalMachineSimulator"
            style="display:grid;gap:14px;min-width:0">

            <div class="subpanel">

                <h3>
                    Complete Automated Machine Simulator
                </h3>

                <p class="footNote">
                    Troubleshoot an integrated PLC,
                    conveyor and pneumatic processing station.
                </p>

            </div>

            <div class="etSafety">

                <strong>VIRTUAL TRAINING ONLY</strong>

                <p>
                    This is a software simulation,
                    not production PLC or safety logic.
                    Virtual recovery does not represent
                    actual machine recovery procedures.
                    Never bypass safety devices.
                </p>

            </div>

            <!-- Training settings -->

            <div class="etsPanel">

                <label for="etsMcMode">
                    Training Mode
                </label>

                <select id="etsMcMode">

                    <option value="practice">
                        Healthy Practice Circuit
                    </option>

                    <option value="guided">
                        Guided Troubleshooting
                    </option>

                    <option value="challenge">
                        Challenge
                    </option>

                </select>

                <div id="etsMcScore"
                    class="etsScore">100</div>

                <button type="button"
                    data-mc="new">
                    New Scenario
                </button>

                <div id="etsMcService"
                    class="etsNotice">
                </div>

            </div>

            <!-- Virtual HMI -->

            <div class="etsPanel">

                <h4>Machine HMI</h4>

                <div id="etsMcStatus"
                    class="etsMachine">
                    MACHINE IDLE
                </div>

                <div class="etsGrid">

                    <div>

                        <label>Sequence Step</label>

                        <div id="etsMcStep"
                            class="etsMachine">0</div>

                    </div>

                    <div>

                        <label>Production Counter</label>

                        <div id="etsMcCount"
                            class="etsMachine">0</div>

                    </div>

                </div>

                <div id="etsMcAlarm"></div>

                <div class="etsGrid">

                    <button type="button"
                        data-mc="reset">
                        Safety Reset
                    </button>

                    <button type="button"
                        data-mc="start"
                        class="etsGreen">
                        Machine START
                    </button>

                    <button type="button"
                        data-mc="stop"
                        class="etsRed">
                        Machine STOP
                    </button>

                    <button type="button"
                        data-mc="recover">
                        Reset Virtual Workpiece
                    </button>

                </div>

                <p id="etsMcMessage"
                    class="etsSmall">
                </p>

            </div>

            <!-- Machine visualization -->

            <div class="etsPanel">

                <h4>Machine Overview</h4>

                <div class="etsGraphic">
                    ${etsMcGraphic()}
                </div>

                <div class="etsGrid">

                    <button type="button"
                        data-mc="estop"
                        id="etsMcEStop"
                        class="etsRed">

                        Press E-STOP

                    </button>

                    <button type="button"
                        data-mc="guard"
                        id="etsMcGuard">

                        Open Guard

                    </button>

                </div>

                <div class="etsGrid">

                    <button type="button"
                        data-mc="tick">

                        Advance 1 sec

                    </button>

                    <button type="button"
                        data-mc="five">

                        Advance 5 sec

                    </button>

                </div>

                <p id="etsMcTime"
                    class="etsSmall">
                </p>

                <p class="etsSmall">
                    Advance simulated time to move the
                    product and execute the machine sequence.
                </p>

            </div>

            <!-- Sequence monitor -->

            <div class="etsPanel">

                <h4>PLC Sequential Logic</h4>

                ${[

                    ['idle', 'Step 0 - Idle'],
                    ['feed', 'Step 10 - Feed product'],
                    ['extend', 'Step 20 - Extend cylinder'],
                    ['retract', 'Step 30 - Retract cylinder'],
                    ['discharge', 'Step 40 - Discharge product']

                ].map(([id, label]) => `

                    <div id="etsMcSeq-${id}"
                        class="etsMachine"
                        style="font-size:12px">

                        ${label}

                    </div>

                `).join('')}

                <p id="etsMcTimer"
                    class="etsSmall">
                </p>

            </div>

            <!-- PLC input and output monitor -->

            <div class="etsPanel">

                <h4>Live PLC I/O Monitor</h4>

                <div class="etsGrid">

                    ${[

                        ['power','24 VDC Control Power'],
                        ['g1','Guard Channel 1'],
                        ['g2','Guard Channel 2'],
                        ['safe','Safety Enable'],
                        ['air','Air Pressure OK'],
                        ['pe','Station Photoeye'],
                        ['home','Cylinder Home'],
                        ['ext','Cylinder Extended'],
                        ['runDO','PLC Conveyor Output'],
                        ['runDI','VFD Run Input'],
                        ['moving','VFD Run Feedback'],
                        ['sol','Solenoid Output']

                    ].map(([id,label]) => `

                        <div>

                            <label>${label}</label>

                            <div id="etsMcIO-${id}"
                                class="etsMachine"
                                style="font-size:12px">

                                OFF

                            </div>

                        </div>

                    `).join('')}

                </div>

                <div id="etsMcDrive"
                    class="etsMachine">
                    VFD STOPPED
                </div>

            </div>

            <!-- Multimeter -->

            <div class="etsPanel">

                <h4>Digital Multimeter</h4>

                <div class="etsMeter">

                    <div class="etsMeterBrand">
                        MTT DIGITAL MULTIMETER
                    </div>

                    <div id="etsMcMeter"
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
                            Red Probe
                        </label>

                        <select id="etsMcRed">
                            ${options}
                        </select>

                    </div>

                    <div>

                        <label>Black Probe</label>

                        <select id="etsMcBlack">
                            ${options}
                        </select>

                    </div>

                </div>

                <button type="button"
                    data-mc="measure">

                    Take Measurement

                </button>

                <p class="etsSmall">
                    Idealized 24 VDC signal measurements.
                </p>

            </div>

            <details class="etsPanel" open>

                <summary>Measurement History</summary>

                <div id="etsMcHistory"
                    class="etsHistory">
                </div>

            </details>

            <!-- Diagnosis -->

            <div class="etsPanel"
                id="etsMcDiagnosisPanel">

                <h4>Identify the Machine Fault</h4>

                <button type="button"
                    id="etsMcHint"
                    data-mc="hint">

                    Request Diagnostic Hint

                </button>

                <p id="etsMcHintText"
                    class="etsSmall">
                </p>

                <select id="etsMcDiagnosis">

                    <option value="">
                        Select a suspected fault...
                    </option>

                    ${ETS_MC_FAULTS.map(f => `

                        <option value="${f[0]}">
                            ${f[1]}
                        </option>

                    `).join('')}

                </select>

                <button type="button"
                    id="etsMcSubmit"
                    data-mc="submit">

                    Submit Diagnosis

                </button>

                <div id="etsMcResult"
                    aria-live="polite">
                </div>

            </div>

        </div>

    `;
}


// =========================================
// Simulator Initialization
// =========================================

function electricalMachineSimulatorInit() {

    const root = document.getElementById(
        'electricalMachineSimulator'
    );

    if (!root || root.dataset.initialized) return;

    root.dataset.initialized = 'true';

    const q = id =>
        root.querySelector('#' + id);

    let state;


    function indicator(id, active) {

        const el = q(id);

        el.textContent =
            active ? 'ON' : 'OFF';

        el.classList.toggle(
            'etsRunning',
            Boolean(active)
        );
    }


    function lamp(id, active) {

        q(id).setAttribute(
            'fill',
            active ? '#4ade80' : '#64748b'
        );
    }


    function render() {

        const s = state;

        const m = etsMcModel(s);

        const phases = {

            idle: 0,
            feed: 10,
            extend: 20,
            retract: 30,
            discharge: 40

        };

        // HMI status

        const status =
            !m.power ? 'CONTROL POWER LOST' :
            s.alarm ? 'MACHINE ALARM' :
            !m.safe ? 'SAFETY RESET REQUIRED' :
            !m.air ? 'LOW AIR PRESSURE' :
            s.run ? 'CYCLE RUNNING' :
            'READY / IDLE';

        q('etsMcStatus').textContent = status;

        q('etsMcStatus').classList.toggle(
            'etsRunning',
            s.run
        );

        q('etsMcStep').textContent =
            phases[s.phase];

        q('etsMcCount').textContent =
            s.count;

        q('etsMcAlarm').innerHTML =
            s.alarm
                ? `<div class="etsFailure">
                    ${s.alarm}
                   </div>`
                : '';

        q('etsMcTime').textContent =
            `Simulated time: ${s.elapsed} sec`;

        q('etsMcTimer').textContent =
            `Step watchdog: ${s.ticks} / 6 sec`;

        // Sequential logic monitor

        Object.keys(phases).forEach(phase => {

            q('etsMcSeq-' + phase)
                .classList.toggle(
                    'etsRunning',
                    s.phase === phase
                );
        });

        // PLC I/O status

        [

            'power','g1','g2','safe',
            'air','pe','home','ext',
            'runDO','runDI','moving','sol'

        ].forEach(id => {

            indicator(
                'etsMcIO-' + id,
                m[id]
            );
        });

        q('etsMcDrive').textContent =
            !m.power ? 'VFD STATUS UNAVAILABLE' :
            m.driveFault ? 'VFD ACTIVE FAULT' :
            m.moving ? 'VFD RUNNING - 30 Hz' :
            'VFD STOPPED';

        // Physical machine graphic

        q('etsMcProduct').setAttribute(
            'transform',
            `translate(${s.x * 3.8} 0)`
        );

        const travel =
            s.cylinder * 0.18;

        q('etsMcRod').setAttribute(
            'height',
            12 + travel
        );

        q('etsMcTool').setAttribute(
            'y',
            137 + travel
        );

        lamp('etsMcHomeLamp', m.home);

        lamp('etsMcExtLamp', m.ext);

        lamp('etsMcPeLamp', m.pe);

        lamp('etsMcMotorLamp', m.moving);

        q('etsMcGuardSVG').textContent =
            s.guard
                ? 'GUARD CLOSED'
                : 'GUARD OPEN';

        q('etsMcGuardSVG').setAttribute(
            'fill',
            s.guard ? '#4ade80' : '#f87171'
        );

        q('etsMcGraphicStatus').textContent =
            status;

        q('etsMcEStop').textContent =
            s.estop
                ? 'Release E-STOP'
                : 'Press E-STOP';

        q('etsMcGuard').textContent =
            s.guard
                ? 'Open Guard'
                : 'Close Guard';

        // Training score

        q('etsMcScore').textContent =
            s.mode === 'practice'
                ? 'PRACTICE'
                : `${s.score} / 100`;

        q('etsMcDiagnosisPanel').style.display =
            s.mode === 'practice'
                ? 'none'
                : 'grid';

        q('etsMcHint').disabled =
            s.hint ||
            s.solved ||
            s.mode !== 'guided';

        q('etsMcSubmit').disabled =
            s.solved;

        q('etsMcDiagnosis').disabled =
            s.solved;

        // Measurement history

        q('etsMcHistory').innerHTML =
            s.history.length

                ? s.history.map(h => `

                    <div class="etsHistoryRow">

                        <div>

                            ${h.test}

                            <small>

                                Step: ${h.phase} |
                                Time: ${h.time}s

                            </small>

                        </div>

                        <strong>${h.reading}</strong>

                    </div>

                `).join('')

                : 'No measurements recorded.';
    }


    // =====================================
    // New training scenario
    // =====================================

    function newScenario() {

        const mode = q('etsMcMode').value;

        const available =
            ETS_MC_FAULTS.filter(
                f => !state || f[0] !== state.fault
            );

        const selected = available[
            Math.floor(
                Math.random() * available.length
            )
        ];

        state = etsMcState(

            mode === 'practice'
                ? 'healthy'
                : selected[0],

            mode

        );

        q('etsMcRed').value = '24V';

        q('etsMcBlack').value = 'COM';

        q('etsMcDiagnosis').value = '';

        q('etsMcMeter').textContent = '----';

        q('etsMcResult').innerHTML = '';

        q('etsMcMessage').textContent =
            'Perform a safety reset before starting.';

        q('etsMcHintText').textContent =
            mode === 'challenge'
                ? 'Hints unavailable.'
                : 'Hints cost 15 points.';

        q('etsMcService').textContent =
            mode === 'practice'

                ? 'Healthy practice mode. Complete one production cycle.'

                : 'Service call: The processing station cannot complete its production cycle. Identify the hidden fault.';

        render();
    }


    // =====================================
    // Operator Controls
    // =====================================

    root.addEventListener('click', event => {

        const button =
            event.target.closest('[data-mc]');

        if (!button || !root.contains(button)) {
            return;
        }

        const action = button.dataset.mc;

        const s = state;

        let message = '';

        if (action === 'new') {

            newScenario();

            return;
        }

        if (action === 'reset') {

            if (etsMcModel(s).clear) {

                s.safe = true;

                message =
                    'Safety enable restored. Separate START required.';

            } else {

                message =
                    'Reset rejected. Check safety inputs.';
            }
        }

        if (action === 'start') {

            message = etsMcStart(s)

                ? 'Production cycle started.'

                : 'Start rejected. Check permissives, alarm and home position.';
        }

        if (action === 'stop') {

            etsMcStop(s);

            message = 'Normal stop requested.';
        }

        if (action === 'estop') {

            s.estop = !s.estop;

            message =
                'Emergency stop state changed.';
        }

        if (action === 'guard') {

            s.guard = !s.guard;

            message = 'Guard state changed.';
        }

        if (action === 'recover') {

            if (!s.run) {

                etsMcRecover(s);

                message =
                    'Virtual workpiece and cylinder positions reset. Hidden fault remains.';

            } else {

                message =
                    'Stop the virtual machine first.';
            }
        }

        if (action === 'tick') {

            etsMcAdvance(s, 1);
        }

        if (action === 'five') {

            etsMcAdvance(s, 5);
        }

        // Virtual voltage measurements

        if (action === 'measure') {

            const volts = etsMcVoltages(
                etsMcModel(s)
            );

            const red = q('etsMcRed').value;

            const black = q('etsMcBlack').value;

            const reading =
                (volts[red] - volts[black])
                    .toFixed(1) + ' V';

            q('etsMcMeter').textContent =
                reading;

            s.history.unshift({

                test: `${red} to ${black}`,

                reading,

                phase: s.phase,

                time: s.elapsed

            });

            s.history = s.history.slice(0, 30);

            render();

            return;
        }

        // Diagnostic hints

        if (action === 'hint') {

            if (
                s.mode !== 'guided' ||
                s.hint ||
                s.solved
            ) return;

            s.hint = true;

            s.score = Math.max(
                0,
                s.score - 15
            );

            q('etsMcHintText').textContent =
                ETS_MC_FAULTS.find(
                    f => f[0] === s.fault
                )[2];

            render();

            return;
        }

        // Fault diagnosis

        if (action === 'submit') {

            if (
                s.solved ||
                s.mode === 'practice'
            ) return;

            const selected =
                q('etsMcDiagnosis').value;

            if (!selected) {

                q('etsMcResult').textContent =
                    'Select a suspected fault first.';

                return;
            }

            if (selected === s.fault) {

                s.solved = true;

                const fault =
                    ETS_MC_FAULTS.find(
                        f => f[0] === s.fault
                    );

                q('etsMcResult').innerHTML = `

                    <div class="etsSuccess">

                        <strong>
                            CORRECT DIAGNOSIS
                        </strong>

                        <h4>${fault[1]}</h4>

                        <p>${fault[2]}</p>

                        <p>
                            Final score:
                            ${s.score}/100
                        </p>

                    </div>

                `;

            } else {

                s.score = Math.max(
                    0,
                    s.score - 25
                );

                q('etsMcResult').innerHTML = `

                    <div class="etsFailure">

                        <strong>
                            INCORRECT DIAGNOSIS
                        </strong>

                        <p>
                            Continue troubleshooting.
                            Score penalty: 25 points.
                        </p>

                    </div>

                `;
            }

            render();

            return;
        }

        etsMcSettle(s);

        q('etsMcMeter').textContent = '----';

        q('etsMcMessage').textContent =
            message;

        render();
    });


    q('etsMcMode').addEventListener(
        'change',
        newScenario
    );

    ['etsMcRed', 'etsMcBlack'].forEach(id => {

        q(id).addEventListener('change', () => {

            q('etsMcMeter').textContent = '----';
        });
    });

    newScenario();
}
