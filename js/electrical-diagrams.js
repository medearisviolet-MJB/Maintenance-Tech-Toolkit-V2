
'use strict';

// =========================================
// MTT V2 - Industrial Control Diagrams
// =========================================

// Reusable SVG schematic components

function icdWire(path, color = '#cbd5e1') {
    return `
        <path d="${path}"
            fill="none"
            stroke="${color}"
            stroke-width="2.5"
            stroke-linejoin="round"
            stroke-linecap="round"/>
    `;
}

function icdText(x, y, text, color = '#cbd5e1', size = 13) {
    return `
        <text x="${x}" y="${y}"
            fill="${color}"
            font-size="${size}"
            text-anchor="middle">
            ${text}
        </text>
    `;
}

function icdNode(x, y) {
    return `
        <circle cx="${x}" cy="${y}"
            r="4" fill="#e2e8f0"/>
    `;
}

function icdContact(x, y, label, terminal, nc = false) {

    return `
        <g transform="translate(${x} ${y})">

            ${icdWire('M-40 0 H-12 M12 0 H40')}

            ${icdWire('M-12 -15 V15 M12 -15 V15')}

            ${nc ? icdWire('M-18 18 L18 -18') : ''}

            ${icdText(0, -26, label, '#38bdf8')}

            ${icdText(0, 34, terminal, '#94a3b8', 11)}

        </g>
    `;
}

function icdBlock(x, y, w, h, title, subtitle) {

    return `
        <rect x="${x}" y="${y}"
            width="${w}" height="${h}"
            rx="5"
            fill="#172435"
            stroke="#94a3b8"
            stroke-width="1.5"/>

        ${icdText(
            x + w / 2,
            y + h / 2 - 5,
            title,
            '#38bdf8'
        )}

        ${icdText(
            x + w / 2,
            y + h / 2 + 15,
            subtitle,
            '#94a3b8',
            11
        )}
    `;
}

function icdSVG(content, height = 300) {

    return `
        <div class="mttICDDiagramWrap">

            <div class="mttICDDiagramToolbar">
                <button type="button"
                        class="mttICDExpandBtn"
                        data-icd-expand>
                    ⛶ EXPAND DIAGRAM
                </button>
            </div>

            <svg
                class="mttICDResponsive"
                viewBox="0 0 640 ${height}"
                preserveAspectRatio="xMidYMid meet"
                xmlns="http://www.w3.org/2000/svg"
                role="img">

                ${content}

            </svg>

        </div>
    `;
}

// =========================================
// Diagram 1 - Three-Wire Motor Starter
// =========================================

function icdMotorStarter() {

    return icdSVG(`

        ${icdText(320, 24, '24 VDC CONTROL CIRCUIT',
            '#38bdf8', 16)}

        <!-- Control supply rails -->

        ${icdWire('M30 55 V250', '#ef4444')}
        ${icdWire('M610 55 V250', '#60a5fa')}

        ${icdText(30, 44, '+24 V', '#f87171')}
        ${icdText(610, 44, '0 V', '#93c5fd')}

        <!-- Control circuit -->

        ${icdWire('M30 105 H55')}

        ${icdContact(95, 105, 'STOP', 'NC 11-12', true)}

        ${icdWire('M135 105 H160')}

        ${icdContact(200, 105, 'OL', 'NC 95-96', true)}

        ${icdWire('M240 105 H270 H290')}

        ${icdContact(330, 105, 'START', 'NO 13-14')}

        ${icdWire('M370 105 H395 H460')}

        <!-- Seal-in branch -->

        ${icdWire('M270 105 V205 H290')}

        ${icdContact(330, 205, 'M AUX', 'NO 13-14')}

        ${icdWire('M370 205 H395 V105')}

        ${icdNode(270, 105)}
        ${icdNode(395, 105)}

        <!-- Contactor coil -->

        ${icdBlock(460, 82, 100, 46, 'M COIL', '24 VDC')}

        ${icdText(450, 94, 'A1', '#94a3b8', 11)}
        ${icdText(570, 94, 'A2', '#94a3b8', 11)}

        ${icdWire('M560 105 H610')}

        ${icdText(330, 265, 'HOLDING / SEAL-IN CONTACT',
            '#94a3b8', 12)}

    `, 290);
}


// =========================================
// Diagram 2 - PLC Interposing Relay
// =========================================

function icdRelayCircuit() {

    return icdSVG(`

        ${icdText(320, 24, '24 VDC SOURCING PLC OUTPUT',
            '#38bdf8', 16)}

        <!-- PLC module -->

        ${icdBlock(75, 65, 150, 85,
            'PLC OUTPUT', 'PNP / SOURCING')}

        ${icdWire('M25 105 H75', '#ef4444')}

        ${icdText(45, 87, '+24 V', '#f87171', 11)}

        ${icdText(150, 166, 'Field supply / common',
            '#94a3b8', 11)}

        <!-- Relay coil -->

        ${icdWire('M225 105 H330')}

        ${icdText(260, 91, 'OUT 0', '#38bdf8', 12)}

        ${icdBlock(330, 82, 120, 46,
            'CR1 COIL', '24 VDC')}

        ${icdWire('M450 105 H610', '#60a5fa')}

        ${icdText(320, 94, 'A1', '#94a3b8', 11)}
        ${icdText(460, 94, 'A2', '#94a3b8', 11)}

        ${icdText(605, 91, '0 V', '#93c5fd', 11)}

        <!-- Coil suppression across A1 / A2 -->

        ${icdWire('M310 105 V205 H330')}

        ${icdBlock(330, 180, 120, 50,
            'SUPPRESSION', 'DC coil rated')}

        ${icdWire('M450 205 H475 V105')}

        ${icdNode(310, 105)}
        ${icdNode(475, 105)}

        <!-- Independent relay contact circuit -->

        ${icdText(320, 280, 'RELAY CONTACT / FIELD CIRCUIT',
            '#38bdf8', 15)}

        ${icdWire('M30 345 H155', '#ef4444')}

        ${icdText(50, 325, '+24 V', '#f87171', 12)}

        ${icdContact(195, 345, 'CR1', 'NO 11-14')}

        ${icdWire('M235 345 H365')}

        ${icdBlock(365, 322, 125, 46,
            'FIELD LOAD', '24 VDC')}

        ${icdWire('M490 345 H610', '#60a5fa')}

        ${icdText(600, 325, '0 V', '#93c5fd', 12)}

        ${icdText(320, 405,
            'CR1 coil operates the separate CR1 contact.',
            '#94a3b8', 12)}

    `, 430);
}


// =========================================
// Diagram 3 - SSR Heater Control
// =========================================

function icdHeaterCircuit() {

    return icdSVG(`

        ${icdText(320, 24, 'SSR HEATER CONTROL',
            '#38bdf8', 16)}

        <!-- Control signal -->

        ${icdBlock(35, 55, 175, 65,
            'TEMP CONTROLLER', 'DC control output')}

        ${icdBlock(310, 55, 145, 65,
            'SSR INPUT', 'DC signal')}

        ${icdWire('M210 75 H310', '#ef4444')}
        ${icdWire('M210 100 H310', '#60a5fa')}

        ${icdText(260, 66, '+', '#f87171')}
        ${icdText(260, 116, '−', '#93c5fd')}

        <!-- Isolated switching relationship -->

        <path d="M382 120 V170"
            stroke="#64748b"
            stroke-width="2"
            stroke-dasharray="5 5"/>

        ${icdText(455, 147, 'Isolated control',
            '#94a3b8', 11)}

        <!-- Protected power circuit -->

        ${icdText(320, 200, 'AC HEATER POWER CIRCUIT',
            '#38bdf8', 14)}

        ${icdWire('M20 270 H55', '#f59e0b')}

        ${icdText(25, 250, 'L1', '#fbbf24')}

        ${icdBlock(55, 245, 100, 50,
            'PROTECTION', 'Upstream')}

        ${icdWire('M155 270 H190')}

        ${icdContact(230, 270, 'K1', 'Power contact')}

        ${icdWire('M270 270 H315')}

        ${icdBlock(315, 245, 120, 50,
            'SSR OUTPUT', 'AC switching')}

        ${icdWire('M435 270 H475')}

        ${icdBlock(475, 245, 100, 50,
            'HEATER', 'Resistive load')}

        ${icdWire('M575 270 H615', '#f59e0b')}

        ${icdText(615, 250, 'L2', '#fbbf24')}

        <!-- High-limit shutdown concept -->

        ${icdBlock(140, 355, 180, 65,
            'HIGH LIMIT', 'Independent shutdown')}

        <path d="M230 355 V310"
            stroke="#f87171"
            stroke-width="2"
            stroke-dasharray="5 5"/>

        ${icdText(430, 380, 'High limit commands',
            '#f87171', 12)}

        ${icdText(430, 397, 'K1 shutdown',
            '#f87171', 12)}

        ${icdText(320, 458,
            'Functional schematic - shutdown wiring omitted.',
            '#94a3b8', 12)}

    `, 480);
}


// =========================================
// Diagram 4 - Control Transformer
// =========================================

function icdTransformerCircuit() {

    return icdSVG(`

        ${icdText(320, 24, 'CONTROL POWER TRANSFORMER',
            '#38bdf8', 16)}

        ${icdText(100, 60, '480 VAC PRIMARY',
            '#fbbf24', 14)}

        ${icdText(525, 60, '120 VAC SECONDARY',
            '#38bdf8', 14)}

        <!-- Primary protection -->

        ${icdText(25, 110, 'L1', '#fbbf24')}
        ${icdText(25, 260, 'L2', '#fbbf24')}

        ${icdWire('M25 130 H60', '#f59e0b')}
        ${icdWire('M25 240 H60', '#f59e0b')}

        ${icdBlock(60, 107, 100, 46,
            'FU1', 'Primary fuse')}

        ${icdBlock(60, 217, 100, 46,
            'FU2', 'Primary fuse')}

        ${icdWire('M160 130 H255')}
        ${icdWire('M160 240 H255')}

        <!-- Primary winding -->

        ${icdText(230, 116, 'H1', '#94a3b8')}
        ${icdText(230, 258, 'H2', '#94a3b8')}

        ${icdWire(
            'M255 130 V145 ' +
            'q35 10 0 20 ' +
            'q35 10 0 20 ' +
            'q35 10 0 20 ' +
            'q35 10 0 20 V240'
        )}

        <!-- Magnetic core -->

        ${icdWire('M305 130 V240', '#64748b')}
        ${icdWire('M315 130 V240', '#64748b')}

        <!-- Secondary winding -->

        ${icdWire(
            'M365 130 V145 ' +
            'q-35 10 0 20 ' +
            'q-35 10 0 20 ' +
            'q-35 10 0 20 ' +
            'q-35 10 0 20 V240'
        )}

        ${icdText(390, 116, 'X1', '#94a3b8')}
        ${icdText(390, 258, 'X2', '#94a3b8')}

        ${icdWire('M365 130 H430')}

        ${icdBlock(430, 107, 100, 46,
            'FU3', 'Secondary fuse')}

        ${icdWire('M530 130 H580 V165')}

        ${icdBlock(535, 165, 90, 50,
            'CONTROL', '120 V load')}

        ${icdWire('M580 215 V240 H365')}

        ${icdText(310, 292, 'T1 - ISOLATION TRANSFORMER',
            '#94a3b8', 13)}

        ${icdText(320, 325,
            'Grounding, disconnecting means and taps omitted.',
            '#94a3b8', 12)}

    `, 350);
}


// =========================================
// Diagram library
// =========================================

function industrialControlDiagramsHTML() {

    const diagrams = [

        {
            title: 'Three-Wire Motor Starter',
            category: 'Motor Control',
            graphic: icdMotorStarter(),

            operation: [
                'The normally closed STOP and overload contacts permit control current.',
                'Pressing START energizes the motor contactor coil.',
                'The M auxiliary contact closes and maintains the coil circuit.',
                'Pressing STOP or tripping the overload interrupts the coil circuit.'
            ],

            troubleshooting: [
                'Check control supply voltage.',
                'Verify STOP and overload contact status.',
                'Investigate the START command and holding contact.',
                'Compare A1-A2 voltage with the coil rating.'
            ]
        },

        {
            title: 'PLC Interposing Relay',
            category: 'PLC Control',
            graphic: icdRelayCircuit(),

            operation: [
                'A sourcing PLC output energizes a compatible 24 VDC relay coil.',
                'The relay closes its normally open field contact.',
                'The separate contact switches the field load.',
                'Manufacturer-approved coil suppression limits switching transients.'
            ],

            troubleshooting: [
                'Verify PLC output command and field supply.',
                'Compare output voltage with coil voltage.',
                'Check relay contact operation.',
                'Inspect the field load and associated wiring.'
            ]
        },

        {
            title: 'SSR Heating Element Control',
            category: 'Heating Systems',
            graphic: icdHeaterCircuit(),

            operation: [
                'The temperature controller commands the SSR.',
                'The SSR switches AC power to the resistive heating element.',
                'An independently designed high-limit system removes heater power through K1 when required.',
                'An SSR may fail shorted and continue supplying current.'
            ],

            troubleshooting: [
                'Verify controller output demand.',
                'Review SSR input status and heater current.',
                'Investigate unexpected heater current with demand OFF.',
                'Under LOTO, isolate and test element resistance.'
            ]
        },

        {
            title: '480V to 120V Control Transformer',
            category: 'Control Power',
            graphic: icdTransformerCircuit(),

            operation: [
                'The primary receives the rated AC supply voltage.',
                'The transformer transfers energy through its magnetic core.',
                'The secondary provides the configured control voltage.',
                'Primary and secondary protection must match the actual circuit design.'
            ],

            troubleshooting: [
                'Verify transformer nameplate and tap configuration.',
                'Check primary and secondary protective devices.',
                'Compare primary and secondary voltage readings.',
                'Investigate downstream shorts and excessive loading.'
            ]
        }
    ];

    diagrams.push(...icdAdvancedMotorDiagrams());
    diagrams.push(...icdInstrumentationDiagrams());
    diagrams.push(...icdMachineControlDiagrams());
    diagrams.push(...icdMachineSafetyDiagrams());

    const makeList = items => `
        <ul>
            ${items.map(item => `<li>${item}</li>`).join('')}
        </ul>
    `;

    return `

        <div id="industrialControlDiagrams">

            <div class="subpanel">

                <h3>Industrial Control Diagrams</h3>

                <p class="footNote">
                    Electrical schematic reference and
                    industrial troubleshooting training.
                </p>

            </div>

            <div class="etSafety">

                <strong>ELECTRICAL SAFETY</strong>

                <p>
                    Training schematics only. These are
                    simplified functional circuits, not
                    installation drawings. Protection,
                    grounding and terminal assignments
                    must be verified against actual equipment.
                    Follow LOTO and approved electrical
                    safe-work procedures.
                    Never bypass protective devices.
                </p>

            </div>

            ${diagrams.map(item => `

                <details class="icdCard">

                    <summary>

                        <div>
                            <span class="icdCategory">
                                ${item.category}
                            </span>

                            <div class="icdTitle">
                                ${item.title}
                            </div>
                        </div>

                    </summary>

                    <div class="icdBody">

                        <div class="icdGraphic">
                            ${item.graphic}
                        </div>

                        <div class="icdExplanation">
                            <h4>Circuit Operation</h4>
                            ${makeList(item.operation)}
                        </div>

                        <div class="icdTroubleshooting">
                            <h4>Troubleshooting</h4>
                            ${makeList(item.troubleshooting)}
                        </div>

                    </div>

                </details>

            `).join('')}

        </div>
    `;
}

 
// =========================================
// MTT V2 - Advanced Motor Control Diagrams
// =========================================

// Contact definition

function icdAdvContact(label, terminals, nc = false) {
    return { label, terminals, nc };
}

// Parallel contact branches

function icdAdvParallel(...paths) {
    return { paths };
}


// =========================================
// Reusable Control Ladder Generator
// =========================================

function icdAdvLadder(title, rungs, includeStop = true) {

    const rows = [];

    let y = 185;

    rungs.forEach(rung => {

        rows.push({ ...rung, y });

        const hasBranch = rung.groups.some(
            group => Array.isArray(group.paths)
        );

        y += hasBranch ? 175 : 110;
    });

    const lastY = rows[rows.length - 1].y;

    let graphic = `

        ${icdText(320, 25, title, '#38bdf8', 16)}

        ${icdText(25, 55, '+24 VDC', '#f87171', 11)}

        ${icdText(615, 135, '0 VDC', '#93c5fd', 11)}

    `;

    // Common stop and overload circuit

    if (includeStop) {

        graphic += `

            ${icdWire('M20 75 H70', '#ef4444')}

            ${icdContact(
                110, 75,
                'STOP', 'NC 11-12', true
            )}

            ${icdWire('M150 75 H180')}

            ${icdContact(
                220, 75,
                'OL', 'NC 95-96', true
            )}

            ${icdWire('M260 75 H285 V120 H20')}

        `;

    } else {

        graphic += `

            ${icdWire('M20 75 H70', '#ef4444')}

            ${icdContact(
                110, 75,
                'OL', 'NC 95-96', true
            )}

            ${icdWire('M150 75 H285 V120 H20')}

        `;
    }

    // Control rails

    graphic += `

        ${icdWire(`M20 120 V${lastY}`)}

        ${icdWire(
            `M620 150 V${lastY}`,
            '#60a5fa'
        )}

        ${icdText(
            380, 110,
            'Protected control supply',
            '#94a3b8', 11
        )}

    `;

    function drawContact(contact, x, rowY) {

        return `

            ${icdWire(`M${x} ${rowY} h5`)}

            ${icdContact(
                x + 45,
                rowY,
                contact.label,
                contact.terminals,
                contact.nc
            )}

            ${icdWire(`M${x + 85} ${rowY} h5`)}

        `;
    }

    // Generate each control rung

    rows.forEach(row => {

        let x = 45;

        graphic += icdWire(
            `M20 ${row.y} H45`
        );

        row.groups.forEach(group => {

            if (group.paths) {

                const width =
                    Math.max(
                        ...group.paths.map(
                            path => path.length
                        )
                    ) * 90;

                const end = x + width;

                group.paths.forEach((path, index) => {

                    const branchY =
                        row.y + index * 75;

                    if (index > 0) {

                        graphic += icdWire(
                            `M${x} ${row.y} V${branchY}`
                        );

                        graphic += icdWire(
                            `M${end} ${branchY} V${row.y}`
                        );
                    }

                    let bx = x;

                    path.forEach(contact => {

                        graphic += drawContact(
                            contact, bx, branchY
                        );

                        bx += 90;
                    });

                    graphic += icdWire(
                        `M${bx} ${branchY} H${end}`
                    );
                });

                graphic += icdNode(x, row.y);
                graphic += icdNode(end, row.y);

                x = end;

            } else {

                graphic += drawContact(
                    group, x, row.y
                );

                x += 90;
            }
        });

        // Contactor or timer coil

        graphic += `

            ${icdWire(`M${x} ${row.y} H520`)}

            ${icdBlock(
                520,
                row.y - 23,
                80,
                46,
                row.coil,
                '24 VDC'
            )}

            ${icdText(
                512, row.y - 29,
                'A1', '#94a3b8', 10
            )}

            ${icdText(
                608, row.y - 29,
                'A2', '#94a3b8', 10
            )}

            ${icdWire(
                `M600 ${row.y} H620`
            )}

        `;
    });

    const footerY = y + 10;

    graphic += icdText(
        320,
        footerY,
        'Contacts shown in normal, deenergized state.',
        '#94a3b8',
        12
    );

    return icdSVG(graphic, footerY + 25);
}


// =========================================
// Simplified Direct-On-Line Power Circuit
// =========================================

function icdAdvDOLPower() {

    return icdSVG(`

        ${icdText(
            320, 25,
            'THREE-PHASE POWER - SINGLE LINE',
            '#38bdf8', 15
        )}

        ${icdText(
            35, 65,
            'L1 L2 L3', '#fbbf24', 11
        )}

        ${icdWire('M20 105 H65', '#f59e0b')}

        ${icdBlock(
            65, 80, 125, 50,
            'PROTECTION', '3-pole'
        )}

        ${icdWire('M190 105 H225')}

        ${icdBlock(
            225, 80, 105, 50,
            'KM', 'Contactor'
        )}

        ${icdWire('M330 105 H365')}

        ${icdBlock(
            365, 80, 105, 50,
            'OL', 'Overload'
        )}

        ${icdWire('M470 105 H530')}

        <circle cx="565" cy="105" r="35"
            fill="#172435"
            stroke="#94a3b8"
            stroke-width="2"/>

        ${icdText(565, 102, 'M', '#38bdf8', 20)}
        ${icdText(565, 122, '3~', '#94a3b8', 12)}

        ${icdText(
            320, 170,
            'Each power-circuit line represents three phases.',
            '#94a3b8', 12
        )}

    `, 190);
}


// =========================================
// Diagram 5 - Forward / Reverse
// =========================================

function icdAdvReverseControl() {

    const C = icdAdvContact;
    const P = icdAdvParallel;

    return icdAdvLadder(

        'FORWARD / REVERSE CONTROL',

        [
            {
                groups: [

                    C('KR AUX', 'NC 21-22', true),

                    P(
                        [
                            C('REV PB', 'NC', true),
                            C('FWD PB', 'NO')
                        ],
                        [
                            C('KF AUX', 'NO 13-14')
                        ]
                    )
                ],

                coil: 'KF'
            },

            {
                groups: [

                    C('KF AUX', 'NC 21-22', true),

                    P(
                        [
                            C('FWD PB', 'NC', true),
                            C('REV PB', 'NO')
                        ],
                        [
                            C('KR AUX', 'NO 13-14')
                        ]
                    )
                ],

                coil: 'KR'
            }
        ]
    );
}


function icdAdvReversePower() {

    return icdSVG(`

        ${icdText(
            320, 25,
            'FORWARD / REVERSE POWER REFERENCE',
            '#38bdf8', 15
        )}

        ${icdBlock(
            20, 110, 130, 55,
            'PROTECTION', 'L1 / L2 / L3'
        )}

        ${icdWire('M150 137.5 H180 V85 H215')}
        ${icdWire('M180 137.5 V195 H215')}
        ${icdNode(180, 137.5)}

        ${icdBlock(
            215, 55, 120, 60,
            'KF', 'Forward'
        )}

        ${icdBlock(
            215, 165, 120, 60,
            'KR', 'Reverse'
        )}

        <path d="M275 115 V165"
            stroke="#f87171"
            stroke-width="2"
            stroke-dasharray="5 5"/>

        ${icdText(
            275, 137,
            'MECHANICAL',
            '#f87171', 10
        )}

        ${icdText(
            275, 150,
            'INTERLOCK',
            '#f87171', 10
        )}

        ${icdWire('M335 85 H365 V137.5 H390')}
        ${icdWire('M335 195 H365 V137.5')}
        ${icdNode(365, 137.5)}

        ${icdBlock(
            390, 110, 100, 55,
            'OL', 'Overload'
        )}

        ${icdWire('M490 137.5 H530')}

        <circle cx="565" cy="137.5" r="35"
            fill="#172435"
            stroke="#94a3b8"
            stroke-width="2"/>

        ${icdText(565, 135, 'M', '#38bdf8', 20)}
        ${icdText(565, 155, '3~', '#94a3b8', 12)}

        ${icdText(
            320, 260,
            'KF: L1 to T1 | L2 to T2 | L3 to T3',
            '#4ade80', 13
        )}

        ${icdText(
            320, 285,
            'KR: L1 to T3 | L2 to T2 | L3 to T1',
            '#38bdf8', 13
        )}

        ${icdText(
            320, 320,
            'Functional single-line diagram - two phases exchanged.',
            '#94a3b8', 11
        )}

    `, 345);
}


// =========================================
// Diagram 6 - Wye / Delta Starter
// =========================================

function icdAdvWyeDeltaControl() {

    const C = icdAdvContact;
    const P = icdAdvParallel;

    return icdAdvLadder(

        'WYE-DELTA CONTROL - OPEN TRANSITION',

        [
            {
                groups: [
                    P(
                        [C('START', 'NO')],
                        [C('KM AUX', 'NO')]
                    )
                ],

                coil: 'KM'
            },

            {
                groups: [
                    C('KM AUX', 'NO')
                ],

                coil: 'KT'
            },

            {
                groups: [
                    C('KM AUX', 'NO'),
                    C('KT WYE', 'Timed NC', true),
                    C('KD AUX', 'NC', true)
                ],

                coil: 'KY'
            },

            {
                groups: [
                    C('KM AUX', 'NO'),
                    C('KT DELTA', 'Delayed NO'),
                    C('KY AUX', 'NC', true)
                ],

                coil: 'KD'
            }
        ]
    );
}


function icdAdvWyeDeltaPower() {

    return icdSVG(`

        ${icdText(
            320, 25,
            'WYE-DELTA POWER CONNECTION REFERENCE',
            '#38bdf8', 15
        )}

        ${icdBlock(
            35, 60, 155, 55,
            'SUPPLY', 'L1 / L2 / L3'
        )}

        ${icdWire('M190 87.5 H240')}

        ${icdBlock(
            240, 60, 160, 55,
            'KM / OL', 'Main and overload'
        )}

        ${icdWire('M400 87.5 H450')}

        ${icdBlock(
            450, 60, 155, 55,
            'MOTOR', 'U1 / V1 / W1'
        )}

        ${icdText(
            320, 150,
            'Motor winding reference',
            '#94a3b8', 13
        )}

        ${[0, 1, 2].map(index => {

            const x = 160 + index * 160;

            const top = ['U1', 'V1', 'W1'][index];
            const bottom = ['U2', 'V2', 'W2'][index];

            return `

                ${icdText(
                    x, 180, top,
                    '#38bdf8', 13
                )}

                ${icdWire(
                    `M${x} 190 V205`
                )}

                ${icdWire(
                    `M${x} 205 ` +
                    'q25 10 0 20 ' +
                    'q25 10 0 20 ' +
                    'q25 10 0 20',
                    '#f59e0b'
                )}

                ${icdWire(
                    `M${x} 265 V280`
                )}

                ${icdText(
                    x, 300, bottom,
                    '#38bdf8', 13
                )}

            `;

        }).join('')}

        ${icdBlock(
            40, 330, 265, 60,
            'KY - WYE CONTACTOR',
            'Joins U2, V2 and W2'
        )}

        ${icdBlock(
            335, 330, 265, 60,
            'KD - DELTA CONTACTOR',
            'Reconnects winding ends'
        )}

        ${icdText(
            320, 420,
            'Delta: U1-W2 | V1-U2 | W1-V2',
            '#38bdf8', 13
        )}

        ${icdText(
            320, 450,
            'KY and KD require mechanical and electrical interlocking.',
            '#f87171', 12
        )}

        ${icdText(
            320, 477,
            'Use a dedicated wye-delta transition timer.',
            '#94a3b8', 12
        )}

    `, 500);
}


// =========================================
// Diagram 7 - Jog / Run Control
// =========================================

function icdAdvJogControl() {

    const C = icdAdvContact;
    const P = icdAdvParallel;

    return icdAdvLadder(

        'JOG / RUN MOTOR CONTROL',

        [
            {
                groups: [

                    P(
                        [
                            C('START/JOG', 'NO')
                        ],

                        [
                            C('RUN SEL', 'NO'),
                            C('KM AUX', 'NO 13-14')
                        ]
                    )
                ],

                coil: 'KM'
            }
        ]
    );
}


// =========================================
// Diagram 8 - Hand / Off / Auto
// =========================================

function icdAdvHOAControl() {

    const C = icdAdvContact;
    const P = icdAdvParallel;

    return icdAdvLadder(

        'HAND / OFF / AUTO CONTROL',

        [
            {
                groups: [

                    P(
                        [
                            C('HAND', 'NO')
                        ],

                        [
                            C('AUTO', 'NO'),
                            C('DEMAND', 'NO')
                        ]
                    )
                ],

                coil: 'KM'
            }
        ],

        false
    );
}


// =========================================
// Diagram 9 - Two-Wire Motor Control
// =========================================

function icdAdvTwoWireControl() {

    const C = icdAdvContact;

    return icdAdvLadder(

        'TWO-WIRE MOTOR CONTROL',

        [
            {
                groups: [
                    C('PILOT SW', 'Maintained NO')
                ],

                coil: 'KM'
            }
        ],

        false
    );
}


// =========================================
// Advanced Motor Control Library Entries
// =========================================

function icdAdvancedMotorDiagrams() {

    return [

        {
            title: 'Forward / Reverse Motor Starter',

            category: 'Advanced Motor Control',

            graphic:
                icdAdvReverseControl() +
                icdAdvReversePower(),

            operation: [

                'Press FWD to energize the forward contactor KF.',

                'The KF normally open auxiliary contact maintains the forward command.',

                'The KF normally closed auxiliary contact prevents KR from energizing during forward operation.',

                'Press STOP and allow the motor to reach a safe reversing condition before commanding reverse.',

                'The reverse contactor KR exchanges two motor phases to reverse rotation.',

                'Electrical and mechanical interlocks prevent simultaneous contactor closure.'
            ],

            troubleshooting: [

                'Verify control supply and overload status.',

                'Check forward and reverse pushbutton contacts.',

                'Inspect the opposing normally closed auxiliary interlocks.',

                'Verify contactor coil voltage and mechanical operation.',

                'Under LOTO, inspect the mechanical interlock and power connections.',

                'Never defeat the reversing interlocks to force operation.'
            ]
        },

        {
            title: 'Wye-Delta Motor Starter',

            category: 'Advanced Motor Control',

            graphic:
                icdAdvWyeDeltaControl() +
                icdAdvWyeDeltaPower(),

            operation: [

                'KM is the main contactor, KY is the wye contactor and KD is the delta contactor.',

                'Pressing START energizes and maintains KM.',

                'KM auxiliary contacts enable the timer KT and the initial wye circuit.',

                'During starting, KM and KY are closed while KD remains open.',

                'After the starting interval, the dedicated transition timer opens the wye circuit.',

                'Following an adequate break-before-make interval, the delta circuit is enabled.',

                'During normal running, KM and KD remain energized while KY remains open.',

                'The motor must be suitable for wye-delta starting and rated for delta operation at the applied line voltage.'
            ],

            troubleshooting: [

                'Verify the motor nameplate and winding configuration.',

                'Check the main and wye contactor operating sequence.',

                'Verify the timer supply and manufacturer-approved transition settings.',

                'Investigate failure of the wye contactor to release before delta operation.',

                'Inspect opposing electrical and mechanical interlocks under LOTO.',

                'Verify the overload selection and setting for its actual circuit position.',

                'Do not permit simultaneous wye and delta contactor operation.',

                'Use the actual manufacturer starter schematic for timer terminals and power connections.'
            ]
        },

        {
            title: 'Jog / Run Motor Control',

            category: 'Advanced Motor Control',

            graphic:
                icdAdvJogControl() +
                icdAdvDOLPower(),

            operation: [

                'The selector switch determines whether the holding circuit is available.',

                'In JOG mode, the RUN selector contact is open.',

                'The contactor remains energized only while START/JOG is held.',

                'In RUN mode, the selector closes the holding circuit.',

                'The KM auxiliary contact maintains operation after START/JOG is released.',

                'Change operating modes only when the motor is stopped and the command button is released.'
            ],

            troubleshooting: [

                'Verify the selector switch contact positions.',

                'Check whether the holding contact is incorrectly active in JOG mode.',

                'Inspect the START/JOG pushbutton.',

                'Verify the KM auxiliary contact.',

                'Investigate unintended holding-circuit operation before restarting.'
            ]
        },

        {
            title: 'Hand-Off-Auto Motor Control',

            category: 'Automatic Motor Control',

            graphic:
                icdAdvHOAControl() +
                icdAdvDOLPower(),

            operation: [

                'HAND closes the manual command circuit.',

                'OFF opens both selector contacts.',

                'AUTO enables the automatic demand circuit.',

                'The demand contact may represent a pressure switch, float switch or PLC-controlled relay.',

                'The overload contact remains common to both operating modes.',

                'Maintained commands can cause automatic restart after control power returns.'
            ],

            troubleshooting: [

                'Verify the HOA selector position.',

                'Check the HAND and AUTO contact blocks.',

                'Verify the automatic demand signal.',

                'Check whether the overload contact is open.',

                'Verify that required machine permissives are effective in both modes.',

                'OFF is a control state, not an energy-isolation method.'
            ]
        },

        {
            title: 'Two-Wire Motor Control',

            category: 'Automatic Motor Control',

            graphic:
                icdAdvTwoWireControl() +
                icdAdvDOLPower(),

            operation: [

                'A maintained pilot contact controls the motor starter coil.',

                'Closing the pilot contact energizes KM when the overload circuit permits.',

                'Opening the pilot contact removes the command.',

                'No auxiliary holding contact is required.',

                'A maintained demand may restart the motor after power restoration or overload reset.',

                'Applications requiring restart prevention need additional engineered controls.'
            ],

            troubleshooting: [

                'Verify the maintained command contact.',

                'Check control supply and overload status.',

                'Inspect pressure, level or temperature switches where applicable.',

                'Verify contactor coil voltage.',

                'Investigate unexpected automatic restart conditions.',

                'Never use a control switch as a substitute for LOTO.'
            ]
        }

    ];
}

// =========================================
// MTT V2 - Industrial Instrumentation Diagrams
// =========================================

// Reusable instrumentation device

function icdInstDevice(
    x, y, w, h, title, subtitle,
    left = [], right = []
) {

    return `

        <rect x="${x}" y="${y}"
            width="${w}" height="${h}"
            rx="7"
            fill="#172435"
            stroke="#94a3b8"
            stroke-width="1.5"/>

        ${icdText(
            x + w / 2,
            y + 22,
            title,
            '#38bdf8',
            13
        )}

        ${icdText(
            x + w / 2,
            y + 39,
            subtitle,
            '#94a3b8',
            11
        )}

        ${left.map(([label, ty]) => `

            ${icdNode(x, ty)}

            <text x="${x + 10}" y="${ty + 4}"
                fill="#cbd5e1"
                font-size="12">
                ${label}
            </text>

        `).join('')}

        ${right.map(([label, ty]) => `

            ${icdNode(x + w, ty)}

            <text x="${x + w - 10}" y="${ty + 4}"
                text-anchor="end"
                fill="#cbd5e1"
                font-size="12">
                ${label}
            </text>

        `).join('')}
    `;
}


// =========================================
// Diagram 10 - Two-Wire Transmitter
// =========================================

function icdInstTwoWire() {

    return icdSVG(`

        ${icdText(
            320, 25,
            'TWO-WIRE 4-20 mA CURRENT LOOP',
            '#38bdf8', 16
        )}

        ${icdInstDevice(
            20, 55, 140, 180,
            'DC SUPPLY', '24 VDC',
            [],
            [['+', 110], ['0 V', 205]]
        )}

        ${icdInstDevice(
            225, 55, 170, 110,
            'TRANSMITTER', 'Loop powered',
            [['TX+', 110]],
            [['TX-', 110]]
        )}

        ${icdInstDevice(
            480, 55, 140, 180,
            'PLC INPUT', 'Passive current',
            [['AI+', 110], ['AI-', 205]],
            []
        )}

        ${icdWire(
            'M160 110 H225',
            '#ef4444'
        )}

        ${icdWire(
            'M395 110 H480',
            '#4ade80'
        )}

        ${icdText(
            437, 96,
            '4-20 mA', '#4ade80', 11
        )}

        ${icdWire(
            'M480 205 H455 V260 H185 V205 H160',
            '#60a5fa'
        )}

        ${icdText(
            320, 250,
            'SERIES CURRENT LOOP',
            '#94a3b8', 12
        )}

        ${icdText(
            320, 295,
            'Power and measurement share the same loop.',
            '#94a3b8', 12
        )}

    `, 320);
}


// =========================================
// Diagram 11 - Four-Wire Transmitter
// =========================================

function icdInstFourWire() {

    return icdSVG(`

        ${icdText(
            320, 25,
            'FOUR-WIRE 4-20 mA TRANSMITTER',
            '#38bdf8', 16
        )}

        ${icdInstDevice(
            20, 65, 135, 160,
            'DC SUPPLY', '24 VDC',
            [],
            [['+', 130], ['0 V', 190]]
        )}

        ${icdInstDevice(
            215, 65, 190, 160,
            'TRANSMITTER', 'Active isolated output',
            [['PWR+', 130], ['PWR-', 190]],
            [['OUT+', 130], ['OUT-', 190]]
        )}

        ${icdInstDevice(
            480, 65, 140, 160,
            'PLC INPUT', 'Passive current',
            [['AI+', 130], ['AI-', 190]],
            []
        )}

        ${icdWire(
            'M155 130 H215',
            '#ef4444'
        )}

        ${icdWire(
            'M155 190 H215',
            '#60a5fa'
        )}

        ${icdWire(
            'M405 130 H480',
            '#4ade80'
        )}

        ${icdWire(
            'M405 190 H480',
            '#cbd5e1'
        )}

        ${icdText(
            185, 250,
            'POWER PAIR',
            '#94a3b8', 12
        )}

        ${icdText(
            442, 250,
            'SIGNAL PAIR',
            '#4ade80', 12
        )}

        ${icdText(
            320, 290,
            'Do not add a loop supply to this active output.',
            '#fbbf24', 12
        )}

    `, 315);
}


// =========================================
// Diagrams 12 and 13 - RTD Wiring
// =========================================

function icdInstRTD(fourWire = false) {

    const terminals = fourWire
        ? [
            ['EXC+', 100],
            ['SENSE+', 145],
            ['SENSE-', 205],
            ['EXC-', 250]
        ]
        : [
            ['A', 100],
            ['A SENSE', 145],
            ['B', 250]
        ];

    return icdSVG(`

        ${icdText(
            320, 25,
            fourWire
                ? 'FOUR-WIRE RTD CONNECTION'
                : 'THREE-WIRE RTD CONNECTION',
            '#38bdf8', 16
        )}

        <!-- RTD sensing element -->

        <rect x="35" y="75"
            width="135" height="200"
            rx="8"
            fill="#172435"
            stroke="#94a3b8"/>

        ${icdText(
            102, 95,
            'PT100 RTD',
            '#38bdf8', 13
        )}

        ${icdWire(
            'M100 120 V145 ' +
            'l-10 8 l20 12 l-20 12 ' +
            'l20 12 l-10 8 V230',
            '#f59e0b'
        )}

        ${icdNode(100, 120)}
        ${icdNode(100, 230)}

        <!-- Upper RTD leads -->

        ${icdWire(
            'M100 120 H145 V100 H410',
            '#ef4444'
        )}

        ${icdWire(
            'M145 120 V145 H410',
            '#ef4444'
        )}

        ${icdNode(145, 120)}

        <!-- Lower RTD leads -->

        ${fourWire
            ? `

                ${icdWire(
                    'M100 230 H145 V205 H410',
                    '#e2e8f0'
                )}

                ${icdWire(
                    'M145 230 V250 H410',
                    '#e2e8f0'
                )}

                ${icdNode(145, 230)}

            `
            : icdWire(
                'M100 230 H145 V250 H410',
                '#e2e8f0'
            )
        }

        ${icdInstDevice(
            410, 45, 210, 240,
            'RTD INPUT',
            fourWire
                ? 'Four-wire measurement'
                : 'Three-wire compensation',
            terminals,
            []
        )}

        ${icdText(
            280, 88,
            'LEAD 1', '#f87171', 11
        )}

        ${icdText(
            280, 133,
            'LEAD 2', '#f87171', 11
        )}

        ${fourWire
            ? icdText(
                280, 193,
                'LEAD 3', '#cbd5e1', 11
            )
            : ''
        }

        ${icdText(
            280, 238,
            fourWire ? 'LEAD 4' : 'LEAD 3',
            '#cbd5e1', 11
        )}

        ${icdText(
            320, 315,
            'Terminal names and wire colors vary by manufacturer.',
            '#94a3b8', 12
        )}

    `, 340);
}


// =========================================
// Diagram 14 - Thermocouple
// =========================================

function icdInstThermocouple() {

    return icdSVG(`

        ${icdText(
            320, 25,
            'THERMOCOUPLE CONNECTION',
            '#38bdf8', 16
        )}

        <!-- Measuring junction -->

        ${icdWire(
            'M65 170 L135 110 H410',
            '#f59e0b'
        )}

        ${icdWire(
            'M65 170 L135 230 H410',
            '#94a3b8'
        )}

        ${icdNode(65, 170)}

        ${icdText(
            75, 195,
            'HOT JUNCTION',
            '#fbbf24', 11
        )}

        ${icdText(
            250, 98,
            'POSITIVE ALLOY (+)',
            '#fbbf24', 12
        )}

        ${icdText(
            250, 250,
            'NEGATIVE ALLOY (-)',
            '#cbd5e1', 12
        )}

        ${icdInstDevice(
            410, 55, 210, 210,
            'TC INPUT',
            'Type configured in module',
            [['TC+', 110], ['TC-', 230]],
            []
        )}

        ${icdBlock(
            455, 145, 125, 55,
            'CJC',
            'Cold junction'
        )}

        ${icdText(
            320, 300,
            'Use matching thermocouple extension cable.',
            '#94a3b8', 12
        )}

        ${icdText(
            320, 322,
            'No external 24 VDC supply on TC signal terminals.',
            '#fbbf24', 12
        )}

    `, 345);
}


// =========================================
// Diagram 15 - Analog Signal Isolator
// =========================================

function icdInstIsolator() {

    return icdSVG(`

        ${icdText(
            320, 25,
            'GALVANIC SIGNAL ISOLATION',
            '#38bdf8', 16
        )}

        ${icdInstDevice(
            20, 65, 145, 170,
            'TRANSMITTER',
            'Active current output',
            [],
            [['OUT+', 135], ['OUT-', 195]]
        )}

        ${icdInstDevice(
            225, 65, 190, 170,
            'SIGNAL ISOLATOR',
            'Passive IN / Active OUT',
            [['IN+', 135], ['IN-', 195]],
            [['OUT+', 135], ['OUT-', 195]]
        )}

        ${icdInstDevice(
            480, 65, 140, 170,
            'PLC INPUT',
            'Passive current',
            [['AI+', 135], ['AI-', 195]],
            []
        )}

        ${icdWire(
            'M165 135 H225',
            '#4ade80'
        )}

        ${icdWire(
            'M165 195 H225',
            '#cbd5e1'
        )}

        ${icdWire(
            'M415 135 H480',
            '#38bdf8'
        )}

        ${icdWire(
            'M415 195 H480',
            '#cbd5e1'
        )}

        <path d="M320 115 V220"
            stroke="#f59e0b"
            stroke-width="2"
            stroke-dasharray="5 5"/>

        ${icdText(
            320, 260,
            'GALVANIC ISOLATION BARRIER',
            '#fbbf24', 12
        )}

        ${icdText(
            195, 295,
            'INPUT LOOP',
            '#4ade80', 12
        )}

        ${icdText(
            445, 295,
            'OUTPUT LOOP',
            '#38bdf8', 12
        )}

        ${icdText(
            320, 330,
            'Auxiliary device power required; wiring not shown.',
            '#94a3b8', 12
        )}

    `, 355);
}


// =========================================
// Diagram 16 - 0-10 V Analog Signal
// Includes Shield Termination
// =========================================

function icdInstVoltage() {

    return icdSVG(`

        ${icdText(
            320, 25,
            '0-10 V ANALOG VOLTAGE SIGNAL',
            '#38bdf8', 16
        )}

        ${icdInstDevice(
            20, 65, 135, 170,
            'DC SUPPLY',
            '24 VDC',
            [],
            [['+', 130], ['0 V', 190]]
        )}

        ${icdInstDevice(
            215, 65, 180, 170,
            'TRANSMITTER',
            'Voltage output',
            [['PWR+', 130], ['PWR-', 190]],
            [['V OUT', 130], ['SIG RET', 190]]
        )}

        ${icdInstDevice(
            480, 65, 140, 170,
            'PLC INPUT',
            'Voltage mode',
            [['AI+', 130], ['AI-', 190]],
            []
        )}

        ${icdWire(
            'M155 130 H215',
            '#ef4444'
        )}

        ${icdWire(
            'M155 190 H215',
            '#60a5fa'
        )}

        ${icdWire(
            'M395 130 H480',
            '#4ade80'
        )}

        ${icdWire(
            'M395 190 H480',
            '#cbd5e1'
        )}

        <!-- Cable shield -->

        <rect x="405" y="110"
            width="65" height="100"
            rx="8"
            fill="none"
            stroke="#94a3b8"
            stroke-width="1.5"
            stroke-dasharray="5 4"/>

        ${icdText(
            437, 100,
            'SHIELD',
            '#94a3b8', 10
        )}

        <!-- Receiver-side drain termination -->

        ${icdWire(
            'M460 210 V275',
            '#4ade80'
        )}

        ${icdWire(
            'M445 275 H475 M450 282 H470 M455 289 H465',
            '#4ade80'
        )}

        ${icdText(
            460, 308,
            'SHIELD / FE',
            '#4ade80', 11
        )}

        ${icdText(
            260, 270,
            'Insulate unused shield end.',
            '#94a3b8', 12
        )}

        ${icdText(
            320, 340,
            'Shield is not the normal signal return conductor.',
            '#fbbf24', 12
        )}

        ${icdText(
            320, 365,
            'Follow device-specific grounding and EMC requirements.',
            '#94a3b8', 12
        )}

    `, 390);
}


// =========================================
// Instrumentation Diagram Library Entries
// =========================================

function icdInstrumentationDiagrams() {

    return [

        {
            title: 'Two-Wire 4-20 mA Transmitter',

            category: 'Industrial Instrumentation',

            graphic: icdInstTwoWire(),

            operation: [
                'The external DC supply powers the entire current loop.',
                'The transmitter regulates loop current according to the measured process value.',
                'The passive PLC input measures the same series current.',
                'For conventional linear scaling, 4 mA represents 0 percent and 20 mA represents 100 percent.',
                'Available loop voltage must support the transmitter and all series voltage drops.'
            ],

            troubleshooting: [
                'Verify transmitter terminal voltage and polarity.',
                'Check for an open loop or missing power supply.',
                'Verify that the PLC input is configured for current measurement.',
                'Compare measured current with the PLC reading.',
                'Use the 4-20 mA Signal Diagnostics analyzer to evaluate the voltage budget.',
                'Never connect a current-mode meter directly across a voltage supply.'
            ]
        },

        {
            title: 'Four-Wire 4-20 mA Transmitter',

            category: 'Industrial Instrumentation',

            graphic: icdInstFourWire(),

            operation: [
                'Two conductors provide operating power to the transmitter.',
                'Two separate conductors carry the analog current signal.',
                'This example uses an active isolated current output and a passive PLC input.',
                'An additional loop supply is not required for this configuration.'
            ],

            troubleshooting: [
                'Verify transmitter operating power.',
                'Confirm whether the output is active or passive.',
                'Check signal polarity and continuity.',
                'Verify analog input configuration.',
                'Compare transmitter output current with the PLC measurement.',
                'Confirm the permitted receiver burden resistance.'
            ]
        },

        {
            title: 'Three-Wire RTD Connection',

            category: 'Temperature Instrumentation',

            graphic: icdInstRTD(false),

            operation: [
                'An RTD changes resistance as its temperature changes.',
                'A Pt100 element has a nominal resistance of 100 ohms at 0 degrees Celsius.',
                'Two leads connect to one end of the sensing element and one lead connects to the other end.',
                'A compatible three-wire input compensates for lead resistance, typically assuming similar lead resistances.',
                'The RTD input supplies the required measurement excitation.'
            ],

            troubleshooting: [
                'Verify the configured RTD type and wiring mode.',
                'Identify the two leads connected to the same element end.',
                'Under LOTO, isolate the sensor before resistance measurements.',
                'Check for open leads or damaged connectors.',
                'Compare resistance with the correct RTD temperature table.',
                'Investigate unequal lead resistance if temperature readings are inaccurate.'
            ]
        },

        {
            title: 'Four-Wire RTD Connection',

            category: 'Temperature Instrumentation',

            graphic: icdInstRTD(true),

            operation: [
                'Two conductors carry the RTD excitation current.',
                'Two separate conductors measure voltage across the sensing element.',
                'Separate excitation and sense paths minimize lead-resistance measurement error.',
                'Four-wire measurement is commonly used where improved temperature accuracy is required.'
            ],

            troubleshooting: [
                'Verify four-wire mode is supported by the input module.',
                'Confirm excitation and sense terminal assignments.',
                'Check all four conductors for continuity while isolated.',
                'Inspect terminal connections for corrosion or looseness.',
                'Compare isolated sensor resistance with the correct temperature reference.'
            ]
        },

        {
            title: 'Thermocouple Wiring',

            category: 'Temperature Instrumentation',

            graphic: icdInstThermocouple(),

            operation: [
                'Two dissimilar metals produce a small voltage related to temperature difference.',
                'The temperature input measures the thermocouple millivolt signal.',
                'Cold-junction compensation accounts for temperature at the reference junction.',
                'The input must be configured for the correct thermocouple type.',
                'Extension wiring must be compatible with the selected thermocouple type.'
            ],

            troubleshooting: [
                'Verify thermocouple type, such as J, K or T.',
                'Check positive and negative lead polarity.',
                'Investigate open-sensor alarms.',
                'Verify cold-junction compensation operation.',
                'Check extension cable compatibility.',
                'Inspect for electrical noise and unintended grounding paths.'
            ]
        },

        {
            title: '4-20 mA Signal Isolator',

            category: 'Signal Conditioning',

            graphic: icdInstIsolator(),

            operation: [
                'The isolator receives the transmitter current signal.',
                'An independently powered active output reproduces the signal for the receiving input.',
                'Galvanic isolation separates the input and output electrical circuits.',
                'Isolation can reduce problems caused by differing ground potentials.',
                'This example uses a passive isolator input and an active isolator output.'
            ],

            troubleshooting: [
                'Verify isolator auxiliary power.',
                'Confirm active and passive signal configurations.',
                'Compare input current with output current.',
                'Verify configured signal range and output burden.',
                'Check for unintended connections across the isolation barrier.',
                'Do not assume a standard signal isolator is an intrinsically safe barrier.'
            ]
        },

        {
            title: '0-10 V Signal and Cable Shielding',

            category: 'Industrial Instrumentation',

            graphic: icdInstVoltage(),

            operation: [
                'The transmitter produces a voltage proportional to the process measurement.',
                'The PLC measures voltage between its signal input terminals.',
                'For linear 0-10 V scaling, 5 V represents 50 percent of the configured range.',
                'The dedicated signal return provides the measurement reference.',
                'The cable shield helps reduce electrical interference.',
                'The diagram illustrates receiver-end shield termination where specified by the manufacturer.'
            ],

            troubleshooting: [
                'Verify transmitter power and output voltage.',
                'Confirm the PLC input is configured for voltage mode.',
                'Compare voltage at the transmitter and PLC terminals.',
                'Check signal return continuity and common-mode limits.',
                'Inspect shield termination and cable routing.',
                'Investigate interference from nearby motor and VFD power conductors.',
                'Follow manufacturer grounding instructions rather than assuming every shield uses the same termination method.'
            ]
        }

    ];
}

// =========================================
// MTT V2 - Machine Control Diagrams
// =========================================

// Reusable PLC field wiring generator

function icdMachineIO(title, inputs, outputs) {

    const rows = Math.max(
        inputs.length,
        outputs.length,
        1
    );

    const top = 75;
    const bottom = 155 + rows * 90;
    const footer = bottom + 80;

    let graphic = `

        ${icdText(
            320, 25, title,
            '#38bdf8', 16
        )}

        ${icdText(
            25, 48, '+24 V',
            '#f87171', 11
        )}

        ${icdText(
            615, 48, '0 V',
            '#93c5fd', 11
        )}

        ${icdWire(
            `M25 60 V${bottom + 35}`,
            '#ef4444'
        )}

        ${icdWire(
            `M615 60 V${bottom + 35}`,
            '#60a5fa'
        )}

        <!-- PLC enclosure -->

        <rect x="270" y="${top}"
            width="140"
            height="${bottom - top}"
            rx="8"
            fill="#172435"
            stroke="#94a3b8"
            stroke-width="1.5"/>

        ${icdText(
            340, 99, 'PLC',
            '#38bdf8', 16
        )}

        ${icdText(
            295, 120, 'DI',
            '#94a3b8', 11
        )}

        ${icdText(
            385, 120, 'DO',
            '#94a3b8', 11
        )}

        <!-- Generic output field supply -->

        ${icdWire(
            'M25 60 H340 V75',
            '#ef4444'
        )}

        ${icdText(
            370, 68, 'V+',
            '#94a3b8', 10
        )}

        ${icdNode(25, 60)}

    `;


    // Draw PLC digital inputs

    inputs.forEach((input, index) => {

        const y = 165 + index * 90;

        graphic += `

            ${icdWire(
                `M25 ${y} H105`
            )}

            ${icdContact(
                145,
                y,
                input.label,
                input.nc ? 'NC' : 'NO',
                input.nc || false
            )}

            ${icdWire(
                `M185 ${y} H270`
            )}

            ${icdNode(25, y)}
            ${icdNode(270, y)}

            <text x="280" y="${y + 4}"
                font-size="11"
                fill="#cbd5e1">
                ${input.address}
            </text>

        `;
    });


    // Draw PLC digital outputs

    outputs.forEach((output, index) => {

        const y = 165 + index * 90;

        graphic += `

            ${icdNode(410, y)}

            <text x="400" y="${y + 4}"
                text-anchor="end"
                font-size="11"
                fill="#cbd5e1">
                ${output.address}
            </text>

            ${icdWire(
                `M410 ${y} H465`
            )}

            ${icdBlock(
                465,
                y - 24,
                120,
                48,
                output.label,
                output.subtitle || '24 VDC'
            )}

            ${icdWire(
                `M585 ${y} H615`,
                '#60a5fa'
            )}

            ${icdNode(615, y)}

        `;
    });


    // Common reference connection

    graphic += `

        ${icdWire(
            `M340 ${bottom}
             V${bottom + 35}
             H615`,
            '#60a5fa'
        )}

        ${icdNode(615, bottom + 35)}

        ${icdText(
            340,
            bottom - 12,
            '0 V REFERENCES',
            '#94a3b8',
            11
        )}

        ${icdText(
            320,
            footer,
            'Generic sourcing outputs and sinking inputs.',
            '#94a3b8',
            12
        )}

        ${icdText(
            320,
            footer + 22,
            'Protection and device-specific terminals omitted.',
            '#94a3b8',
            11
        )}

    `;

    return icdSVG(graphic, footer + 45);
}


// =========================================
// Diagram 17 - Solenoid Valve Control
// =========================================

function icdMachineSolenoid() {

    return icdMachineIO(

        'PLC SOLENOID VALVE CONTROL',

        [
            {
                label: 'COMMAND',
                address: 'I:0'
            },
            {
                label: 'AIR OK',
                address: 'I:1'
            }
        ],

        [
            {
                label: 'Y1 COIL',
                address: 'O:0',
                subtitle: 'Solenoid 24 VDC'
            }
        ]
    );
}


// =========================================
// Diagram 18 - Pneumatic Cylinder
// =========================================

function icdMachineCylinderPower() {

    return icdSVG(`

        ${icdText(
            320, 25,
            'DOUBLE-ACTING CYLINDER',
            '#38bdf8', 16
        )}

        <!-- Cylinder housing -->

        <rect x="130" y="70"
            width="310" height="95"
            rx="5"
            fill="#172435"
            stroke="#94a3b8"
            stroke-width="2"/>

        <!-- Piston -->

        <rect x="260" y="75"
            width="18" height="85"
            fill="#64748b"
            stroke="#cbd5e1"/>

        <!-- Piston rod -->

        <rect x="278" y="110"
            width="235" height="15"
            rx="2"
            fill="#94a3b8"/>

        ${icdText(
            190, 120, 'CAP END',
            '#38bdf8', 13
        )}

        ${icdText(
            355, 145, 'ROD END',
            '#38bdf8', 13
        )}

        <!-- End position sensors -->

        ${icdBlock(
            130, 40, 95, 28,
            'B1', ''
        )}

        ${icdBlock(
            345, 40, 95, 28,
            'B2', ''
        )}

        ${icdText(
            177, 195,
            'RETRACTED',
            '#94a3b8', 11
        )}

        ${icdText(
            392, 195,
            'EXTENDED',
            '#94a3b8', 11
        )}

        <!-- Cylinder work ports -->

        ${icdWire(
            'M155 165 V220 H250 V265',
            '#38bdf8'
        )}

        ${icdWire(
            'M415 165 V220 H390 V265',
            '#38bdf8'
        )}

        <!-- Directional valve -->

        <rect x="195" y="265"
            width="250" height="100"
            rx="6"
            fill="#172435"
            stroke="#94a3b8"
            stroke-width="2"/>

        ${icdText(
            320, 292,
            '5/2 DIRECTIONAL VALVE',
            '#38bdf8', 14
        )}

        ${icdText(
            320, 317,
            'Single solenoid',
            '#cbd5e1', 12
        )}

        ${icdText(
            320, 340,
            'Spring return',
            '#94a3b8', 12
        )}

        ${icdText(
            250, 255, '4',
            '#38bdf8', 13
        )}

        ${icdText(
            390, 255, '2',
            '#38bdf8', 13
        )}

        <!-- Solenoid and spring -->

        ${icdBlock(
            105, 290, 75, 50,
            'Y1', '24 VDC'
        )}

        ${icdWire('M180 315 H195')}

        ${icdWire(
            'M445 315 H460 ' +
            'l8 -10 l12 20 l12 -20 ' +
            'l12 20 l8 -10 H530'
        )}

        <!-- Air supply -->

        ${icdWire(
            'M320 365 V420',
            '#4ade80'
        )}

        ${icdText(
            335, 385, '1',
            '#4ade80', 12
        )}

        ${icdBlock(
            245, 420, 150, 45,
            'AIR SUPPLY', 'Regulated'
        )}

        <!-- Exhaust ports -->

        ${icdWire('M250 365 V395')}
        ${icdWire('M390 365 V395')}

        ${icdText(
            235, 410, '5 EXH',
            '#94a3b8', 11
        )}

        ${icdText(
            405, 410, '3 EXH',
            '#94a3b8', 11
        )}

        ${icdText(
            320, 500,
            'Y1 ON: 1 to 4, 2 to 3 - extend',
            '#4ade80', 13
        )}

        ${icdText(
            320, 525,
            'Y1 OFF: 1 to 2, 4 to 5 - retract',
            '#38bdf8', 13
        )}

        ${icdText(
            320, 555,
            'Example valve configuration; verify actual port functions.',
            '#94a3b8', 11
        )}

    `, 580);
}


function icdMachineCylinderIO() {

    return icdMachineIO(

        'CYLINDER POSITION FEEDBACK',

        [
            {
                label: 'START',
                address: 'I:0'
            },
            {
                label: 'B1 RET',
                address: 'I:1'
            },
            {
                label: 'B2 EXT',
                address: 'I:2'
            },
            {
                label: 'AIR OK',
                address: 'I:3'
            }
        ],

        [
            {
                label: 'Y1 COIL',
                address: 'O:0',
                subtitle: 'Extend command'
            },
            {
                label: 'ALARM',
                address: 'O:1',
                subtitle: 'Travel timeout'
            }
        ]
    );
}


// =========================================
// Diagram 19 - Pressure Switch Control
// =========================================

function icdMachinePressure() {

    return icdMachineIO(

        'PRESSURE SWITCH PERMISSIVE',

        [
            {
                label: 'PS1',
                address: 'I:0'
            },
            {
                label: 'RUN REQ',
                address: 'I:1'
            }
        ],

        [
            {
                label: 'CR1',
                address: 'O:0',
                subtitle: 'Process enable'
            },
            {
                label: 'ALARM',
                address: 'O:1',
                subtitle: 'Low pressure'
            }
        ]
    );
}


// =========================================
// Diagram 20 - Limit Switch Control
// =========================================

function icdMachineLimit() {

    return icdMachineIO(

        'MACHINE POSITION LIMIT SWITCHES',

        [
            {
                label: 'LS1 HOME',
                address: 'I:0'
            },
            {
                label: 'LS2 END',
                address: 'I:1'
            },
            {
                label: 'COMMAND',
                address: 'I:2'
            }
        ],

        [
            {
                label: 'CR1',
                address: 'O:0',
                subtitle: 'Motion request'
            },
            {
                label: 'ALARM',
                address: 'O:1',
                subtitle: 'Position fault'
            }
        ]
    );
}


// =========================================
// Diagram 21 - Automatic Lubrication
// =========================================

function icdMachineLube() {

    return icdMachineIO(

        'AUTOMATIC LUBRICATION CONTROL',

        [
            {
                label: 'LEVEL OK',
                address: 'I:0'
            },
            {
                label: 'PRESSURE',
                address: 'I:1'
            },
            {
                label: 'PUMP FB',
                address: 'I:2'
            },
            {
                label: 'MAN LUBE',
                address: 'I:3'
            }
        ],

        [
            {
                label: 'K1 COIL',
                address: 'O:0',
                subtitle: 'Pump starter'
            },
            {
                label: 'ALARM',
                address: 'O:1',
                subtitle: 'Lubrication fault'
            }
        ]
    );
}


function icdMachineLubeFlow() {

    return icdSVG(`

        ${icdText(
            320, 25,
            'SINGLE-LINE LUBRICATION SYSTEM',
            '#38bdf8', 16
        )}

        ${icdBlock(
            25, 80, 135, 65,
            'RESERVOIR', 'Level monitoring'
        )}

        ${icdWire(
            'M160 112.5 H205',
            '#f59e0b'
        )}

        ${icdBlock(
            205, 80, 115, 65,
            'PUMP', 'K1 controlled'
        )}

        ${icdWire(
            'M320 112.5 H430',
            '#f59e0b'
        )}

        ${icdBlock(
            430, 80, 175, 65,
            'DISTRIBUTION', 'Metering devices'
        )}

        <!-- Pressure monitoring branch -->

        ${icdWire(
            'M375 112.5 V205',
            '#f59e0b'
        )}

        ${icdNode(375, 112.5)}

        ${icdBlock(
            305, 205, 140, 55,
            'PS1', 'Pressure switch'
        )}

        <!-- Lubrication points -->

        ${icdWire(
            'M517 145 V180 H485 V200'
        )}

        ${icdWire(
            'M517 180 H555 V200'
        )}

        ${icdNode(517, 180)}

        <circle cx="485" cy="225"
            r="25"
            fill="#172435"
            stroke="#94a3b8"
            stroke-width="2"/>

        <circle cx="555" cy="225"
            r="25"
            fill="#172435"
            stroke="#94a3b8"
            stroke-width="2"/>

        ${icdText(485, 229, 'B1', '#38bdf8')}
        ${icdText(555, 229, 'B2', '#38bdf8')}

        ${icdText(
            520, 270,
            'BEARINGS',
            '#94a3b8', 12
        )}

        ${icdText(
            320, 315,
            'Functional flow reference - relief and venting omitted.',
            '#94a3b8', 11
        )}

    `, 340);
}


// =========================================
// Diagram 22 - Conveyor Control
// =========================================

function icdMachineConveyor() {

    return icdMachineIO(

        'PLC CONVEYOR CONTROL',

        [
            {
                label: 'RUN REQ',
                address: 'I:0'
            },
            {
                label: 'RUN FB',
                address: 'I:1'
            },
            {
                label: 'PE1',
                address: 'I:2'
            },
            {
                label: 'DOWN OK',
                address: 'I:3'
            },
            {
                label: 'DRIVE OK',
                address: 'I:4'
            },
            {
                label: 'RESET',
                address: 'I:5'
            }
        ],

        [
            {
                label: 'CR1',
                address: 'O:0',
                subtitle: 'Drive run request'
            },
            {
                label: 'ALARM',
                address: 'O:1',
                subtitle: 'Conveyor fault'
            }
        ]
    );
}


function icdMachineConveyorLayout() {

    return icdSVG(`

        ${icdText(
            320, 25,
            'CONVEYOR JAM DETECTION',
            '#38bdf8', 16
        )}

        <!-- Conveyor frame -->

        <rect x="45" y="115"
            width="550" height="65"
            rx="30"
            fill="#172435"
            stroke="#94a3b8"
            stroke-width="2"/>

        ${[80, 150, 220, 290, 360, 430, 500, 560]
            .map(x => `

                <circle cx="${x}" cy="147"
                    r="22"
                    fill="#334155"
                    stroke="#94a3b8"
                    stroke-width="1.5"/>

                ${icdNode(x, 147)}

            `).join('')}

        <!-- Products -->

        <rect x="125" y="65"
            width="85" height="50"
            rx="4"
            fill="#64748b"
            stroke="#cbd5e1"/>

        <rect x="330" y="65"
            width="85" height="50"
            rx="4"
            fill="#64748b"
            stroke="#cbd5e1"/>

        <!-- Photoeye -->

        ${icdBlock(
            280, 210, 130, 50,
            'PE1', 'Photoeye'
        )}

        <path d="M345 210 V115"
            stroke="#38bdf8"
            stroke-width="2"
            stroke-dasharray="5 4"/>

        <circle cx="345" cy="115"
            r="5" fill="#f59e0b"/>

        <!-- Travel direction -->

        ${icdWire(
            'M75 45 H560',
            '#4ade80'
        )}

        ${icdWire(
            'M545 35 L560 45 L545 55',
            '#4ade80'
        )}

        ${icdText(
            320, 38,
            'PRODUCT TRAVEL',
            '#4ade80', 11
        )}

        <!-- Motor -->

        <circle cx="560" cy="235"
            r="30"
            fill="#172435"
            stroke="#94a3b8"
            stroke-width="2"/>

        ${icdText(
            560, 240, 'M1',
            '#38bdf8', 16
        )}

        ${icdWire('M560 205 V180')}

        ${icdText(
            320, 305,
            'Running + PE1 blocked continuously = TON timing',
            '#cbd5e1', 12
        )}

        ${icdText(
            320, 330,
            'TON done = latch jam alarm and remove run request',
            '#f59e0b', 12
        )}

        ${icdText(
            320, 355,
            'Clear fault, acknowledge and issue a new start request.',
            '#94a3b8', 11
        )}

    `, 380);
}


// =========================================
// Machine Control Diagram Library
// =========================================

function icdMachineControlDiagrams() {

    return [

        {
            title: 'PLC Solenoid Valve Control',

            category: 'Machine Control',

            graphic: icdMachineSolenoid(),

            operation: [
                'The PLC receives a machine command and the air-pressure permissive.',
                'When the programmed process conditions are satisfied, the sourcing output energizes Y1.',
                'The solenoid changes the directional valve position.',
                'The selected valve configuration determines the deenergized position.',
                'Verify output current capacity and use approved coil suppression or an interposing relay where required.'
            ],

            troubleshooting: [
                'Verify the machine command and pressure permissive.',
                'Check the PLC output status.',
                'Compare voltage across the coil with its rated voltage.',
                'Under LOTO, inspect the coil and connector.',
                'Check regulated air pressure and valve condition.',
                'Investigate a stuck spool, blocked exhaust or mechanical binding.',
                'Isolate electrical and pneumatic energy before servicing.'
            ]
        },

        {
            title: 'Pneumatic Cylinder and Position Feedback',

            category: 'Pneumatic Control',

            graphic:
                icdMachineCylinderPower() +
                icdMachineCylinderIO(),

            operation: [
                'B1 indicates the retracted cylinder position.',
                'B2 indicates the extended cylinder position.',
                'The PLC verifies the required starting conditions before energizing Y1.',
                'With the example valve energized, air enters the cap end and the cylinder extends.',
                'B2 confirms completion of the extension movement.',
                'After the process step completes, Y1 is deenergized and the example cylinder retracts.',
                'B1 confirms the return position.',
                'Separate extension and retraction timers can detect travel failures.',
                'Deenergizing a spring-return valve may cause cylinder movement and is not pneumatic isolation.'
            ],

            troubleshooting: [
                'Check the air supply and valve command.',
                'Verify both cylinder sensor indications.',
                'Compare physical position with PLC input status.',
                'Investigate missing extension or retraction feedback.',
                'Check flow controls, exhaust restrictions and mechanical binding.',
                'Investigate contradictory position signals.',
                'Isolate stored pneumatic energy before mechanical inspection.'
            ]
        },

        {
            title: 'Pressure Switch Permissive',

            category: 'Machine Control',

            graphic: icdMachinePressure(),

            operation: [
                'PS1 is an example dry contact that closes when acceptable pressure is reached.',
                'The PLC monitors the pressure switch and machine run request.',
                'The process-enable relay is commanded only when the required process conditions are satisfied.',
                'Loss of acceptable pressure removes the process permissive and may generate an alarm.',
                'Restart behavior depends on the engineered machine sequence.'
            ],

            troubleshooting: [
                'Compare actual pressure with the switch setpoint.',
                'Verify pressure-switch contact operation and hysteresis.',
                'Check the PLC input indication.',
                'Inspect the pressure connection for contamination or blockage.',
                'Check wiring and input common configuration.',
                'Investigate pressure loss rather than bypassing the permissive.'
            ]
        },

        {
            title: 'Machine Position Limit Switches',

            category: 'Machine Control',

            graphic: icdMachineLimit(),

            operation: [
                'LS1 indicates the home position.',
                'LS2 indicates the end-of-travel position.',
                'The PLC uses position feedback to advance or terminate the process sequence.',
                'Travel timers can detect a missing position signal.',
                'Position switches shown here are ordinary process inputs, not safety-rated travel protection.'
            ],

            troubleshooting: [
                'Verify actual machine position.',
                'Check limit-switch actuator alignment.',
                'Inspect rollers, levers and mounting brackets.',
                'Compare switch status with PLC input status.',
                'Under LOTO, verify contact continuity and wiring.',
                'Investigate contradictory feedback before restarting.'
            ]
        },

        {
            title: 'Automatic Lubrication System',

            category: 'Machine Control',

            graphic:
                icdMachineLube() +
                icdMachineLubeFlow(),

            operation: [
                'A lubrication interval timer determines when a cycle is required.',
                'The controller checks the reservoir level and required permissives.',
                'K1 energizes the lubrication pump starter.',
                'Pump feedback and pressure monitoring are evaluated during the cycle.',
                'The controller stops the pump after its configured cycle criteria are satisfied.',
                'The system must relieve pressure where required before the next cycle.',
                'Missing pressure confirmation within the permitted time generates a lubrication fault.',
                'Pressure confirmation alone does not establish lubricant delivery to every bearing.'
            ],

            troubleshooting: [
                'Check the reservoir lubricant level.',
                'Verify the lubrication interval and cycle settings.',
                'Check pump command and motor feedback.',
                'Compare measured pressure with the switch setting.',
                'Inspect for leaks, restrictions and blocked metering devices.',
                'Verify pressure release between cycles where applicable.',
                'Use appropriate cycle or flow monitoring to investigate delivery failures.',
                'Follow manufacturer pressure-relief procedures before servicing.'
            ]
        },

        {
            title: 'Conveyor Control and Jam Detection',

            category: 'Machine Control',

            graphic:
                icdMachineConveyor() +
                icdMachineConveyorLayout(),

            operation: [
                'The PLC checks the run request, drive status and downstream permissive.',
                'CR1 provides the normal drive run request.',
                'Run feedback confirms the commanded equipment state.',
                'While the conveyor is running, continuous photoeye blockage starts a TON timer.',
                'The timer resets if the photoeye clears before the preset expires.',
                'The timer done condition latches a jam alarm and removes the normal run request.',
                'The jam alarm remains latched after the conveyor stops.',
                'After the obstruction is cleared, a deliberate reset and new start request are required.',
                'Independent safety functions must remain effective regardless of standard PLC commands.'
            ],

            troubleshooting: [
                'Verify the run request and downstream permissive.',
                'Check the drive status and run feedback.',
                'Compare photoeye status with the actual product position.',
                'Check photoeye alignment, contamination and teach settings.',
                'Verify TON enable, accumulated value and done status.',
                'Review the jam alarm latch and reset conditions.',
                'Verify the preset against conveyor speed and product length.',
                'Apply LOTO before entering hazardous areas or clearing jams.'
            ]
        }

    ];
}

// =========================================
// MTT V2 - Machine Safety Diagrams
// =========================================

// Functional signal connection

function icdSafetyArrow(x1, y1, x2, y2,
    color = '#38bdf8') {

    const angle = Math.atan2(y2 - y1, x2 - x1);

    const ax = x2 - 9 * Math.cos(angle - 0.5);
    const ay = y2 - 9 * Math.sin(angle - 0.5);

    const bx = x2 - 9 * Math.cos(angle + 0.5);
    const by = y2 - 9 * Math.sin(angle + 0.5);

    return `

        ${icdWire(
            `M${x1} ${y1} L${x2} ${y2}`,
            color
        )}

        ${icdWire(
            `M${ax} ${ay} L${x2} ${y2}
             L${bx} ${by}`,
            color
        )}

    `;
}


// =========================================
// Reusable Dual-Channel Safety Architecture
// =========================================

function icdSafetyArchitecture(
    title,
    device,
    subtitle,
    electronic = false,
    sto = false
) {

    return icdSVG(`

        ${icdText(
            320, 25, title,
            '#38bdf8', 16
        )}

        <!-- Safety input device -->

        <rect x="20" y="65"
            width="170" height="175"
            rx="8"
            fill="#172435"
            stroke="#94a3b8"/>

        ${icdText(
            105, 88, device,
            '#38bdf8', 13
        )}

        ${icdText(
            105, 108, subtitle,
            '#94a3b8', 11
        )}

        ${electronic
            ? `

                ${icdBlock(
                    40, 125, 130, 36,
                    'OSSD 1', ''
                )}

                ${icdBlock(
                    40, 190, 130, 36,
                    'OSSD 2', ''
                )}

                ${icdWire('M170 143 H190')}
                ${icdWire('M170 208 H190')}

            `
            : `

                ${icdWire('M35 143 H65')}

                ${icdContact(
                    105, 143,
                    'CH 1', 'NC', true
                )}

                ${icdWire('M145 143 H190')}

                ${icdWire('M35 208 H65')}

                ${icdContact(
                    105, 208,
                    'CH 2', 'NC', true
                )}

                ${icdWire('M145 208 H190')}

                <path d="M105 158 V193"
                    stroke="#94a3b8"
                    stroke-width="1.5"
                    stroke-dasharray="4 4"/>

            `
        }

        <!-- Independent monitored channels -->

        ${icdSafetyArrow(
            190, 143, 255, 143
        )}

        ${icdSafetyArrow(
            190, 208, 255, 208
        )}

        <!-- Safety logic device -->

        <rect x="255" y="65"
            width="150" height="175"
            rx="8"
            fill="#172435"
            stroke="#f59e0b"
            stroke-width="2"/>

        ${icdText(
            330, 88,
            'SAFETY LOGIC',
            '#fbbf24', 14
        )}

        ${icdText(
            330, 108,
            'Certified device',
            '#94a3b8', 11
        )}

        ${icdText(
            330, 137,
            'CHANNEL 1',
            '#38bdf8', 12
        )}

        ${icdText(
            330, 170,
            'Fault monitoring',
            '#cbd5e1', 11
        )}

        ${icdText(
            330, 202,
            'CHANNEL 2',
            '#38bdf8', 12
        )}

        <!-- Independent safety outputs -->

        ${icdSafetyArrow(
            405, 143, 480, 143,
            '#4ade80'
        )}

        ${icdSafetyArrow(
            405, 208, 480, 208,
            '#4ade80'
        )}

        ${icdText(
            442, 130, 'OUT 1',
            '#4ade80', 11
        )}

        ${icdText(
            442, 195, 'OUT 2',
            '#4ade80', 11
        )}

        ${icdBlock(
            480, 118, 140, 50,
            sto ? 'STO CH 1' : 'K1',
            sto ? 'Drive safety input' : 'Safety contactor'
        )}

        ${icdBlock(
            480, 183, 140, 50,
            sto ? 'STO CH 2' : 'K2',
            sto ? 'Drive safety input' : 'Safety contactor'
        )}

        <!-- Monitored reset request -->

        ${icdBlock(
            20, 295, 170, 55,
            'RESET REQUEST',
            'Deliberate action'
        )}

        ${icdWire(
            'M190 322 H290 V240',
            '#38bdf8'
        )}

        ${icdSafetyArrow(
            290, 265, 290, 240
        )}

        <!-- Application-dependent feedback -->

        ${icdBlock(
            450, 295, 170, 55,
            sto ? 'DRIVE MONITOR' : 'EDM FEEDBACK',
            sto ? 'As specified' : 'K1 / K2 mirror contacts'
        )}

        <path d="M550 233 V295"
            stroke="#f59e0b"
            stroke-width="2"
            stroke-dasharray="5 5"/>

        ${icdWire(
            'M450 322 H370 V240',
            '#f59e0b'
        )}

        ${icdSafetyArrow(
            370, 265, 370, 240,
            '#f59e0b'
        )}

        ${icdText(
            320, 390,
            'FUNCTIONAL SIGNAL PATHS ONLY',
            '#fbbf24', 13
        )}

        ${icdText(
            320, 414,
            'Power, test pulses and physical terminals omitted.',
            '#94a3b8', 11
        )}

        ${icdText(
            320, 436,
            'Reset permits operation; separate start is required.',
            '#94a3b8', 11
        )}

    `, 460);
}


// =========================================
// Diagram 23 - Emergency Stop
// =========================================

function icdSafetyEstop() {

    return icdSafetyArchitecture(
        'DUAL-CHANNEL EMERGENCY STOP',
        'E-STOP',
        'Mechanically linked NC'
    );
}


// =========================================
// Diagram 24 - Safety Relay
// =========================================

function icdSafetyRelay() {

    return icdSafetyArchitecture(
        'REDUNDANT SAFETY RELAY ARCHITECTURE',
        'SAFETY DEVICE',
        'Dual monitored contacts'
    );
}


// =========================================
// Diagram 25 - Guard Interlock
// =========================================

function icdSafetyGuardLayout() {

    return icdSVG(`

        ${icdText(
            320, 25,
            'MACHINE GUARD INTERLOCK',
            '#38bdf8', 16
        )}

        <!-- Machine enclosure -->

        <rect x="60" y="55"
            width="520" height="245"
            rx="5"
            fill="#172435"
            stroke="#94a3b8"
            stroke-width="3"/>

        <!-- Guard door -->

        <rect x="80" y="75"
            width="205" height="205"
            rx="4"
            fill="#334155"
            stroke="#94a3b8"
            stroke-width="2"/>

        ${[100, 140, 180, 220, 260]
            .map(x =>
                icdWire(
                    `M${x} 80 V275`,
                    '#64748b'
                )
            ).join('')}

        ${icdBlock(
            135, 145, 110, 50,
            'GUARD', 'Movable door'
        )}

        <!-- Guard actuator and sensor -->

        ${icdBlock(
            255, 90, 80, 42,
            'KEY', 'Actuator'
        )}

        ${icdBlock(
            355, 85, 155, 55,
            'INTERLOCK', 'Safety switch'
        )}

        ${icdSafetyArrow(
            335, 112, 355, 112
        )}

        <!-- Machine hazard -->

        <circle cx="435" cy="215" r="40"
            fill="#332b1c"
            stroke="#f59e0b"
            stroke-width="2"/>

        ${icdText(
            435, 210,
            'MACHINE',
            '#fbbf24', 12
        )}

        ${icdText(
            435, 230,
            'HAZARD',
            '#fbbf24', 12
        )}

        ${icdText(
            320, 335,
            'Guard opening requests the designed safety response.',
            '#cbd5e1', 12
        )}

        ${icdText(
            320, 359,
            'Guard locking may be needed until hazardous motion stops.',
            '#fbbf24', 11
        )}

    `, 385);
}


// =========================================
// Diagram 26 - Light Curtain
// =========================================

function icdSafetyCurtainLayout() {

    return icdSVG(`

        ${icdText(
            320, 25,
            'SAFETY LIGHT CURTAIN',
            '#38bdf8', 16
        )}

        <!-- Transmitter -->

        <rect x="70" y="65"
            width="80" height="250"
            rx="6"
            fill="#334155"
            stroke="#94a3b8"
            stroke-width="2"/>

        ${icdText(
            110, 50, 'TX',
            '#38bdf8', 14
        )}

        <!-- Receiver -->

        <rect x="490" y="65"
            width="80" height="250"
            rx="6"
            fill="#334155"
            stroke="#94a3b8"
            stroke-width="2"/>

        ${icdText(
            530, 50, 'RX',
            '#38bdf8', 14
        )}

        <!-- Protective field -->

        ${[90, 120, 150, 180, 210, 240, 270, 300]
            .map(y => `

                <circle cx="135" cy="${y}"
                    r="4" fill="#4ade80"/>

                <circle cx="505" cy="${y}"
                    r="4" fill="#4ade80"/>

                <path d="M150 ${y} H490"
                    stroke="#38bdf8"
                    stroke-width="1.5"
                    stroke-dasharray="6 5"/>

            `).join('')}

        <!-- Receiver output paths -->

        ${icdWire(
            'M510 315 V350 H235 V390',
            '#4ade80'
        )}

        ${icdWire(
            'M550 315 V375 H405 V390',
            '#4ade80'
        )}

        ${icdText(
            300, 340,
            'OSSD 1', '#4ade80', 11
        )}

        ${icdText(
            460, 365,
            'OSSD 2', '#4ade80', 11
        )}

        ${icdBlock(
            150, 390, 340, 60,
            'COMPATIBLE SAFETY CONTROLLER',
            'Independent OSSD monitoring'
        )}

        ${icdText(
            320, 485,
            'Protective field interrupted = safety demand',
            '#fbbf24', 12
        )}

        ${icdText(
            320, 509,
            'Mounting distance requires a validated calculation.',
            '#94a3b8', 11
        )}

    `, 535);
}


// =========================================
// Diagram 27 - External Device Monitoring
// =========================================

function icdSafetyEDM() {

    return icdSVG(`

        ${icdText(
            320, 25,
            'EXTERNAL DEVICE MONITORING',
            '#38bdf8', 16
        )}

        <!-- Safety controller -->

        ${icdBlock(
            210, 55, 220, 65,
            'SAFETY CONTROLLER',
            'Two safety output paths'
        )}

        ${icdSafetyArrow(
            270, 120, 165, 170,
            '#4ade80'
        )}

        ${icdSafetyArrow(
            370, 120, 475, 170,
            '#4ade80'
        )}

        ${icdBlock(
            85, 170, 160, 55,
            'K1', 'Safety contactor'
        )}

        ${icdBlock(
            395, 170, 160, 55,
            'K2', 'Safety contactor'
        )}

        <!-- Monitoring contacts -->

        ${icdText(
            320, 255,
            'DESIGNATED NC MIRROR CONTACTS',
            '#fbbf24', 13
        )}

        ${icdWire('M40 305 H125')}

        ${icdContact(
            165, 305,
            'K1 FB', 'Mirror NC', true
        )}

        ${icdWire('M205 305 H435')}

        ${icdContact(
            475, 305,
            'K2 FB', 'Mirror NC', true
        )}

        ${icdWire('M515 305 H600')}

        <path d="M165 225 V278
                 M475 225 V278"
            stroke="#94a3b8"
            stroke-width="2"
            stroke-dasharray="5 5"
            fill="none"/>

        ${icdText(
            320, 365,
            'Feedback path monitored by safety logic',
            '#fbbf24', 12
        )}

        <!-- Simplified main power path -->

        ${icdText(
            320, 410,
            'POWER PATH - SINGLE LINE',
            '#38bdf8', 14
        )}

        ${icdWire(
            'M20 470 H40',
            '#f59e0b'
        )}

        ${icdBlock(
            40, 445, 110, 50,
            'PROTECTION', '3-phase'
        )}

        ${icdWire('M150 470 H190')}

        ${icdBlock(
            190, 445, 100, 50,
            'K1', 'Main poles'
        )}

        ${icdWire('M290 470 H330')}

        ${icdBlock(
            330, 445, 100, 50,
            'K2', 'Main poles'
        )}

        ${icdWire('M430 470 H490')}

        ${icdBlock(
            490, 445, 125, 50,
            'LOAD', 'Hazardous motion'
        )}

        ${icdText(
            320, 540,
            'Failed release or feedback fault prevents re-enabling.',
            '#fbbf24', 12
        )}

    `, 565);
}


// =========================================
// Diagram 28 - Monitored Manual Reset
// =========================================

function icdSafetyReset() {

    return icdSVG(`

        ${icdText(
            320, 25,
            'MONITORED MANUAL RESET SEQUENCE',
            '#38bdf8', 16
        )}

        ${icdBlock(
            140, 55, 360, 55,
            'SAFETY DEMAND CLEARED',
            'E-stop released or guard restored'
        )}

        ${icdSafetyArrow(
            320, 110, 320, 145
        )}

        ${icdBlock(
            140, 145, 360, 55,
            'SAFETY CONDITIONS VERIFIED',
            'Channels valid and feedback acceptable'
        )}

        ${icdSafetyArrow(
            320, 200, 320, 235
        )}

        ${icdBlock(
            140, 235, 360, 55,
            'MONITORED RESET',
            'Valid deliberate reset action'
        )}

        ${icdSafetyArrow(
            320, 290, 320, 325
        )}

        ${icdBlock(
            140, 325, 360, 55,
            'SAFETY ENABLE RESTORED',
            'Motion remains stopped'
        )}

        ${icdSafetyArrow(
            320, 380, 320, 415,
            '#4ade80'
        )}

        ${icdBlock(
            140, 415, 360, 55,
            'SEPARATE START COMMAND',
            'Normal machine control sequence'
        )}

        ${icdText(
            320, 510,
            'RESET IS NOT A START COMMAND',
            '#fbbf24', 14
        )}

        ${icdText(
            320, 535,
            'Any new safety demand overrides this sequence.',
            '#94a3b8', 12
        )}

    `, 560);
}


// =========================================
// Diagram 29 - Safe Torque Off
// =========================================

function icdSafetySTOPower() {

    return icdSVG(`

        ${icdText(
            320, 25,
            'VFD SAFE TORQUE OFF',
            '#38bdf8', 16
        )}

        ${icdBlock(
            20, 65, 135, 60,
            'AC SUPPLY', 'L1 / L2 / L3'
        )}

        ${icdSafetyArrow(
            155, 95, 215, 95,
            '#f59e0b'
        )}

        <rect x="215" y="55"
            width="210" height="260"
            rx="8"
            fill="#172435"
            stroke="#94a3b8"
            stroke-width="2"/>

        ${icdText(
            320, 77,
            'VFD POWER SECTION',
            '#38bdf8', 13
        )}

        ${icdBlock(
            240, 90, 160, 48,
            'RECTIFIER', 'AC to DC'
        )}

        ${icdSafetyArrow(
            320, 138, 320, 165,
            '#f59e0b'
        )}

        ${icdBlock(
            240, 165, 160, 48,
            'DC BUS', 'Stored energy'
        )}

        ${icdSafetyArrow(
            320, 213, 320, 245,
            '#f59e0b'
        )}

        ${icdBlock(
            240, 245, 160, 48,
            'INVERTER', 'Motor output'
        )}

        <!-- STO input channels -->

        ${icdBlock(
            20, 205, 155, 90,
            'SAFETY LOGIC',
            'Two STO channels'
        )}

        ${icdSafetyArrow(
            175, 230, 215, 230,
            '#4ade80'
        )}

        ${icdSafetyArrow(
            175, 270, 215, 270,
            '#4ade80'
        )}

        ${icdText(
            195, 220, 'CH1',
            '#4ade80', 10
        )}

        ${icdText(
            195, 260, 'CH2',
            '#4ade80', 10
        )}

        <!-- Motor -->

        ${icdSafetyArrow(
            425, 270, 510, 270
        )}

        <circle cx="555" cy="270" r="42"
            fill="#172435"
            stroke="#94a3b8"
            stroke-width="2"/>

        ${icdText(555, 266, 'M', '#38bdf8', 22)}
        ${icdText(555, 287, '3~', '#94a3b8', 12)}

        ${icdText(
            320, 350,
            'STO inhibits torque-producing drive output.',
            '#cbd5e1', 13
        )}

        ${icdText(
            320, 380,
            'LINE POWER AND DC BUS MAY REMAIN ENERGIZED',
            '#f87171', 13
        )}

        ${icdText(
            320, 407,
            'STO is not electrical isolation or a holding brake.',
            '#fbbf24', 12
        )}

    `, 435);
}


// =========================================
// Machine Safety Diagram Library
// =========================================

function icdMachineSafetyDiagrams() {

    return [

        {
            title: 'Dual-Channel Emergency Stop',

            category: 'Machine Safety',

            graphic: icdSafetyEstop(),

            operation: [
                'Two mechanically linked normally closed contacts provide separate monitored safety channels.',
                'Operating the E-stop opens the safety input paths.',
                'The safety controller initiates the designed stopping response.',
                'Releasing the E-stop does not automatically restore machine operation.',
                'The reset sequence and normal start command must be completed as designed.',
                'An emergency stop is not a substitute for machine guarding or energy isolation.'
            ],

            troubleshooting: [
                'Identify the safety device requesting a stop.',
                'Review both safety channel diagnostic indications.',
                'Investigate channel disagreement and damaged wiring.',
                'Check the monitored reset and feedback status.',
                'Under LOTO, inspect the emergency stop contact blocks.',
                'Never jumper safety contacts to restore operation.'
            ]
        },

        {
            title: 'Safety Relay Architecture',

            category: 'Machine Safety',

            graphic: icdSafetyRelay(),

            operation: [
                'The safety relay evaluates compatible safety input devices.',
                'Separate monitored channels allow detection of specified faults.',
                'Safety-rated outputs control the final switching devices.',
                'Feedback monitoring evaluates the condition of external switching devices.',
                'The complete safety function must meet its required performance level or safety integrity level.',
                'A certified relay alone does not establish the rating of the entire safety circuit.'
            ],

            troubleshooting: [
                'Review the relay status and diagnostic indicators.',
                'Verify control supply according to manufacturer specifications.',
                'Check both input channel states.',
                'Review reset and feedback indications.',
                'Investigate detected shorts and channel discrepancies.',
                'Use the exact relay model documentation for terminal assignments and fault codes.'
            ]
        },

        {
            title: 'Safety Guard Door Interlock',

            category: 'Machine Safety',

            graphic:
                icdSafetyGuardLayout() +
                icdSafetyArchitecture(
                    'GUARD INTERLOCK SIGNAL PATH',
                    'GUARD SWITCH',
                    'Example mechanical switch'
                ),

            operation: [
                'The safety interlock monitors the movable guard.',
                'Opening the guard requests the designed safety response.',
                'Closing the guard restores its input condition but does not initiate motion in this example.',
                'Guard locking may be required when hazardous movement continues after a stop request.',
                'Electronic and coded interlocks may use OSSD outputs instead of mechanical contacts.'
            ],

            troubleshooting: [
                'Check guard alignment and actuator engagement.',
                'Review interlock and safety controller diagnostics.',
                'Check guard locking feedback where applicable.',
                'Under LOTO, inspect mounting brackets and connectors.',
                'Investigate repeated channel discrepancy faults.',
                'Never defeat an interlock with a spare actuator or jumper.'
            ]
        },

        {
            title: 'Safety Light Curtain - Dual OSSD',

            category: 'Machine Safety',

            graphic:
                icdSafetyCurtainLayout() +
                icdSafetyArchitecture(
                    'DUAL OSSD SAFETY SIGNAL PATH',
                    'LIGHT CURTAIN',
                    'Electronic safety outputs',
                    true
                ),

            operation: [
                'The transmitter establishes the protective optical field.',
                'The receiver evaluates the protective beams.',
                'Interruption of the field causes the OSSD safety outputs to switch off.',
                'Compatible safety logic initiates the required stopping response.',
                'OSSD outputs may contain diagnostic test pulses.',
                'Clearing the protective field does not automatically restart this example machine.',
                'Required safety distance depends on total stopping time and the application.'
            ],

            troubleshooting: [
                'Check transmitter and receiver status indicators.',
                'Inspect optical surfaces and alignment.',
                'Review OSSD channel diagnostics.',
                'Check for damaged connectors and unintended cross-connections.',
                'Verify compatible safety input configuration.',
                'Do not alter muting, blanking or safety-distance settings without approved engineering review.'
            ]
        },

        {
            title: 'External Device Monitoring - EDM',

            category: 'Machine Safety',

            graphic: icdSafetyEDM(),

            operation: [
                'K1 and K2 provide redundant final switching paths in the example architecture.',
                'Designated normally closed mirror contacts report contactor release.',
                'The safety controller evaluates the feedback condition.',
                'A contactor that fails to release can prevent the next enable request.',
                'Ordinary auxiliary contacts must not be assumed suitable for safety feedback.',
                'Feedback monitoring does not replace electrical isolation.'
            ],

            troubleshooting: [
                'Review the safety controller feedback fault indication.',
                'Check whether the contactors have released.',
                'Investigate a stuck or welded contactor.',
                'Verify designated mirror-contact wiring under LOTO.',
                'Check for open feedback conductors.',
                'Do not jumper the feedback circuit to clear a reset fault.'
            ]
        },

        {
            title: 'Monitored Manual Reset',

            category: 'Machine Safety',

            graphic: icdSafetyReset(),

            operation: [
                'The original safety demand must be cleared.',
                'The safety controller evaluates channel and feedback conditions.',
                'A valid deliberate reset action restores the safety enable.',
                'A monitored reset can reject a permanently held reset signal.',
                'The exact reset edge and timing requirements are device-specific.',
                'A separate normal start command initiates machine operation in this example.',
                'Reset devices must be located according to the validated safety design.'
            ],

            troubleshooting: [
                'Verify that all safety demands are cleared.',
                'Review feedback and safety channel status.',
                'Check whether the reset signal is stuck.',
                'Verify the required reset action in the manufacturer manual.',
                'Investigate power interruptions and latched safety faults.',
                'Never change to automatic reset merely to eliminate a fault.'
            ]
        },

        {
            title: 'VFD Safe Torque Off - STO',

            category: 'Drive Safety',

            graphic:
                icdSafetyArchitecture(
                    'DUAL-CHANNEL STO ARCHITECTURE',
                    'SAFETY DEVICE',
                    'Monitored safety request',
                    false,
                    true
                ) +
                icdSafetySTOPower(),

            operation: [
                'Compatible safety outputs control the drive STO input channels.',
                'A safety demand inhibits torque-producing drive output.',
                'STO alone generally allows the motor to coast.',
                'A controlled stop before STO may be required by the risk assessment.',
                'Removing torque does not necessarily prevent movement caused by gravity or external forces.',
                'The drive line supply and DC bus can remain energized.',
                'STO is not a substitute for LOTO or a mechanical holding brake.'
            ],

            troubleshooting: [
                'Review the drive safety-related fault indication.',
                'Check both STO channel status indications.',
                'Review the upstream safety controller diagnostics.',
                'Investigate channel disagreement and safety wiring faults.',
                'Verify the drive-specific safety manual.',
                'Never install bypass jumpers to defeat STO.',
                'Follow drive discharge and absence-of-voltage verification procedures before servicing.'
            ]
        }

    ];
}
/* ========================================
   INDUSTRIAL CONTROL DIAGRAM VIEWER
======================================== */

function mttICDOpenViewer(svg) {

    if (!svg || document.querySelector(".mttICDViewer")) {
        return;
    }

    let zoom = 100;

    const anchor = document.createComment(
        "Original diagram position"
    );

    svg.before(anchor);

    const viewer = document.createElement("dialog");

    viewer.className = "mttICDViewer";

    viewer.setAttribute(
        "aria-label",
        "Expanded industrial control diagram"
    );

    viewer.innerHTML = `

        <div class="mttICDViewerHeader">

            <div>
                <small>MTT V2 / ELECTRICAL REFERENCE</small>
                <h3>Diagram Viewer</h3>
            </div>

            <button type="button"
                    data-viewer-action="close"
                    autofocus>
                CLOSE ✕
            </button>

        </div>

        <div class="mttICDViewerControls">

            <button type="button"
                    data-viewer-action="out">
                −
            </button>

            <output class="mttICDZoomReading">
                100%
            </output>

            <button type="button"
                    data-viewer-action="in">
                +
            </button>

            <button type="button"
                    data-viewer-action="fit">
                FIT SCREEN
            </button>

        </div>

        <div class="mttICDViewerStage"></div>

        <div class="mttICDViewerFooter">
            REFERENCE ONLY · NO PHYSICAL MACHINE CONTROL
        </div>

    `;

    const stage = viewer.querySelector(
        ".mttICDViewerStage"
    );

    const reading = viewer.querySelector(
        ".mttICDZoomReading"
    );

    stage.appendChild(svg);

    function updateZoom() {

        stage.style.setProperty(
            "--icd-zoom",
            zoom + "%"
        );

        reading.textContent = zoom + "%";

    }

    viewer.addEventListener("click", function(event) {

        const button = event.target.closest(
            "[data-viewer-action]"
        );

        if (!button) return;

        switch (button.dataset.viewerAction) {

            case "in":
                zoom = Math.min(300, zoom + 25);
                break;

            case "out":
                zoom = Math.max(100, zoom - 25);
                break;

            case "fit":
                zoom = 100;
                stage.scrollLeft = 0;
                stage.scrollTop = 0;
                break;

            case "close":
                viewer.close();
                return;

        }

        updateZoom();

    });

    viewer.addEventListener("close", function() {

        if (anchor.parentNode) {
            anchor.replaceWith(svg);
        }

        viewer.remove();

    });

    document.body.appendChild(viewer);

    updateZoom();

    viewer.showModal();

}

/* Expand diagram event delegation */

document.addEventListener("click", function(event) {

    const button = event.target.closest(
        "[data-icd-expand]"
    );

    if (!button) return;

    const container = button.closest(
        ".mttICDDiagramWrap"
    );

    if (!container) return;

    const svg = container.querySelector(
        "svg.mttICDResponsive"
    );

    mttICDOpenViewer(svg);

});