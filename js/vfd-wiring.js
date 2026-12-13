'use strict';

// MTT V2 — Drive Wiring Diagrams
// Generic functional diagrams for educational reference.

const MTT_VFD_WIRING = (() => {
    const esc = s => String(s).replace(/[&<>"']/g, c => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[c]);

    const diagrams = [
        {
            title: 'Three-Phase VFD Power Wiring',
            category: 'POWER CIRCUIT',
            rows: [
                ['L1 / L2 / L3', 'AC Supply', 'Disconnect & Protection', 'VFD Line Input'],
                ['U / V / W', 'VFD Motor Output', 'Motor Cable', 'Three-Phase Motor'],
                ['Protective Earth', 'PE / Grounding System', 'Drive Chassis', 'Motor Frame']
            ],
            terminals: [
                ['R/L1, S/L2, T/L3', 'Typical three-phase supply input'],
                ['U/T1, V/T2, W/T3', 'Typical motor output'],
                ['PE', 'Protective earth connection']
            ],
            operation: 'The drive converts incoming AC power into a controlled motor output with adjustable frequency and voltage.',
            checks: [
                'Verify supply voltage against the drive nameplate.',
                'Verify motor voltage and connection configuration.',
                'Check protective device requirements.',
                'Verify equipment grounding and bonding.',
                'Never connect incoming line power to motor output terminals.'
            ]
        },
        {
            title: '2-Wire Run / Stop Control',
            category: 'DIGITAL CONTROL',
            rows: [
                ['Maintained command', 'Compatible Control Supply', 'Maintained Run Switch', 'Run Digital Input'],
                ['Control reference', 'Control Supply Common', 'Compatible Return Path', 'Drive Digital Common']
            ],
            terminals: [
                ['DI', 'Digital input assigned to maintained run'],
                ['COM', 'Digital input reference'],
                ['24 VDC', 'Control supply where supported']
            ],
            operation: 'A maintained run command requests operation while active. Removing the command requests a stop according to the configured stop mode.',
            checks: [
                'Verify the drive is configured for 2-wire control.',
                'Confirm the selected start-command source.',
                'Verify sourcing or sinking input compatibility.',
                'Review restart behavior following power loss or fault reset.',
                'Confirm all required stop/enable inputs and common connections using the drive manual.',
            ]
        },
        {
            title: '3-Wire Start / Stop Control',
            category: 'DIGITAL CONTROL',
            rows: [
                ['Stop command', 'Control Supply', 'NC Stop Pushbutton', 'Stop Input'],
                ['Start command', 'Control Supply', 'NO Start Pushbutton', 'Start Input']
            ],
            terminals: [
                ['STOP', 'Configured operational stop input'],
                ['START', 'Configured momentary start input'],
                ['COM', 'Digital input reference']
            ],
            operation: 'In a supported 3-wire configuration, a momentary start command initiates operation. Opening the operational stop circuit requests a stop.',
            checks: [
                'Verify 3-wire mode is selected.',
                'With energy isolated, check normally closed stop contact continuity.',
                'With energy isolated, check normally open start contact operation.',
                'Verify the required digital common connections.',
                'An ordinary stop input is not an emergency-stop safety function.'
            ]
        },
        {
            title: '0–10 VDC Analog Speed Reference',
            category: 'ANALOG CONTROL',
            rows: [
                ['Voltage signal', 'PLC Voltage Output', '0–10 VDC Signal', 'Drive Voltage Input'],
                ['Signal return', 'PLC Analog Common', 'Analog Return', 'Drive Analog Common']
            ],
            terminals: [
                ['AO+', 'PLC voltage output'],
                ['AI-V', 'Drive voltage analog input'],
                ['ACOM', 'Analog signal common']
            ],
            operation: 'The drive scales the analog voltage into a commanded speed reference according to its configured minimum and maximum values.',
            checks: [
                'Verify voltage input mode.',
                'Confirm analog speed-reference selection.',
                'Check input scaling.',
                'Verify signal common compatibility.',
                'Follow manufacturer shielding instructions.'
            ]
        },
        {
            title: '4–20 mA Analog Speed Reference',
            category: 'ANALOG CONTROL',
            rows: [
                ['Current reference', 'PLC Current Output', '4–20 mA Loop', 'Drive Current Input'],
                ['Current return', 'PLC Output Return', 'Loop Return', 'Drive Analog Common']
            ],
            terminals: [
                ['AO-I', 'PLC current output'],
                ['AI-I', 'Drive current analog input'],
                ['ACOM', 'Analog signal return']
            ],
            operation: 'A current signal is scaled into the drive frequency reference. Active and passive loop arrangements must be matched to the connected devices.',
            checks: [
                'Verify current input mode.',
                'Determine whether the loop requires external power.',
                'Check minimum and maximum frequency scaling.',
                'Verify analog input burden and output compliance.',
                'Check configured signal-loss behavior.'
            ]
        },
        {
            title: 'PLC Digital VFD Control',
            category: 'PLC INTERFACE',
            rows: [
                ['Run command', 'PLC Digital Output', 'Compatible Interface', 'Drive Run Input'],
                ['Direction command', 'PLC Digital Output', 'Compatible Interface', 'Direction Input'],
                ['Speed selection', 'PLC Digital Output', 'Compatible Interface', 'Preset Speed Input']
            ],
            terminals: [
                ['DO', 'PLC digital output'],
                ['DI', 'Drive programmable digital input'],
                ['COM', 'Appropriate control reference']
            ],
            operation: 'PLC outputs can command drive operation, direction and preset speed selection when the drive inputs are configured for those functions.',
            checks: [
                'Verify PLC output voltage and current ratings.',
                'Check sourcing and sinking compatibility.',
                'Use an appropriate interface relay where required.',
                'Verify drive digital input assignments.',
                'Confirm direction commands are properly interlocked.'
            ]
        },
        {
            title: 'VFD Relay Status & Fault Feedback',
            category: 'STATUS FEEDBACK',
            rows: [
                ['Status circuit', 'Control Power Supply', 'Drive Relay Contact', 'PLC Digital Input'],
                ['Fault monitoring', 'Drive Internal Status', 'Assigned Relay Function', 'PLC Alarm Logic']
            ],
            terminals: [
                ['COM', 'Relay contact common'],
                ['NO', 'Normally open relay contact'],
                ['NC', 'Normally closed relay contact']
            ],
            operation: 'Programmable drive relay outputs can provide operating, ready or fault status to an external control system. Dry contacts require an appropriate external circuit.',
            checks: [
                'Verify relay contact ratings.',
                'Check the programmed relay output function.',
                'Confirm normal and fault contact states.',
                'Evaluate behavior when drive control power is lost.',
                'Do not use ordinary status relays as safety-rated feedback.'
            ]
        },
        {
            title: 'EtherNet/IP PLC-to-VFD Control',
            category: 'INDUSTRIAL NETWORK',
            rows: [
                ['Network connection', 'PLC Ethernet Port', 'Industrial Network', 'VFD Ethernet Adapter'],
                ['Output data', 'PLC Control Logic', 'Command & Reference', 'Drive Control'],
                ['Input data', 'Drive Status', 'Status & Feedback', 'PLC Monitoring']
            ],
            terminals: [
                ['Ethernet port', 'Supported industrial network connection'],
                ['Output data', 'Drive command and reference'],
                ['Input data', 'Drive status and feedback']
            ],
            operation: 'A compatible drive and PLC exchange cyclic control and status data over EtherNet/IP using the configured connection and data mapping.',
            checks: [
                'Verify drive network compatibility.',
                'Check IP address and subnet configuration.',
                'Verify the configured drive profile and data mapping.',
                'Confirm command and speed-reference sources.',
                'Review communication-loss fault actions.'
            ]
        },
        {
            title: 'Dynamic Braking Resistor',
            category: 'BRAKING SYSTEM',
            rows: [
                ['Regenerated energy', 'Decelerating Motor', 'Drive DC Bus', 'Braking Chopper'],
                ['Energy dissipation', 'Braking Chopper', 'Approved Resistor', 'Heat Dissipation']
            ],
            terminals: [
                ['DC bus', 'Internal DC energy circuit'],
                ['Brake terminals', 'Model-specific braking connection'],
                ['Thermal protection', 'Resistor protection where required']
            ],
            operation: 'During regenerative deceleration, a compatible braking chopper can divert excess DC bus energy into an appropriately rated resistor.',
            checks: [
                'Verify the drive supports dynamic braking.',
                'Check minimum permitted resistance.',
                'Verify resistor power and duty-cycle ratings.',
                'Review thermal protection requirements.',
                'Never assume DC bus terminals are brake resistor terminals.'
            ]
        },
        {
            title: 'Safe Torque Off (STO)',
            category: 'FUNCTIONAL SAFETY',
            rows: [
                ['Safety demand', 'Safety Input Device', 'Safety Controller', 'Drive STO Function'],
                ['Safety architecture', 'Validated Safety Logic', 'Required Safety Channels', 'Torque Inhibition']
            ],
            terminals: [
                ['STO', 'Supported safe torque off function'],
                ['Safety channels', 'Manufacturer-defined safety inputs'],
                ['Diagnostics', 'Safety-system monitoring where required']
            ],
            operation: 'STO inhibits drive-generated motor torque. Motion may continue due to inertia or external forces; hazardous voltage may remain present.',
            checks: [
                'Verify the exact drive safety option and manual.',
                'Follow the machine safety risk assessment.',
                'Validate the complete safety function.',
                'Never jumper or bypass safety inputs.',
                'STO is not electrical isolation or a substitute for LOTO.'
            ]
        }
    ];

    // =============================================
    // MTT V2 — ELECTRICAL SCHEMATIC ENGINE
    // =============================================

    function svgDiagram(diagram) {
        const line = (d, extra = '') =>
            `<path class="vfwSLine" d="${d}" ${extra}/>`;

        const text = (x, y, value, anchor = 'start') =>
            `<text class="vfwSText" x="${x}" y="${y}"
               text-anchor="${anchor}">${esc(value)}</text>`;

        const terminal = (x, y) =>
            `<circle class="vfwTerminal" cx="${x}" cy="${y}" r="3.5"/>`;

        const junction = (x, y) =>
            `<circle class="vfwJunction" cx="${x}" cy="${y}" r="3"/>`;

        const enclosure = (x, y, w, h, label) => `
        <rect class="vfwEquipment"
              x="${x}" y="${y}" width="${w}" height="${h}" rx="3"/>
        ${text(x + w / 2, y - 12, label, 'middle')}
    `;

        const contact = (x, y, closed = false) => `
        ${terminal(x, y)}
        ${terminal(x + 44, y)}
        ${line(`M${x + 4} ${y}
                 L${x + 40} ${closed ? y : y - 18}`)}
    `;

        const ground = (x, y) => `
        <g class="vfwEarth">
            <path d="M${x} ${y} v12
                     m-14 0 h28
                     m-23 6 h18
                     m-14 6 h10"/>
        </g>
    `;

        const resistor = (x, y) => `
        ${line(`M${x} ${y} h10
                 l8 -10 l12 20 l12 -20
                 l12 20 l12 -20 l8 10 h10`)}
    `;

        const frame = (content, height = 300) => `
        <svg class="vfwSchematic"
             viewBox="0 0 760 ${height}"
             xmlns="http://www.w3.org/2000/svg"
             role="img"
             aria-label="${esc(diagram.title)}">
            ${content}
        </svg>
    `;

        // =============================================
        // 1. THREE-PHASE POWER WIRING
        // =============================================

        function power() {
            const phases = [95, 145, 195];

            return frame(`
            ${enclosure(100, 55, 140, 175, 'QF1 — PROTECTION')}
            ${enclosure(325, 55, 170, 190, 'VFD1')}
            ${enclosure(555, 65, 175, 170, 'M1 — MOTOR')}

            ${phases.map((y, i) => `
                ${text(25, y - 10, ['L1', 'L2', 'L3'][i])}
                ${line(`M25 ${y} H135`)}
                ${contact(135, y)}
                ${line(`M183 ${y} H325`)}
                ${terminal(325, y)}
                ${terminal(495, y)}
                ${text(337, y + 4,
                ['R/L1', 'S/L2', 'T/L3'][i])}
                ${text(482, y + 4,
                    ['U/T1', 'V/T2', 'W/T3'][i], 'end')}
                ${line(`M499 ${y} H555`)}
                ${terminal(555, y)}
            `).join('')}

            ${line('M157 86 V186', 'stroke-dasharray="4 5"')}

            <text class="vfwSDevice"
                  x="410" y="221" text-anchor="middle">
                AC / DC / AC
            </text>

            <circle class="vfwEquipment"
                    cx="650" cy="145" r="48"/>

            <text class="vfwSDevice"
                  x="650" y="142" text-anchor="middle">M</text>

            ${text(650, 163, '3~', 'middle')}

            ${line('M559 95 H590 V110 H617.15')}
            ${line('M559 145 H602')}
            ${line('M559 195 H590 V180 H617.15')}
            ${text(568, 88, 'U')}
            ${text(568, 138, 'V')}
            ${text(568, 210, 'W')}

            <g class="vfwEarth">
                <path d="M25 285 H650 V235"/>
                <path d="M410 245 V285"/>
                <circle cx="410" cy="285" r="3"/>
            </g>

            ${text(25, 275, 'PE')}
            ${text(422, 263, 'Drive chassis')}
            ${text(650, 307, 'Motor frame bond', 'middle')}
            ${ground(410, 285)}

        `, 340);
        }

        // =============================================
        // 2. TWO-WIRE CONTROL
        // =============================================

        function twoWire() {
            return frame(`
            ${enclosure(30, 65, 150, 165, '24 VDC SUPPLY')}
            ${enclosure(480, 65, 235, 165, 'VFD DIGITAL INPUTS')}

            ${text(165, 109, '+24V', 'end')}
            ${text(165, 194, '0V', 'end')}
            ${terminal(180, 105)}
            ${terminal(180, 190)}

            ${line('M184 105 H290')}
            ${contact(290, 105)}
            ${line('M338 105 H480')}
            ${text(312, 72, 'SW1 — RUN', 'middle')}
            ${text(312, 134, 'Maintained NO', 'middle')}

            ${line('M184 190 H480')}

            ${terminal(480, 105)}
            ${terminal(480, 190)}
            ${text(494, 109, 'DI — Run')}
            ${text(494, 194, 'Digital COM')}

            ${text(380, 270,
                'Example: sourcing supply and compatible sinking input',
                'middle')}
        `);
        }

        // =============================================
        // 3. THREE-WIRE CONTROL
        // =============================================

        function threeWire() {
            return frame(`
            ${enclosure(30, 65, 150, 220, '24 VDC SUPPLY')}
            ${enclosure(480, 65, 235, 220, 'VFD DIGITAL INPUTS')}

            ${terminal(180, 105)}
            ${terminal(180, 245)}
            ${text(165, 109, '+24V', 'end')}
            ${text(165, 249, '0V', 'end')}

            ${line('M184 105 H290')}
            ${contact(290, 105, true)}
            ${line('M338 105 H480')}
            ${text(312, 77, 'PB1 — STOP NC', 'middle')}

            ${line('M235 105 V175 H290')}
            ${junction(235, 105)}
            ${contact(290, 175)}
            ${line('M338 175 H480')}
            ${text(312, 147, 'PB2 — START NO', 'middle')}

            ${line('M184 245 H480')}

            ${terminal(480, 105)}
            ${terminal(480, 175)}
            ${terminal(480, 245)}

            ${text(494, 109, 'DI — Stop')}
            ${text(494, 179, 'DI — Start')}
            ${text(494, 249, 'Digital COM')}

            ${text(380, 320,
                'Configured three-wire control; not a safety circuit.',
                'middle')}
        `, 350);
        }

        // =============================================
        // 4–5. ANALOG SPEED REFERENCE
        // =============================================

        function analog(current = false) {
            const signal = current ? '4–20 mA' : '0–10 VDC';

            return frame(`
            ${enclosure(35, 65, 195, 180, 'PLC ANALOG OUTPUT')}
            ${enclosure(505, 65, 215, 180, 'VFD ANALOG INPUT')}

            ${terminal(230, 110)}
            ${terminal(230, 200)}
            ${terminal(505, 110)}
            ${terminal(505, 200)}

            ${text(215, 114, 'AO+', 'end')}
            ${text(215, 204, 'AO Return', 'end')}
            ${text(520, 114, current ? 'AI — Current' : 'AI — Voltage')}
            ${text(520, 204, 'Analog COM')}

            ${line('M234 110 H501')}
            ${line('M234 200 H501')}

            ${text(370, 95, signal, 'middle')}
            ${text(370, 223, 'Signal return', 'middle')}

            <rect class="vfwCableShield"
                  x="265" y="90" width="205" height="130" rx="12"/>

            ${text(370, 160, 'Shielded signal cable', 'middle')}

            ${text(380, 280,
                current
                    ? 'Example: active current output and passive input'
                    : 'Example: compatible voltage output and input',
                'middle')}
        `, 310);
        }

        // =============================================
        // 6. PLC DIGITAL CONTROL
        // =============================================

        function plcDigital() {
            const signals = [
                ['DO0', 'Run', 100],
                ['DO1', 'Direction', 160],
                ['DO2', 'Preset speed', 220]
            ];

            return frame(`
            ${enclosure(30, 55, 205, 280, 'PLC — PNP OUTPUTS')}
            ${enclosure(505, 55, 215, 280, 'VFD DIGITAL INPUTS')}

            ${signals.map(([out, input, y]) => `
                ${terminal(235, y)}
                ${terminal(505, y)}
                ${line(`M239 ${y} H501`)}
                ${text(220, y + 4, out, 'end')}
                ${text(520, y + 4, input)}
                ${text(370, y - 10, input, 'middle')}
            `).join('')}

            ${terminal(235, 285)}
            ${terminal(505, 285)}
            ${line('M239 285 H501')}

            ${text(220, 289, '0V', 'end')}
            ${text(520, 289, 'Digital COM')}

            ${text(380, 370,
                'PLC supply connections omitted; verify input compatibility.',
                'middle')}
        `, 400);
        }

        // =============================================
        // 7. RELAY FEEDBACK
        // =============================================

        function relayFeedback() {
            return frame(`
            ${enclosure(25, 65, 145, 180, '24 VDC SUPPLY')}
            ${enclosure(265, 65, 200, 115, 'VFD RELAY OUTPUT')}
            ${enclosure(560, 65, 165, 180, 'PLC INPUT')}

            ${terminal(170, 110)}
            ${terminal(170, 215)}
            ${text(155, 114, '+24V', 'end')}
            ${text(155, 219, '0V', 'end')}

            ${line('M174 110 H265')}
            ${terminal(265, 110)}
            ${line('M269 110 H340')}
            ${contact(340, 110)}
            ${line('M388 110 H465')}
            ${terminal(465, 110)}
            ${line('M469 110 H560')}

            ${text(280, 100, 'COM')}
            ${text(450, 100, 'NO', 'end')}

            ${terminal(560, 110)}
            ${terminal(560, 215)}
            ${text(575, 114, 'Status DI')}
            ${text(575, 219, 'Input COM')}

            ${line('M174 215 H556')}
            ${text(365, 155, 'Dry contact', 'middle')}

            ${text(380, 280,
                'Relay function and normal state are drive-configurable.',
                'middle')}
        `, 310);
        }

        // =============================================
        // 8. ETHERNET/IP CONNECTION
        // =============================================

        function ethernet() {
            return frame(`
            ${enclosure(30, 65, 200, 180, 'PLC')}
            ${enclosure(525, 65, 200, 180, 'VFD')}

            <rect class="vfwEquipment"
                  x="185" y="125" width="45" height="36"/>

            <rect class="vfwEquipment"
                  x="525" y="125" width="45" height="36"/>

            ${text(125, 110, 'Ethernet interface', 'middle')}
            ${text(625, 110, 'Compatible adapter', 'middle')}

            ${line('M230 137 H525')}
            ${line('M230 149 H525')}

            ${text(377, 125, 'Industrial Ethernet', 'middle')}
            ${text(377, 180, 'Command / Reference', 'middle')}
            ${text(377, 201, 'Status / Feedback', 'middle')}

            ${text(380, 280,
                'Direct connection shown; network switch may be required.',
                'middle')}
        `, 310);
        }

        // =============================================
        // 9. DYNAMIC BRAKING — FUNCTIONAL TOPOLOGY
        // =============================================

        function braking() {
            return frame(`
            ${enclosure(45, 65, 360, 240, 'VFD — INTERNAL TOPOLOGY')}

            ${line('M85 110 H350')}
            ${line('M85 260 H350')}
            ${text(85, 98, 'DC+')}
            ${text(85, 282, 'DC−')}

                <!-- DC bus capacitor -->
            ${line('M130 110 V173')}
            ${line('M110 173 H150')}
            ${line('M110 186 H150')}
            ${line('M130 186 V260')}
            ${junction(130, 110)}
            ${junction(130, 260)}
            ${text(160, 182, 'DC bus capacitor')}

                <!-- External braking resistor -->
            ${line('M350 110 H405')}
            ${terminal(405, 110)}
            ${line('M409 110 H500')}
            ${resistor(500, 110)}
            ${line('M584 110 H650 V205 H405')}
            ${terminal(405, 205)}
            ${text(542, 85, 'Brake resistor', 'middle')}

                <!-- Simplified semiconductor chopper -->
            ${line('M401 205 H350 V218')}
                <rect class="vfwEquipment"
                x="322" y="218" width="56" height="25" rx="3"/>
            ${text(350, 235, 'IGBT', 'middle')}
            ${line('M350 243 V260')}
            ${junction(350, 260)}
            ${text(308, 235, 'Chopper', 'end')}

            ${text(380, 340,
                'Concept only — control and protective components omitted.',
                'middle')}
            ${text(380, 362,
                    'Use the exact drive and resistor installation instructions.',
                    'middle')}
                `, 390);
        }


        // =============================================
        // 10. STO — SAFETY FUNCTION ARCHITECTURE
        // =============================================

        function sto() {
            return frame(`
            ${enclosure(30, 65, 165, 180, 'SAFETY DEVICE')}
            ${enclosure(285, 65, 180, 180, 'SAFETY CONTROLLER')}
            ${enclosure(555, 65, 175, 180, 'VFD — STO')}

            ${text(112, 135, 'Safety demand', 'middle')}
            ${text(112, 165, 'Monitored inputs', 'middle')}

            ${line('M195 120 H285', 'stroke-dasharray="6 5"')}
            ${line('M195 185 H285', 'stroke-dasharray="6 5"')}

            ${text(375, 145, 'Validated logic', 'middle')}
            ${text(375, 175, 'Safety outputs', 'middle')}

            ${line('M465 120 H555', 'stroke-dasharray="6 5"')}
            ${line('M465 185 H555', 'stroke-dasharray="6 5"')}

            ${text(510, 108, 'CH1', 'middle')}
            ${text(510, 173, 'CH2', 'middle')}

            ${text(642, 145, 'Torque inhibition', 'middle')}
            ${text(642, 175, 'No driven torque', 'middle')}

            ${text(380, 280,
                'Functional architecture only — not terminal wiring.',
                'middle')}

            ${text(380, 303,
                    'STO does not isolate hazardous electrical voltage.',
                    'middle')}
        `, 330);
        }

        // Match existing cards to individual schematics.

        const renderers = [
            power,
            twoWire,
            threeWire,
            () => analog(false),
            () => analog(true),
            plcDigital,
            relayFeedback,
            ethernet,
            braking,
            sto
        ];

        const render = renderers[diagrams.indexOf(diagram)];

        return render
            ? render()
            : '<p>Diagram unavailable.</p>';
    }

    // Shared reference card generator

    function cardHTML(diagram) {
        const terminals = diagram.terminals.map(([terminal, description]) => `
            <tr>
                <td><strong>${esc(terminal)}</strong></td>
                <td>${esc(description)}</td>
            </tr>
        `).join('');

        const checks = diagram.checks.map(check => `
            <li>${esc(check)}</li>
        `).join('');

        return `
            <details class="mttCalcDetails">
                <summary>${esc(diagram.title)}</summary>

                <div class="vfwBody">
                    <span class="vfwCategory">
                        ${esc(diagram.category)}
                    </span>

                    <div class="vfwGraphic">
                        ${svgDiagram(diagram)}
                    </div>

                    <p class="footNote">
                        Functional training illustration.
                        Not a terminal-to-terminal installation drawing.
                    </p>

                    <h4>Terminal Identification</h4>

                    <div class="vfwTableWrap">
                        <table>
                            <thead>
                                <tr>
                                    <th>Generic Designation</th>
                                    <th>Function</th>
                                </tr>
                            </thead>
                            <tbody>${terminals}</tbody>
                        </table>
                    </div>

                    <div class="vfwExplanation">
                        <h4>How It Works</h4>
                        <p>${esc(diagram.operation)}</p>
                    </div>

                    <div class="vfwTroubleshooting">
                        <h4>Field Verification</h4>
                        <ul>${checks}</ul>
                    </div>
                </div>
            </details>
        `;
    }

    // Main page

    function html() {
        return `
            <section id="vfdWiringPage" class="subpanel">
                <h3>Drive Wiring Diagrams</h3>

                <p class="footNote">
                    Industrial VFD power, control, analog,
                    communication and safety references.
                    Open each diagram independently.
                </p>

                <div class="vfwSafety">
                    <strong>Electrical Safety</strong>
                    <p>
                        Apply approved lockout/tagout procedures,
                        observe the manufacturer-specified discharge
                        time and verify absence of hazardous voltage
                        before servicing drive equipment.
                    </p>
                    <p>
                        Terminal assignments vary by manufacturer,
                        catalog number, frame size and installed options.
                        Always consult the exact drive documentation.
                        STOP and STO do not isolate electrical energy.
                        Disconnect the motor circuit from the drive before insulation testing.
                    </p>
                </div>

                <div class="mttCalcAccordion">
                    ${diagrams.map(cardHTML).join('')}

                    <details class="mttCalcDetails">
                        <summary>Manufacturer Wiring Manuals</summary>

                        <div class="vfwBody">
                            <h4>Allen-Bradley PowerFlex 400</h4>
                            <p>Publication 22C-UM001</p>
                            <a href="https://literature.rockwellautomation.com/idc/groups/literature/documents/um/22c-um001_-en-e.pdf"
                               target="_blank" rel="noopener noreferrer">
                                Open PowerFlex 400 User Manual
                            </a>

                            <h4>Allen-Bradley PowerFlex 525</h4>
                            <p>Publication 520-UM001</p>
                            <a href="https://literature.rockwellautomation.com/idc/groups/literature/documents/um/520-um001_-en-e.pdf"
                               target="_blank" rel="noopener noreferrer">
                                Open PowerFlex 520-Series User Manual
                            </a>

                            <h4>Allen-Bradley PowerFlex 753</h4>
                            <p>Publication 750-IN001</p>
                            <a href="https://literature.rockwellautomation.com/idc/groups/literature/documents/in/750-in001_-en-p.pdf"
                               target="_blank" rel="noopener noreferrer">
                                Open PowerFlex 750-Series Installation Instructions
                            </a>

                            <p class="footNote">
                                Internet access required for manuals.
                                Verify the applicable publication revision.
                            </p>
                        </div>
                    </details>
                </div>
            </section>
        `;
    }

    return { html };
})();

// Application interface

function vfdWiringHTML() {
    return MTT_VFD_WIRING.html();
}