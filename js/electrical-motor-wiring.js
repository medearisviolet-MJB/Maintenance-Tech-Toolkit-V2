/* ========================================
   MTT V2 - MOTOR WIRING DIAGRAMS
======================================== */

const mttMotorConnections = {
    wyeLow: [
        ["L1", "T1", "T7"],
        ["L2", "T2", "T8"],
        ["L3", "T3", "T9"],
        ["Splice 1", "T4", "T5", "T6"]
    ],

    wyeHigh: [
        ["L1", "T1"],
        ["L2", "T2"],
        ["L3", "T3"],
        ["Splice 1", "T4", "T7"],
        ["Splice 2", "T5", "T8"],
        ["Splice 3", "T6", "T9"]
    ],

    deltaLow: [
        ["L1", "T1", "T6", "T7"],
        ["L2", "T2", "T4", "T8"],
        ["L3", "T3", "T5", "T9"]
    ],

    deltaHigh: [
        ["L1", "T1"],
        ["L2", "T2"],
        ["L3", "T3"],
        ["Splice 1", "T4", "T7"],
        ["Splice 2", "T5", "T8"],
        ["Splice 3", "T6", "T9"]
    ]
};

function mttMotorDiagram(groups) {

    const height = groups.length * 60 + 25;

    const rows = groups.map((group, i) => {

        const y = 45 + i * 60;
        const color = i < 3
            ? "var(--ui-reading)"
            : "var(--amber)";

        const leads = group.slice(1);
        const spacing = Math.min(
            90,
            200 / Math.max(1, leads.length - 1)
        );

        const endX = 135 + (leads.length - 1) * spacing;

        const terminals = leads.map((lead, j) => {

            const x = 135 + j * spacing;

            return `
                <circle cx="${x}" cy="${y}"
                    r="6"
                    fill="var(--ui-panel)"
                    stroke="${color}"
                    stroke-width="2"/>

                <text x="${x}" y="${y - 16}"
                    text-anchor="middle"
                    fill="var(--ui-text)"
                    font-size="14">
                    ${lead}
                </text>
            `;

        }).join("");

        return `
            <g>
                <text x="15" y="${y + 4}"
                    fill="${color}"
                    font-size="13">
                    ${group[0]}
                </text>

                <line x1="100" y1="${y}"
                    x2="${endX}" y2="${y}"
                    stroke="${color}"
                    stroke-width="2"/>

                ${terminals}
            </g>
        `;

    }).join("");

    return `
        <svg viewBox="0 0 360 ${height}"
            class="mttMotorSVG"
            role="img"
            aria-label="Motor lead connection diagram">
            ${rows}
        </svg>
    `;
}

function mttMotorResults(type, voltage) {

    const key = type + voltage;
    const groups = mttMotorConnections[key];

    const rows = groups.map(group => `
        <tr>
            <td>${group[0]}</td>
            <td>${group.slice(1).join(" + ")}</td>
        </tr>
    `).join("");

    return `
        <div class="mttMotorDrawing">
            ${mttMotorDiagram(groups)}
        </div>

        <div class="mttMotorLegend">
            <span>Blue: Supply connections</span>
            <span>Amber: Isolated splices</span>
        </div>

        <h3>Connection Table</h3>

        <table class="mttMotorTable">
            <thead>
                <tr>
                    <th>Connection</th>
                    <th>Motor Leads</th>
                </tr>
            </thead>
            <tbody>
                ${rows}
            </tbody>
        </table>

        <p class="footNote">
            ${voltage === "High"
            ? "Series winding configuration."
            : "Parallel winding configuration."}
            Each splice group must remain separate
            from other groups and the supply.
        </p>
    `;
}

function motorWiringHTML() {

    return `
        <div id="mttMotorWiring">

            <details class="subpanel mttMotorAccordion">

                <summary>9-Lead Three-Phase Motor Connections</summary>

                <p class="footNote">
                    Interactive reference for standard
                    nine-lead dual-voltage motors.
                </p>

                <div class="mttMotorControls">

                    <label>
                        Motor Construction
                        <select id="mttMotorType">
                            <option value="wye">9-Lead Wye</option>
                            <option value="delta">9-Lead Delta</option>
                        </select>
                    </label>

                    <label>
                        Rated Voltage Configuration
                        <select id="mttMotorVoltage">
                            <option value="Low">Low Voltage</option>
                            <option value="High">High Voltage</option>
                        </select>
                    </label>

                </div>

                <div id="mttMotorResult">
                    ${mttMotorResults("wye", "Low")}
                </div>

                <div class="subpanel">
                    <h3>Technical Notes</h3>

                    <p>
                        Nine-lead motors may be internally
                        constructed as Wye or Delta.
                        Lead count alone does not identify
                        the winding configuration.
                    </p>

                    <p>
                        Low and high voltage refer to the
                        motor's actual nameplate ratings.
                    </p>

                    <p>
                        Connect the equipment grounding
                        conductor to the motor frame.
                    </p>

                    <p class="footNote">
                        Reference:
                        <a href="https://acim.nidec.com/motors/usmotors/techdocs/connection-diagrams"
                            target="_blank"
                            rel="noopener noreferrer">
                            Manufacturer Connection Diagrams
                        </a>
                    </p>
                </div>

            </details>

            ${mttIEC6HTML()}

            ${mttMotor12HTML()}

            ${mttSinglePhaseHTML()}

            ${mttServoWiringHTML()}

            ${mttStepperHTML()}

<div class="subpanel mttMotorSafety">

    <h3>Electrical Safety</h3>

    <p>
        Apply lockout/tagout, isolate all energy
        sources and verify absence of voltage
        before working on motor connections.
        Verify the manufacturer's wiring diagram
        before energizing.
    </p>

    <p>
        Motor capacitors may retain hazardous voltage
        after power is disconnected. Follow manufacturer
        discharge procedures and verify absence of stored
        voltage before handling or testing capacitors.
    </p>

    <p>
        Before disconnecting servo motor cables,
        isolate drive power, follow manufacturer
        DC bus discharge procedures, verify absence
        of voltage and secure any suspended loads.

        Do not apply insulation resistance test
        voltage to encoder or feedback electronics.
    </p>

    <p>
        Never connect or disconnect stepper motor
        leads while the driver is energized.

        Isolate power and follow manufacturer
        discharge procedures. Verify winding
        polarity, driver compatibility and current
        settings before energizing the motor.
    </p>

    <p class="footNote">
        These diagrams are educational references.
        Required protection, disconnecting means
        and grounding connections may not be shown.

        The actual equipment manufacturer's
        instructions take precedence.
    </p>

</div>

        </div>
    `;
}

/* Interactive configuration selection */

document.addEventListener("change", function (event) {

    if (
        event.target.id !== "mttMotorType" &&
        event.target.id !== "mttMotorVoltage"
    ) return;

    const type = document.getElementById("mttMotorType");
    const voltage = document.getElementById("mttMotorVoltage");
    const result = document.getElementById("mttMotorResult");

    if (!type || !voltage || !result) return;

    result.innerHTML = mttMotorResults(
        type.value,
        voltage.value
    );

});

/* ========================================
   6-LEAD IEC MOTOR CONNECTIONS
======================================== */

function mttIEC6Diagram(mode) {

    const terminals = [
        "U1", "V1", "W1",
        "W2", "U2", "V2"
    ];

    const positions = [85, 180, 275];

    const supply = positions.map((x, i) => `
        <line x1="${x}" y1="30"
              x2="${x}" y2="105"
              stroke="var(--ui-reading)"
              stroke-width="3"/>

        <text x="${x}" y="22"
              text-anchor="middle"
              fill="var(--ui-reading)"
              font-size="14">
            L${i + 1}
        </text>
    `).join("");

    const jumpers = mode === "wye"
        ? `
            <rect x="72" y="172"
                  width="121" height="26"
                  rx="4" class="mttIECJumper"/>

            <rect x="167" y="172"
                  width="121" height="26"
                  rx="4" class="mttIECJumper"/>
        `
        : positions.map(x => `
            <rect x="${x - 13}" y="92"
                  width="26" height="106"
                  rx="4" class="mttIECJumper"/>
        `).join("");

    const studs = terminals.map((terminal, i) => {

        const x = positions[i % 3];
        const y = i < 3 ? 105 : 185;
        const labelY = i < 3 ? 80 : 216;

        return `
            <circle cx="${x}" cy="${y}"
                    r="14"
                    class="mttIECStud"/>

            <circle cx="${x}" cy="${y}"
                    r="8"
                    class="mttIECNut"/>

            <line x1="${x - 6}" y1="${y}"
                  x2="${x + 6}" y2="${y}"
                  stroke="#34383c"
                  stroke-width="3"/>

            <text x="${x}" y="${labelY}"
                  text-anchor="middle"
                  fill="#ffffff"
                  font-size="13"
                  font-weight="600">
                ${terminal}
            </text>
        `;

    }).join("");

    return `
        <svg viewBox="0 0 360 270"
             class="mttMotorSVG"
             role="img"
             aria-label="Six-lead IEC ${mode} terminal connections">

            <rect x="20" y="45"
                  width="320" height="200"
                  rx="14" class="mttIECHousing"/>

            <rect x="40" y="58"
                  width="280" height="170"
                  rx="8" class="mttIECBoard"/>

            ${supply}
            ${jumpers}
            ${studs}

            <text x="180" y="261"
                  text-anchor="middle"
                  fill="var(--ui-muted)"
                  font-size="10">
                IEC TERMINAL BOARD
            </text>

        </svg>
    `;
}

function mttIEC6Results(mode) {

    const wye = mode === "wye";

    const groups = wye
        ? [
            ["L1", "U1"],
            ["L2", "V1"],
            ["L3", "W1"],
            ["Star Point", "W2 + U2 + V2"]
        ]
        : [
            ["L1", "U1 + W2"],
            ["L2", "V1 + U2"],
            ["L3", "W1 + V2"]
        ];

    return `
        <div class="mttMotorDrawing">
            ${mttIEC6Diagram(mode)}
        </div>

        <div class="mttIECVoltage">
            <small>
                Example: 230 V Delta / 400 V Wye motor
            </small>

            <strong>
                ${wye ? "400" : "230"} VAC
            </strong>

            <small>
                Example rated line voltage
            </small>
        </div>

        <h3>Connection Table</h3>

        <table class="mttMotorTable">
            <thead>
                <tr>
                    <th>Connection</th>
                    <th>Terminals</th>
                </tr>
            </thead>

            <tbody>
                ${groups.map(group => `
                    <tr>
                        <td>${group[0]}</td>
                        <td>${group[1]}</td>
                    </tr>
                `).join("")}
            </tbody>
        </table>

        <p class="footNote">
            ${wye
            ? "Wye: W2, U2 and V2 form a common star point. Do not connect this point to ground or neutral."
            : "Delta: Three separate jumper bars connect the winding ends into a closed delta."}
        </p>

        <p class="footNote">
            Winding voltage:
            ${wye
            ? "Line voltage divided by 1.732."
            : "Equal to line voltage."}
        </p>
    `;
}

function mttIEC6HTML() {

    return `

        <details class="subpanel mttMotorAccordion">

                <summary>6-Lead IEC Motor Connections</summary>

            <p class="footNote">
                Single-speed three-phase motors
                with six accessible winding terminals.
            </p>

            <div class="mttMotorControls">
                <label>
                    Terminal Configuration

                    <select id="mttIEC6Mode">
                        <option value="wye">
                            Wye (Star)
                        </option>

                        <option value="delta">
                            Delta
                        </option>
                    </select>
                </label>
            </div>

            <div id="mttIEC6Result">
                ${mttIEC6Results("wye")}
            </div>

            <p class="footNote">
                Diagram assumes the terminal layout
                shown. Verify terminal markings,
                nameplate voltage, frequency and
                manufacturer instructions.
                Apply LOTO and verify absence of voltage.
                Ground the motor frame.
            </p>

            <p class="footNote">
                Fixed jumper configurations are shown.
                These are not automatic Wye-Delta
                starter wiring diagrams.
            </p>

        </details>
    `;
}

document.addEventListener("change", function (event) {

    if (event.target.id !== "mttIEC6Mode") return;

    const result =
        document.getElementById("mttIEC6Result");

    if (!result) return;

    result.innerHTML =
        mttIEC6Results(event.target.value);

});

/* ========================================
   12-LEAD NEMA MOTOR CONNECTIONS
======================================== */

const mttMotor12Connections = {

    parallelWye: [
        ["L1", "T1", "T7"],
        ["L2", "T2", "T8"],
        ["L3", "T3", "T9"],
        ["Star Point", "T4", "T5", "T6",
            "T10", "T11", "T12"]
    ],

    seriesWye: [
        ["L1", "T1"],
        ["L2", "T2"],
        ["L3", "T3"],
        ["Splice 1", "T4", "T7"],
        ["Splice 2", "T5", "T8"],
        ["Splice 3", "T6", "T9"],
        ["Star Point", "T10", "T11", "T12"]
    ],

    parallelDelta: [
        ["L1", "T1", "T6", "T7", "T12"],
        ["L2", "T2", "T4", "T8", "T10"],
        ["L3", "T3", "T5", "T9", "T11"]
    ],

    seriesDelta: [
        ["L1", "T1", "T12"],
        ["L2", "T2", "T10"],
        ["L3", "T3", "T11"],
        ["Splice 1", "T4", "T7"],
        ["Splice 2", "T5", "T8"],
        ["Splice 3", "T6", "T9"]
    ]

};

const mttMotor12Descriptions = {

    parallelWye:
        "Parallel Wye: Two winding sections per phase " +
        "connected in parallel with a common star point.",

    seriesWye:
        "Series Wye: Two winding sections per phase " +
        "connected in series with a common star point.",

    parallelDelta:
        "Parallel Delta: Two parallel winding sections " +
        "form each side of the Delta connection.",

    seriesDelta:
        "Series Delta: Two series-connected winding " +
        "sections form each side of the Delta connection."

};

function mttMotor12Results(mode) {

    const groups = mttMotor12Connections[mode];

    if (!groups) return "";

    const rows = groups.map(group => `
        <tr>
            <td>${group[0]}</td>
            <td>${group.slice(1).join(" + ")}</td>
        </tr>
    `).join("");

    return `
        <div class="mttMotorDrawing">
            ${mttMotorDiagram(groups)}
        </div>

        <div class="mttMotorLegend">
            <span>Blue: Supply connections</span>
            <span>Amber: Isolated connection groups</span>
        </div>

        <h3>Connection Table</h3>

        <table class="mttMotorTable">
            <thead>
                <tr>
                    <th>Connection</th>
                    <th>Motor Leads</th>
                </tr>
            </thead>

            <tbody>
                ${rows}
            </tbody>
        </table>

        <p class="footNote">
            ${mttMotor12Descriptions[mode]}
        </p>

        <p class="footNote">
            Keep each listed connection group separate
            from all other groups. Insulate connections
            using appropriately rated materials.
        </p>
    `;
}

function mttMotor12HTML() {

    return `
        <details class="subpanel mttMotorAccordion">

            <summary>
                12-Lead NEMA Motor Connections
            </summary>

            <p class="footNote">
                Reference for single-speed three-phase
                motors with twelve accessible winding leads
                and conventional NEMA lead identification.
            </p>

            <div class="mttMotorControls">

                <label>
                    Winding Configuration

                    <select id="mttMotor12Mode">

                        <option value="parallelWye">
                            Parallel Wye
                        </option>

                        <option value="seriesWye">
                            Series Wye
                        </option>

                        <option value="parallelDelta">
                            Parallel Delta
                        </option>

                        <option value="seriesDelta">
                            Series Delta
                        </option>

                    </select>
                </label>

            </div>

            <div id="mttMotor12Result">
                ${mttMotor12Results("parallelWye")}
            </div>

            <div class="subpanel">

                <h3>Technical Notes</h3>

                <p>
                    A conventional twelve-lead motor has
                    six accessible winding sections.
                </p>

                <p>
                    Series and parallel connections
                    provide a 2:1 voltage ratio within
                    the same winding configuration.
                </p>

                <p>
                    Wye and Delta configurations have
                    different winding voltage relationships.
                    Do not assume they share the same
                    rated line voltage.
                </p>

                <p>
                    Some manufacturers specify two
                    separate star points for Parallel Wye.
                    This reference illustrates the common
                    star-point arrangement.
                </p>

               <p>
                    The referenced Nidec connection plate 488075
                    describes a Wye-start, Delta-run motor.

                    Its Wye configurations are starting connections,
                    not continuous-duty running connections.

                    Continuous Wye operation is permitted only
                    when explicitly supported by the motor nameplate
                    and manufacturer documentation.

                    Never select a winding configuration based
                    solely on lead count or supply voltage.
                </p>

                <p>
                    Never connect the star point to
                    equipment ground or supply neutral.
                    Ground the motor frame separately.
                </p>

                <p>
                    Always verify lead identification,
                    winding polarity, nameplate ratings
                    and the manufacturer's connection diagram.
                </p>

                <p class="footNote">
                    Reference:
                    <a href="https://apps.motorboss.com/connections/488075.pdf"
                       target="_blank"
                       rel="noopener noreferrer">
                        Nidec 12-Lead Connection Plate 488075
                    </a>
                </p>

            </div>

        </details>
    `;
}

/* 12-lead configuration selection */

document.addEventListener("change", function (event) {

    if (event.target.id !== "mttMotor12Mode") return;

    const result =
        document.getElementById("mttMotor12Result");

    if (!result) return;

    result.innerHTML =
        mttMotor12Results(event.target.value);

});

/* ========================================
   SINGLE-PHASE MOTOR CONNECTIONS
======================================== */

const mttSinglePhaseData = {

    csir: {
        name: "Capacitor Start / Induction Run",
        description:
            "The start capacitor and auxiliary winding " +
            "are disconnected by the starting switch " +
            "as the motor accelerates.",
        startCap: true,
        runCap: false
    },

    psc: {
        name: "Permanent Split Capacitor",
        description:
            "The run capacitor and auxiliary winding " +
            "remain connected during starting and running.",
        startCap: false,
        runCap: true
    },

    cscr: {
        name: "Capacitor Start / Capacitor Run",
        description:
            "Both capacitors operate during starting. " +
            "The start capacitor is disconnected as the " +
            "motor accelerates, leaving the run capacitor.",
        startCap: true,
        runCap: true
    }

};

/* Winding schematic symbol */

function mttSPWinding(x, y, label) {

    return `
        <path
            d="M${x} ${y}
               q10 -22 20 0
               q10 -22 20 0
               q10 -22 20 0
               q10 -22 20 0
               q10 -22 20 0"
            fill="none"
            stroke="var(--ui-reading)"
            stroke-width="2"/>

        <text x="${x + 50}" y="${y - 28}"
              text-anchor="middle"
              fill="var(--ui-text)"
              font-size="12">
            ${label}
        </text>
    `;
}

/* Capacitor schematic symbol */

function mttSPCapacitor(x, y, label) {

    return `
        <g stroke="var(--ui-reading)"
           stroke-width="2.5">

            <line x1="${x - 5}" y1="${y - 15}"
                  x2="${x - 5}" y2="${y + 15}"/>

            <line x1="${x + 5}" y1="${y - 15}"
                  x2="${x + 5}" y2="${y + 15}"/>

        </g>

        <text x="${x}" y="${y - 25}"
              text-anchor="middle"
              fill="var(--ui-text)"
              font-size="12">
            ${label}
        </text>
    `;
}

/* Starting switch schematic symbol */

function mttSPSwitch(x, y, starting) {

    const color = starting
        ? "var(--ui-reading)"
        : "var(--amber)";

    return `
        <g stroke="${color}" stroke-width="2">

            <line x1="${x}" y1="${y}"
                  x2="${x + 40}"
                  y2="${starting ? y : y - 22}"/>

            <circle cx="${x}" cy="${y}"
                    r="3"
                    fill="var(--ui-inset)"/>

            <circle cx="${x + 40}" cy="${y}"
                    r="3"
                    fill="var(--ui-inset)"/>

        </g>

        <text x="${x + 20}" y="${y + 24}"
              text-anchor="middle"
              fill="${color}"
              font-size="11">
            ${starting ? "CLOSED" : "OPEN"}
        </text>

        <text x="${x + 20}" y="${y + 40}"
              text-anchor="middle"
              fill="var(--ui-muted)"
              font-size="10">
            Start Switch
        </text>
    `;
}

/* Single-phase circuit generator */

function mttSinglePhaseDiagram(type, stage) {

    const starting = stage === "start";
    const dualCap = type === "cscr";
    const psc = type === "psc";

    const wire = (d) => `
        <path d="${d}"
              fill="none"
              stroke="var(--ui-reading)"
              stroke-width="2"
              stroke-linejoin="round"/>
    `;

    const dot = (x, y) => `
        <circle cx="${x}" cy="${y}"
                r="4"
                fill="var(--ui-reading)"/>
    `;

    let auxiliaryCircuit = "";

    if (dualCap) {

        auxiliaryCircuit = `

            ${wire("M30 90 V270")}
            ${wire("M30 150 H125")}
            ${mttSPCapacitor(130, 150, "C-RUN")}
            ${wire("M135 150 H315 V270")}

            ${wire("M30 270 H125")}
            ${mttSPCapacitor(130, 270, "C-START")}
            ${wire("M135 270 H220")}

            ${mttSPSwitch(220, 270, starting)}

            ${wire("M260 270 H315")}
            ${wire("M315 210 H350")}

            ${dot(30, 150)}
            ${dot(315, 210)}
        `;

    } else if (psc) {

        auxiliaryCircuit = `

            ${wire("M30 90 V210 H125")}

            ${mttSPCapacitor(130, 210, "C-RUN")}

            ${wire("M135 210 H350")}
        `;

    } else {

        auxiliaryCircuit = `

            ${wire("M30 90 V210 H125")}

            ${mttSPCapacitor(130, 210, "C-START")}

            ${wire("M135 210 H220")}

            ${mttSPSwitch(220, 210, starting)}

            ${wire("M260 210 H350")}
        `;
    }

    return `
        <svg viewBox="0 0 520 340"
             class="mttMotorSVG"
             role="img"
             aria-label="Single-phase motor circuit schematic">

            <text x="30" y="20"
                  text-anchor="middle"
                  fill="var(--ui-reading)"
                  font-size="13">
                L1
            </text>

            <text x="490" y="20"
                  text-anchor="middle"
                  fill="var(--ui-reading)"
                  font-size="13">
                L2 / N
            </text>

            ${wire("M30 32 V90 H210")}

            ${mttSPWinding(210, 90, "MAIN WINDING")}

            ${wire("M310 90 H490 V32")}
            ${wire("M490 90 V210 H450")}

            ${auxiliaryCircuit}

            ${mttSPWinding(350, 210, "AUX WINDING")}

            ${dot(30, 90)}
            ${dot(490, 90)}

        </svg>
    `;
}

/* Connection status and technical information */

function mttSinglePhaseResults(type, stage) {

    const motor = mttSinglePhaseData[type];

    if (!motor) return "";

    const starting = stage === "start";

    const auxiliaryConnected =
        type !== "csir" || starting;

    const rows = [

        ["Main Winding", "Connected"],

        [
            "Auxiliary Winding",
            auxiliaryConnected
                ? "Connected"
                : "Disconnected"
        ],

        [
            "Start Capacitor",
            motor.startCap
                ? (starting ? "Connected" : "Disconnected")
                : "Not Used"
        ],

        [
            "Run Capacitor",
            motor.runCap
                ? "Connected"
                : "Not Used"
        ],

        [
            "Starting Switch",
            motor.startCap
                ? (starting ? "Closed" : "Open")
                : "Not Used"
        ]

    ];

    return `
        <div class="mttMotorDrawing">
            ${mttSinglePhaseDiagram(type, stage)}
        </div>

        <div class="mttIECVoltage">

            <small>SIMULATED OPERATING STATE</small>

            <strong>
                ${starting ? "STARTING" : "RUNNING"}
            </strong>

            <small>${motor.name}</small>

        </div>

        <h3>Circuit Status</h3>

        <table class="mttMotorTable">

            <thead>
                <tr>
                    <th>Component</th>
                    <th>Condition</th>
                </tr>
            </thead>

            <tbody>
                ${rows.map(row => `
                    <tr>
                        <td>${row[0]}</td>
                        <td>${row[1]}</td>
                    </tr>
                `).join("")}
            </tbody>

        </table>

        <p class="footNote">
            ${motor.description}
        </p>

        <p class="footNote">
            Blue lines identify schematic connections,
            not measured voltage or current.
            An open starting switch does not indicate
            that the motor is electrically isolated.
        </p>
    `;
}

/* Single-phase motor accordion */

function mttSinglePhaseHTML() {

    return `
        <details class="subpanel mttMotorAccordion">

            <summary>
                Single-Phase Motor Connections
            </summary>

            <p class="footNote">
                Interactive reference for common
                single-phase induction motor circuits.
            </p>

            <div class="mttMotorControls">

                <label>
                    Motor Type

                    <select id="mttSPType">

                        <option value="csir">
                            Capacitor Start (CSIR)
                        </option>

                        <option value="psc">
                            Permanent Split Capacitor (PSC)
                        </option>

                        <option value="cscr">
                            Capacitor Start / Run (CSCR)
                        </option>

                    </select>
                </label>

                <label>
                    Operating State

                    <select id="mttSPStage">

                        <option value="start">
                            Starting
                        </option>

                        <option value="run">
                            Running
                        </option>

                    </select>
                </label>

            </div>

            <div id="mttSPResult">
                ${mttSinglePhaseResults("csir", "start")}
            </div>

            <div class="subpanel">

                <h3>Technical Notes</h3>

                <p>
                    The auxiliary winding produces a
                    phase-displaced magnetic field
                    that helps establish starting torque.
                </p>

                <p>
                    Start capacitors are designed for
                    intermittent starting duty.
                    Run capacitors are designed for
                    continuous operation.
                </p>

                <p>
                    Starting switches may be centrifugal
                    switches, relays or electronic devices.
                </p>

                <p>
                    Reversible motors generally change
                    direction by reversing one winding
                    relative to the other. Follow the
                    manufacturer connection diagram.
                </p>

                <p>
                    L2 / N represents the second supply
                    conductor. Whether it is a line or
                    neutral depends on the supply system
                    and motor voltage rating.
                </p>

                <p>
                    These simplified diagrams do not show
                    all required protection, disconnects
                    or equipment grounding connections.
                </p>

                <p class="footNote">
                    Reference:
                    <a
                        href="https://www.bodine-electric.com/ac-gearmotors-and-motors-online-handbook/"
                        target="_blank"
                        rel="noopener noreferrer">
                        Bodine Electric Motor Handbook
                    </a>
                </p>

            </div>

        </details>
    `;
}

/* Single-phase selector event handling */

document.addEventListener("change", function (event) {

    if (
        event.target.id !== "mttSPType" &&
        event.target.id !== "mttSPStage"
    ) return;

    const type =
        document.getElementById("mttSPType");

    const stage =
        document.getElementById("mttSPStage");

    const result =
        document.getElementById("mttSPResult");

    if (!type || !stage || !result) return;

    result.innerHTML = mttSinglePhaseResults(
        type.value,
        stage.value
    );

});
/* ========================================
   KINETIX MPL SERVO CONNECTOR REFERENCE
   Rockwell MP-IN001K-EN-P
   September 2024 - Page 17
======================================== */

const mttServoFeedbackPositions = [
    [206, 54],
    [240, 81],
    [258, 120],
    [248, 162],
    [220, 193],
    [180, 207],
    [138, 193],
    [108, 162],
    [100, 120],
    [118, 82],
    [158, 54],
    [180, 94],
    [216, 117],
    [208, 158],
    [152, 158],
    [146, 117],
    [180, 130]
];

const mttServoFeedbackSignals = {

    feedback5: [
        "SIN+", "SIN-",
        "COS+", "COS-",
        "DATA+", "DATA-",
        "Reserved", "Reserved",
        "EPWR_5V", "ECOM",
        "Reserved", "Reserved",
        "TS+", "TS-",
        "Reserved", "Reserved", "Reserved"
    ],

    feedback9: [
        "SIN+", "SIN-",
        "COS+", "COS-",
        "DATA+", "DATA-",
        "Reserved", "Reserved",
        "Reserved", "Reserved",
        "EPWR_9V", "ECOM",
        "TS+", "TS-",
        "Reserved", "Reserved", "Reserved"
    ],

    incremental: [
        "AM+", "AM-",
        "BM+", "BM-",
        "IM+", "IM-",
        "Reserved", "Reserved",
        "EPWR_5V", "ECOM",
        "Reserved", "Reserved",
        "TS+", "TS-",
        "S1", "S2", "S3"
    ]
};

const mttServoPowerPins = [

    ["U", 230, 130, "Motor Phase U"],
    ["V", 180, 80, "Motor Phase V"],
    ["W", 130, 130, "Motor Phase W"],
    ["PE", 180, 180, "Protective Earth"],
    ["-", 120, 70, "MBRK-"],
    ["+", 240, 70, "MBRK+"],
    ["1", 240, 190, "Reserved"],
    ["2", 120, 190, "Reserved"]

];

const mttServoDescriptions = {

    power:
        "M40 eight-contact power/brake connector. " +
        "Applies only to motors equipped with this " +
        "connector style.",

    feedback5:
        "High-resolution encoder: MPL-A3xx through " +
        "MPL-A45xx models listed in MP-IN001K-EN-P.",

    feedback9:
        "High-resolution encoder: MPL-A5xx and MPL-B " +
        "models listed in MP-IN001K-EN-P.",

    incremental:
        "Incremental encoder, feedback option H. " +
        "Verify availability for the exact motor model."

};

/* Retrieve selected connector pin data */

function mttServoGetPins(mode) {

    if (mode === "power") {
        return mttServoPowerPins;
    }

    const signals = mttServoFeedbackSignals[mode];

    if (!signals) return [];

    return mttServoFeedbackPositions.map(
        (position, i) => [
            String(i + 1),
            position[0],
            position[1],
            signals[i]
        ]
    );
}

/* Connector-face SVG generator */

function mttServoConnectorDiagram(mode, selected = "") {

    const pins = mttServoGetPins(mode);

    const contacts = pins.map((pin, i) => {

        const [number, x, y, signal] = pin;

        const active = selected === number;

        const radius =
            mode === "power" && i < 4
                ? 17
                : 10.5;

        const stroke = active
            ? "var(--ui-accent)"
            : signal === "Reserved"
                ? "var(--ui-border)"
                : "var(--ui-muted)";

        return `
            <circle
                cx="${x}" cy="${y}"
                r="${radius}"
                fill="${active
                ? "var(--ui-selection)"
                : "var(--ui-control)"}"
                stroke="${stroke}"
                stroke-width="${active ? 3 : 1.7}"
            />

            <text
                x="${x}" y="${y + 4}"
                text-anchor="middle"
                fill="var(--ui-text)"
                font-size="11"
                font-weight="600">
                ${number}
            </text>
        `;

    }).join("");

    return `
        <svg
            viewBox="0 0 360 270"
            class="mttMotorSVG"
            role="img"
            aria-label="Servo motor connector reference">

            <circle
                cx="180" cy="130" r="112"
                fill="var(--ui-control)"
                stroke="var(--ui-muted)"
                stroke-width="2"
            />

            <circle
                cx="180" cy="130" r="101"
                fill="var(--ui-inset)"
                stroke="var(--ui-border)"
                stroke-width="2"
            />

            <path
                d="M170 29 V37 H190 V29"
                fill="none"
                stroke="var(--ui-muted)"
                stroke-width="3"
            />

            ${contacts}

            <text
                x="180" y="258"
                text-anchor="middle"
                fill="var(--ui-muted)"
                font-size="11">

                ${mode === "power"
            ? "M40 - 8 CONTACTS"
            : "M23 - 17 CONTACTS"}

            </text>

        </svg>
    `;
}

/* Connector diagram and pinout table */

function mttServoWiringResults(mode) {

    const pins = mttServoGetPins(mode);

    return `
        <p class="footNote">
            ${mttServoDescriptions[mode]}
        </p>

        <div
            id="mttServoConnectorDrawing"
            class="mttMotorDrawing">

            ${mttServoConnectorDiagram(mode)}

        </div>

            <p class="footNote">
                Motor-side connector face reference.
                Contact locations are schematic and not to scale.

                The mating cable plug has a mirrored contact
                arrangement when viewed from its mating face.

                Verify the physical keyway, contact markings,
                motor catalog number and manufacturer drawing
                before making connections.
            </p>

        <div class="mttMotorControls">

            <label>
                Highlight Connector Pin

                <select id="mttServoPinSelect">

                    <option value="">
                        Select a pin
                    </option>

                    ${pins.map(pin => `
                        <option value="${pin[0]}">
                            ${pin[0]} - ${pin[3]}
                        </option>
                    `).join("")}

                </select>
            </label>

        </div>

        <div class="mttIECVoltage">

            <small>SELECTED PIN</small>

            <strong id="mttServoPinReading">
                --
            </strong>

            <small id="mttServoSignalReading">
                Select a connector pin
            </small>

        </div>

        <h3>Connector Pinout &amp; Wire Colors</h3>

        <p class="footNote">
            Cable: ${mttServoCableReference(mode)}
        </p>

        <table class="mttMotorTable">

            <thead>
                <tr>
                    <th>Pin</th>
                    <th>Motor Signal</th>
                    <th>Wire Color</th>
                </tr>
            </thead>

            <tbody>

                ${pins.map(pin => `
                    <tr data-servo-pin="${pin[0]}">
                        <td>${pin[0]}</td>

                        <td>${pin[3]}</td>

                        <td>
                            ${mttServoColorSwatch(
        mode,
        pin[0]
    )}
                        </td>
                    </tr>
                `).join("")}

            </tbody>

        </table>

        <p class="footNote">

                Wire colors apply only to the listed
                Rockwell cable catalog numbers.

                Motor-side signal assignments and cable-side
                conductor assignments are separate references.

                Pins 12 and 14 are linked to pin 10
                in the specified CE and CD feedback cables.

                A reserved motor contact may still have
                a conductor within the cable.

                Do not connect unused conductors.

                Never apply both 5 V and 9 V encoder supplies.

                The CDAF feedback cable is not intended
                for PowerFlex drive applications.

                Verify the exact motor, cable and drive
                documentation before wiring.

        </p>

        <p class="footNote">
            <a
                href="https://literature.rockwellautomation.com/idc/groups/literature/documents/in/2090-in050_-en-p.pdf"
                target="_blank"
                rel="noopener noreferrer">
                Rockwell Cable Wiring Reference
            </a>
            — Tables 4, 7 and 8.
        </p>
    `;
}

/* Main servo wiring accordion */

function mttServoWiringHTML() {

    return `
        <details class="subpanel mttMotorAccordion">

            <summary>
                Servo Motor Wiring &amp; Connector Pinouts
            </summary>

            <p class="footNote">
                Manufacturer-specific motor connector
                references for industrial servo systems.
            </p>

            <div class="subpanel">

                <h3>Allen-Bradley Kinetix MPL</h3>

                <p>
                    100–165 mm frame sizes.
                    Circular DIN connector option 7.
                </p>

            </div>

            <div class="mttMotorControls">

                <label>
                    Connector / Feedback Type

                    <select id="mttServoWiringMode">

                        <option value="power">
                            M40 Power / Brake
                        </option>

                        <option value="feedback5">
                            M23 Feedback - 5V
                        </option>

                        <option value="feedback9">
                            M23 Feedback - 9V
                        </option>

                        <option value="incremental">
                            M23 Feedback - Incremental
                        </option>

                    </select>

                </label>

            </div>

            <div id="mttServoWiringResult">

                ${mttServoWiringResults("power")}

            </div>

            <div class="subpanel">

                <h3>Technical Notes</h3>

                <p>
                    U, V and W are servo drive motor
                    output phases. Do not connect
                    the servo motor directly to
                    incoming AC line power.
                </p>

                <p>
                    PE identifies the protective
                    grounding connection.
                </p>

                <p>
                    MBRK+ and MBRK- identify the
                    optional motor holding brake
                    connections.
                </p>

                <p>
                    SIN, COS and DATA signals are
                    used by the supported
                    high-resolution feedback devices.
                </p>

                <p>
                    EPWR identifies encoder supply
                    voltage. ECOM identifies encoder
                    supply common.
                </p>

                <p>
                    TS+ and TS- identify the motor
                    temperature sensing connections.
                </p>

                <p>
                    Never connect both 5V and 9V
                    encoder supplies. Verify the
                    required voltage for the exact
                    encoder and motor model.
                </p>

                <p>
                    Reserved contacts must not be
                    repurposed.
                </p>

                <p>
                    M23 power/brake connectors and
                    legacy bayonet connectors require
                    their own physical pin diagrams.
                    Do not apply the M40 diagram to
                    those connectors.
                </p>

                <p class="footNote">
                    Manufacturer reference:

                    <a
                        href="https://literature.rockwellautomation.com/idc/groups/literature/documents/in/mp-in001_-en-p.pdf#page=17"
                        target="_blank"
                        rel="noopener noreferrer">

                        Rockwell MP-IN001K-EN-P,
                        September 2024, Page 17

                    </a>
                </p>

            </div>

        </details>
    `;
}

/* Servo connector selection */

document.addEventListener("change", function (event) {

    if (event.target.id === "mttServoWiringMode") {

        const result = document.getElementById(
            "mttServoWiringResult"
        );

        if (!result) return;

        result.innerHTML = mttServoWiringResults(
            event.target.value
        );
    }

    if (event.target.id === "mttServoPinSelect") {

        const mode = document.getElementById(
            "mttServoWiringMode"
        );

        const drawing = document.getElementById(
            "mttServoConnectorDrawing"
        );

        const reading = document.getElementById(
            "mttServoPinReading"
        );

        const signal = document.getElementById(
            "mttServoSignalReading"
        );

        if (!mode || !drawing || !reading || !signal) {
            return;
        }

        const selected = event.target.value;

        // Highlight the selected pin in the table

        document.querySelectorAll(
            '#mttServoWiringResult [data-servo-pin]'
        ).forEach(row => {

            row.classList.toggle(
                'mttServoPinActive',
                selected !== "" &&
                row.dataset.servoPin === selected
            );

        });

        const pin = mttServoGetPins(mode.value)
            .find(item => item[0] === selected);

        drawing.innerHTML = mttServoConnectorDiagram(
            mode.value,
            selected
        );

        reading.textContent =
            pin ? pin[0] : "--";

        signal.textContent = pin ?
            pin[3] + " | Wire: " +
            mttServoWireColor(mode.value, selected) :
            "Select a connector pin";
    }

});
/* ========================================
   KINETIX SERVO CABLE WIRE COLORS
   Rockwell 2090-IN050D-EN-P
   Tables 4, 7 and 8
======================================== */

const mttServoPowerColors = {

    "U": "Brown",
    "V": "Black",
    "W": "Blue",
    "PE": "Green/Yellow",
    "+": "White",
    "-": "Black",
    "1": "Not wired",
    "2": "Not wired"

};

const mttServoFeedbackColors = {

    "1": "Black",
    "2": "White/Black",
    "3": "Red",
    "4": "White/Red",
    "5": "Green",
    "6": "White/Green",
    "7": "Not wired",
    "8": "Not wired",
    "9": "Gray",
    "10": "White/Gray",
    "11": "Orange",
    "12": "Internally linked to pin 10",
    "13": "White/Orange",
    "14": "Internally linked to pin 10",
    "15": "Not wired",
    "16": "Not wired",
    "17": "Not wired"

};

const mttServoIncrementalColors = {

    ...mttServoFeedbackColors,

    "7": "Brown",
    "8": "White/Brown",
    "15": "White/Blue",
    "16": "Yellow",
    "17": "White/Yellow"

};

const mttServoColorPalette = {

    Brown: "#85532c",
    Black: "#111111",
    Blue: "#2675dd",
    Green: "#29934c",
    Yellow: "#f2d52d",
    White: "#ffffff",
    Red: "#d52d30",
    Gray: "#888888",
    Orange: "#ed881f"

};

function mttServoWireColor(mode, pin) {

    const colors =
        mode === "power"
            ? mttServoPowerColors
            : mode === "incremental"
                ? mttServoIncrementalColors
                : mttServoFeedbackColors;

    return colors[pin] || "Not specified";
}

function mttServoColorSwatch(mode, pin) {

    const name = mttServoWireColor(mode, pin);

    const colors = name.split("/").map(
        color => mttServoColorPalette[color]
    );

    if (colors.some(color => !color)) {
        return `<span>${name}</span>`;
    }

    const background = colors.length === 2
        ? `linear-gradient(
            135deg,
            ${colors[0]} 60%,
            ${colors[1]} 60%
          )`
        : colors[0];

    return `
        <span class="mttServoWireLabel">

            <span
                class="mttServoWireSwatch"
                style="background:${background}"
                aria-hidden="true">
            </span>

            <span>${name}</span>

        </span>
    `;
}

function mttServoCableReference(mode) {

    if (mode === "power") {

        return "2090-CPBM7DF-10AAxx / 08AAxx / " +
            "06AAxx / 10AFxx / 08AFxx";
    }

    if (mode === "incremental") {

        return "2090-CFBM7DF-CDAFxx";
    }

    return "2090-CFBM7DF-CEAAxx / CEAFxx";
}
/* ========================================
   STEPPER MOTOR WIRING DIAGRAMS
======================================== */

const mttStepperModes = {

    bipolar4: {
        name: "4-Wire Bipolar",
        type: "single",
        description:
            "Two independent phase windings. " +
            "Each winding connects to one bipolar driver output pair."
    },

    full6: {
        name: "6-Wire Bipolar Full Coil",
        type: "full",
        description:
            "Both halves of each phase winding are used. " +
            "Center taps remain disconnected and insulated."
    },

    half6: {
        name: "6-Wire Bipolar Half Coil",
        type: "half",
        description:
            "One half of each phase winding is used. " +
            "The remaining winding ends are insulated separately."
    },

    unipolar6: {
        name: "6-Wire Unipolar",
        type: "unipolar6",
        description:
            "The center taps connect to the motor supply " +
            "as specified by the compatible unipolar driver."
    },

    series8: {
        name: "8-Wire Bipolar Series",
        type: "series",
        description:
            "Two correctly phased winding sections " +
            "are connected in series per motor phase."
    },

    parallel8: {
        name: "8-Wire Bipolar Parallel",
        type: "parallel",
        description:
            "Two correctly phased winding sections " +
            "are connected in parallel per motor phase."
    },

    unipolar8: {
        name: "8-Wire Unipolar",
        type: "unipolar8",
        description:
            "The two winding sections of each phase " +
            "are joined to form a center tap."
    }

};

/* Schematic helper functions */

function mttStepperWire(d, color = "var(--ui-reading)") {

    return `
        <path d="${d}"
              fill="none"
              stroke="${color}"
              stroke-width="2"
              stroke-linejoin="round"/>
    `;
}

function mttStepperText(x, y, label, color = "var(--ui-text)") {

    return `
        <text x="${x}" y="${y}"
              text-anchor="middle"
              fill="${color}"
              font-size="12">
            ${label}
        </text>
    `;
}

function mttStepperDot(x, y) {

    return `
        <circle cx="${x}" cy="${y}"
                r="3.5"
                fill="var(--ui-reading)"/>
    `;
}

function mttStepperCoil(x, y, color = "var(--ui-reading)") {

    return mttStepperWire(
        `M${x} ${y}
         q10 -22 20 0
         q10 -22 20 0
         q10 -22 20 0
         q10 -22 20 0
         q10 -22 20 0`,
        color
    );
}

/* Connection table data */

function mttStepperGroups(mode) {

    const groups = [];

    ["A", "B"].forEach(p => {

        switch (mode) {

            case "bipolar4":

                groups.push(
                    [p + "+", p + "1"],
                    [p + "-", p + "2"]
                );

                break;

            case "full6":

                groups.push(
                    [p + "+", p + "1"],
                    [p + "-", p + "2"],
                    ["Insulate", p + "CT"]
                );

                break;

            case "half6":

                groups.push(
                    [p + "+", p + "1"],
                    [p + "-", p + "CT"],
                    ["Insulate", p + "2"]
                );

                break;

            case "unipolar6":

                groups.push(
                    [p + "+ output", p + "1"],
                    [p + "- output", p + "2"],
                    ["+VM common", p + "CT"]
                );

                break;

            case "series8":

                groups.push(
                    [p + "+", p + "1+"],
                    [p + "-", p + "2-"],
                    ["Series splice",
                        p + "1- + " + p + "2+"]
                );

                break;

            case "parallel8":

                groups.push(
                    [p + "+",
                    p + "1+ + " + p + "2+"],

                    [p + "-",
                    p + "1- + " + p + "2-"]
                );

                break;

            case "unipolar8":

                groups.push(
                    [p + "+ output", p + "1+"],
                    [p + "- output", p + "2-"],
                    ["+VM common",
                        p + "1- + " + p + "2+"]
                );

                break;
        }

    });

    return groups;
}

/* Draw one motor phase */

function mttStepperPhase(mode, phase, offset) {

    const type = mttStepperModes[mode].type;

    const muted = "var(--ui-muted)";
    const amber = "var(--amber)";
    const blue = "var(--ui-reading)";

    let circuit = "";

    const left = 60;
    const right = 460;

    if (type === "parallel") {

        circuit = `

            ${mttStepperWire(
            "M60 100 H100 V65 H210"
        )}

            ${mttStepperWire(
            "M100 100 V135 H210"
        )}

            ${mttStepperCoil(210, 65)}
            ${mttStepperCoil(210, 135)}

            ${mttStepperWire(
            "M310 65 H420 V135 H310"
        )}

            ${mttStepperWire(
            "M420 100 H460"
        )}

            ${mttStepperDot(100, 100)}
            ${mttStepperDot(420, 100)}

            ${mttStepperText(
            175, 52, phase + "1+"
        )}

            ${mttStepperText(
            345, 52, phase + "1-"
        )}

            ${mttStepperText(
            175, 157, phase + "2+"
        )}

            ${mttStepperText(
            345, 157, phase + "2-"
        )}

            ${mttStepperText(
            left, 85, phase + "+", blue
        )}

            ${mttStepperText(
            right, 85, phase + "-", blue
        )}
        `;

    } else if (type === "single") {

        circuit = `

            ${mttStepperWire("M60 100 H210")}

            ${mttStepperCoil(210, 100)}

            ${mttStepperWire("M310 100 H460")}

            ${mttStepperText(
            left, 85, phase + "+", blue
        )}

            ${mttStepperText(
            right, 85, phase + "-", blue
        )}

            ${mttStepperText(
            100, 125, phase + "1"
        )}

            ${mttStepperText(
            420, 125, phase + "2"
        )}

            ${mttStepperText(
            260, 140, "Phase winding"
        )}
        `;

    } else {

        const half = type === "half";

        const eightWire =
            type === "series" ||
            type === "unipolar8";

        const unipolar =
            type === "unipolar6" ||
            type === "unipolar8";

        let centerLabel = "";
        let centerBranch = "";

        if (type === "full") {

            centerLabel = phase + "CT - NC";

            centerBranch =
                mttStepperWire("M260 100 V65", amber) +
                mttStepperText(260, 55, centerLabel, amber);

        } else if (half) {

            centerLabel = phase + "- (driver)";

            centerBranch =
                mttStepperWire("M260 100 V65") +
                mttStepperText(260, 55, centerLabel, blue);

        } else if (unipolar) {

            centerLabel = "+VM common";

            centerBranch =
                mttStepperWire("M260 100 V65") +
                mttStepperText(260, 55, centerLabel, blue);

        } else {

            centerBranch =
                mttStepperText(
                    260, 145, "Series splice", amber
                );
        }

        circuit = `

            ${mttStepperWire("M60 100 H120")}

            ${mttStepperCoil(120, 100)}

            ${mttStepperWire("M220 100 H260")}

            ${mttStepperWire(
            "M260 100 H300",
            half ? muted : blue
        )}

            ${mttStepperCoil(
            300, 100, half ? muted : blue
        )}

            ${mttStepperWire(
            "M400 100 H460",
            half ? muted : blue
        )}

            ${mttStepperDot(260, 100)}

            ${centerBranch}

            ${mttStepperText(
            left, 85, phase + "+", blue
        )}

            ${mttStepperText(
            right, 85,
            half ? "NC" : phase + "-",
            half ? amber : blue
        )}

            ${mttStepperText(
            100, 125,
            eightWire ? phase + "1+" : phase + "1"
        )}

            ${mttStepperText(
            420, 125,
            eightWire ? phase + "2-" : phase + "2"
        )}

            ${eightWire
                ? mttStepperText(
                    260, 123,
                    phase + "1- / " + phase + "2+"
                )
                : mttStepperText(
                    260, 123, phase + "CT"
                )
            }
        `;
    }

    return `
        <g transform="translate(0 ${offset})">

            ${mttStepperText(
        260, 23, "PHASE " + phase
    )}

            ${circuit}

            <circle cx="60" cy="100" r="4"
                    fill="var(--ui-inset)"
                    stroke="var(--ui-reading)"
                    stroke-width="2"/>

            <circle cx="460" cy="100" r="4"
                    fill="var(--ui-inset)"
                    stroke="${type === "half"
            ? amber : blue}"
                    stroke-width="2"/>

        </g>
    `;
}

/* Complete two-phase motor schematic */

function mttStepperDiagram(mode) {

    return `
        <svg viewBox="0 0 520 360"
             class="mttMotorSVG"
             role="img"
             aria-label="Two-phase stepper motor winding diagram">

            ${mttStepperPhase(mode, "A", 0)}

            <line x1="20" y1="180"
                  x2="500" y2="180"
                  stroke="var(--ui-border)"
                  stroke-dasharray="5 5"/>

            ${mttStepperPhase(mode, "B", 180)}

        </svg>
    `;
}

/* Main results panel */

function mttStepperResults(mode) {

    const config = mttStepperModes[mode];

    if (!config) return "";

    const groups = mttStepperGroups(mode);

    const unipolar =
        config.type.startsWith("unipolar");

    return `

        <div class="mttMotorDrawing">
            ${mttStepperDiagram(mode)}
        </div>

        <div class="mttIECVoltage">

            <small>REQUIRED DRIVER TYPE</small>

            <strong>
                ${unipolar ? "UNIPOLAR" : "BIPOLAR"}
            </strong>

            <small>${config.name}</small>

        </div>

        <h3>Connection Table &amp; Wire Colors</h3>

        <p class="footNote">
            Color Reference: Oriental Motor
            2-Phase Stepper Motors
        </p>

        <table class="mttMotorTable">

            <thead>
                <tr>
                    <th>Driver / Connection</th>
                    <th>Motor Leads</th>
                    <th>Wire Colors</th>
                </tr>
            </thead>

            <tbody>

                ${groups.map(group => `
                    <tr>
                        <td>${group[0]}</td>

                        <td>${group[1]}</td>

                        <td>
                            ${mttStepperColorSwatch(
        mode,
        group[1]
    )}
                        </td>
                    </tr>
                `).join("")}

            </tbody>

        </table>

        <p class="footNote">
            These wire colors represent the
            documented Oriental Motor configuration.
            Other manufacturers and models may use
            different conductor colors.

            Solid green in this example identifies
            a winding lead, not protective earth.

            Verify the exact motor wiring diagram
            before making connections.
        </p>

        <p class="footNote">
            Reference:
            <a
                href="https://www.orientalmotor.com/products/pdfs/C_VEXTA/St2Intro.pdf#page=7"
                target="_blank"
                rel="noopener noreferrer">
                Oriental Motor - Connection Diagrams
            </a>
        </p>

        <p class="footNote">
            ${config.description}
        </p>

        <p class="footNote">
            NC means no connection.
            Insulate unused leads individually.
            Lead names are illustrative and do not
            represent universal connector pin numbers.
        </p>
    `;
}

/* Stepper motor accordion */

function mttStepperHTML() {

    return `
        <details class="subpanel mttMotorAccordion">

            <summary>
                Stepper Motor Wiring Diagrams
            </summary>

            <p class="footNote">
                Two-phase stepper motor connections
                for compatible industrial motion drivers.
            </p>

            <div class="mttMotorControls">

                <label>
                    Motor Winding Configuration

                    <select id="mttStepperMode">

                        ${Object.entries(mttStepperModes)
            .map(([key, config]) => `
                                <option value="${key}">
                                    ${config.name}
                                </option>
                            `).join("")}

                    </select>

                </label>

            </div>

            <div id="mttStepperResult">
                ${mttStepperResults("bipolar4")}
            </div>

            <div class="subpanel">

                <h3>Winding Identification</h3>

                <table class="mttMotorTable">

                    <thead>
                        <tr>
                            <th>Lead Count</th>
                            <th>Winding Structure</th>
                        </tr>
                    </thead>

                    <tbody>

                        <tr>
                            <td>4-Wire</td>
                            <td>Two independent windings</td>
                        </tr>

                        <tr>
                            <td>6-Wire</td>
                            <td>Two center-tapped windings</td>
                        </tr>

                        <tr>
                            <td>8-Wire</td>
                            <td>Four independent winding sections</td>
                        </tr>

                    </tbody>

                </table>

                <p>
                    With power isolated and the motor
                    disconnected from its driver,
                    resistance measurements can help
                    identify independent winding groups.
                </p>

                <p>
                    On a conventional six-wire motor,
                    resistance from the center tap to
                    either end is approximately half
                    the end-to-end winding resistance.
                </p>

                <p>
                    Resistance measurements alone do
                    not establish winding polarity
                    or magnetic phase alignment.
                </p>

            </div>

            <div class="subpanel">

                <h3>Technical Notes</h3>

                <p>
                    A+ and A- identify the Phase A
                    driver outputs. B+ and B-
                    identify the Phase B outputs.
                </p>

                <p>
                    Bipolar driver outputs are
                    switched winding terminals,
                    not fixed DC supply connections.
                </p>

                <p>
                    Unipolar configurations require
                    a compatible unipolar driver.
                    Follow its manufacturer wiring
                    instructions for common and output
                    connections.
                </p>

                <p>
                    Series connections generally
                    require less phase current than
                    parallel connections but have
                    higher winding inductance.
                </p>

                <p>
                    Parallel connections can improve
                    high-speed performance with a
                    suitably rated driver.
                </p>

                <p>
                    Set driver current according to
                    the motor rating for the selected
                    winding configuration. Verify
                    RMS versus peak current settings.
                </p>

                <p>
                    Motor frame designations such as
                    NEMA 17, NEMA 23 and NEMA 34
                    do not establish voltage, current,
                    wire colors or connector pinouts.
                </p>

                <p>
                    Five-wire common-center-tap motors
                    and five-phase motors are not
                    covered by these diagrams.
                </p>

                <p class="footNote">
                    Manufacturer reference:
                    <a
                        href="https://www.orientalmotor.com/stepper-motors/technology/unipolar-bipolar-connections.html"
                        target="_blank"
                        rel="noopener noreferrer">
                        Oriental Motor Connection Diagrams
                    </a>
                </p>

            </div>

        </details>
    `;
}

/* Configuration selection */

document.addEventListener("change", function (event) {

    if (event.target.id !== "mttStepperMode") return;

    const result = document.getElementById(
        "mttStepperResult"
    );

    if (!result) return;

    result.innerHTML = mttStepperResults(
        event.target.value
    );

});
/* ========================================
   STEPPER MOTOR WIRE COLOR REFERENCE
   Oriental Motor - Catalog Page C-189
======================================== */

const mttStepper4Colors = {

    "A1": "Black",
    "A2": "Green",

    "B1": "Red",
    "B2": "Blue"

};

const mttStepper6Colors = {

    "A1": "Black",
    "ACT": "Yellow",
    "A2": "Green",

    "B1": "Red",
    "BCT": "White",
    "B2": "Blue"

};

const mttStepper8Colors = {

    "A1+": "Black",
    "A1-": "Yellow",
    "A2+": "Orange",
    "A2-": "Green",

    "B1+": "Red",
    "B1-": "White",
    "B2+": "Brown",
    "B2-": "Blue"

};

const mttStepperColorPalette = {

    Black: "#111111",
    Green: "#29934c",
    Red: "#d52d30",
    Blue: "#2675dd",
    Yellow: "#f2d52d",
    White: "#ffffff",
    Orange: "#ed881f",
    Brown: "#85532c"

};

/* Retrieve the correct color library */

function mttStepperWireColors(mode, leads) {

    let colors;

    if (mode === "bipolar4") {

        colors = mttStepper4Colors;

    } else if (
        mode === "full6" ||
        mode === "half6" ||
        mode === "unipolar6"
    ) {

        colors = mttStepper6Colors;

    } else {

        colors = mttStepper8Colors;

    }

    return leads.split(" + ").map(
        lead => colors[lead.trim()] || "Not specified"
    );
}

/* Generate individual wire color swatches */

function mttStepperColorSwatch(mode, leads) {

    const colors = mttStepperWireColors(mode, leads);

    return `
        <div class="mttStepperWireGroup">

            ${colors.map(color => `

                <span class="mttServoWireLabel">

                    <span
                        class="mttServoWireSwatch"
                        style="background:${mttStepperColorPalette[color]
        || "transparent"
        }"
                        aria-hidden="true">
                    </span>

                    <span>${color}</span>

                </span>

            `).join("")}

        </div>
    `;
}