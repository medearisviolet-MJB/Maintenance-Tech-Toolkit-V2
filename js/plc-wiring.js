/* ==========================================
   MTT V2 — PLC WIRING DIAGRAMS
   ========================================== */

function plcWireSVG(content, height = 280) {
    return `
        <svg viewBox="0 0 640 ${height}"
             xmlns="http://www.w3.org/2000/svg"
             role="img"
             aria-label="Generic PLC training schematic">
            ${content}
        </svg>
    `;
}


/* DIAGRAM CARD */

function plcWireCard(title, diagram, description) {
    return `
        <details class="mttCalcDetails plcWireCard">

            <summary>${title}</summary>

            <div class="plcWireBody">

                <div class="plcWireCanvas">
                    ${diagram}
                </div>

                <p class="footNote">
                    ${description}
                </p>

            </div>

        </details>
    `;
}


/* PUSHBUTTON INPUT */

function plcPushbuttonDiagram() {
    return plcWireSVG(`

        <text x="35" y="50">+24 VDC</text>
        <text x="540" y="50">0 VDC</text>

        <path class="pwPositive"
              d="M65 65 V125 H190"/>

        <circle cx="190" cy="125" r="4"/>
        <circle cx="255" cy="125" r="4"/>

        <path d="M190 125 L250 95"/>

        <text x="222" y="78"
              text-anchor="middle">PB1 — NO</text>

        <path class="pwSignal"
              d="M255 125 H370"/>

        <rect x="370" y="85"
              width="155" height="115" rx="5"/>

        <text x="447" y="107"
              text-anchor="middle">PLC INPUT</text>

        <circle cx="370" cy="125" r="4"/>
        <circle cx="525" cy="165" r="4"/>

        <text x="385" y="145">IN 0</text>
        <text x="473" y="185">COM</text>

        <path class="pwCommon"
              d="M525 165 H570 V65"/>

        <text x="320" y="245"
              text-anchor="middle">
            Sinking digital input — COM at 0 VDC
        </text>

    `);
}


/* PNP / NPN SENSOR DIAGRAM */

function plcSensorDiagram(type) {

    const pnp = type === "PNP";

    return plcWireSVG(`

        <text x="30" y="25">+24 VDC</text>

        <path class="pwPositive"
              d="M30 40 H610"/>

        <text x="30" y="265">0 VDC</text>

        <path class="pwCommon"
              d="M30 240 H610"/>

        <!-- SENSOR -->

        <rect x="65" y="85"
              width="190" height="110" rx="5"/>

        <text x="160" y="112"
              text-anchor="middle">
            ${type} SENSOR
        </text>

        <text x="80" y="135">BN — Brown</text>
        <text x="80" y="158">BK — Black</text>
        <text x="80" y="181">BU — Blue</text>

        <!-- SENSOR POWER -->

        <path class="pwBrown"
              d="M65 130 H45 V40"/>

        <circle cx="45" cy="40" r="4"/>

        <path class="pwCommon"
              d="M65 175 H45 V240"/>

        <circle cx="45" cy="240" r="4"/>

        <!-- SIGNAL -->

       <!-- BLACK SENSOR SIGNAL WIRE -->

       <path class="pwBlackOutline"
             d="M255 153 H410"/>

       <path class="pwBlack"
             d="M255 153 H410"/>

           <text x="332.5" y="123"
      text-anchor="middle"
      class="pwSignalLabel">
    BK — Signal Output
</text>

<text x="332.5" y="140"
      text-anchor="middle"
      class="pwSignalVoltage">
    ${pnp ? "ON ≈ +24 VDC" : "ON ≈ 0 VDC"}
</text>  

        <!-- PLC INPUT MODULE -->

        <rect x="410" y="85"
              width="155" height="110" rx="5"/>

        <text x="487" y="112"
              text-anchor="middle">
            PLC INPUT
        </text>

        <text x="425" y="147">IN 0</text>

        <text x="505" y="175">COM</text>

        <circle cx="410" cy="153" r="4"/>
        <circle cx="565" cy="165" r="4"/>

        <!-- INPUT COMMON -->

        <path class="${pnp ? "pwCommon" : "pwPositive"}"
              d="M565 165 H590 V${pnp ? 240 : 40}"/>

        <circle cx="590"
                cy="${pnp ? 240 : 40}" r="4"/>

    `);
}


/* RELAY OUTPUT */

function plcRelayOutputDiagram() {
    return plcWireSVG(`

        <text x="30" y="35">+24 VDC</text>

        <path class="pwPositive"
              d="M30 50 H85 V130 H150"/>

        <!-- PLC RELAY OUTPUT -->

        <rect x="150" y="75"
              width="235" height="115" rx="5"/>

        <text x="267" y="100"
              text-anchor="middle">
            PLC RELAY OUTPUT
        </text>

        <path d="M150 130 H215
                 M215 130 L300 110
                 M310 130 H385"/>

        <circle cx="215" cy="130" r="4"/>
        <circle cx="310" cy="130" r="4"/>

        <text x="170" y="160">COM</text>
        <text x="335" y="160">NO</text>

        <!-- INDICATOR LOAD -->

        <path class="pwSignal"
              d="M385 130 H470"/>

        <circle cx="495" cy="130" r="25"/>

        <path d="M478 113 L512 147
                 M512 113 L478 147"/>

        <text x="495" y="180"
              text-anchor="middle">
            24 VDC Lamp
        </text>

        <path class="pwCommon"
              d="M520 130 H585 V230 H30"/>

        <text x="30" y="255">0 VDC</text>

    `);
}

/* MAIN PAGE */

function plcWiringHTML() {

    return `
        <section class="subpanel" id="plcWiring">

            <h3>PLC Wiring Diagrams</h3>

            <p class="footNote">
                Industrial PLC power, digital inputs,
                sensor wiring and output circuits.
            </p>

            <div class="mttCalcAccordion">

                ${plcWireCard(
        "24 VDC Pushbutton Input",
        plcPushbuttonDiagram(),
        "A normally open pushbutton supplies +24 VDC to a compatible sinking input when pressed."
    )}

                ${plcWireCard(
        "PNP Sensor — Sourcing Output",
        plcSensorDiagram("PNP"),
        "A PNP sensor supplies positive voltage to a sinking PLC input. Input common connects to 0 VDC."
    )}

                ${plcWireCard(
        "NPN Sensor — Sinking Output",
        plcSensorDiagram("NPN"),
        "An NPN sensor switches the input toward 0 VDC. A compatible sourcing PLC input has its common connected to +24 VDC."
    )}

                ${plcWireCard(
        "PLC Relay Output — 24 VDC Load",
        plcRelayOutputDiagram(),
        "An isolated normally open relay contact switches external 24 VDC power to an indicator load."
    )}

                ${plcWireAdditionalCards()}
                
            </div>

            <p class="footNote">
              Generic training diagrams only.

              Terminal names are illustrative and do not
              represent a specific PLC catalog number.

              Verify manufacturer terminal assignments,
              input polarity, output ratings, common groups,
              analog channel configuration and circuit protection.

              I/O channels sharing a common must use compatible
              polarity and supply arrangements.

              A 0 VDC common is not necessarily connected
              to protective earth.

              Required disconnects, grounding and protective
              devices may not be shown.

              These are ordinary control circuits, not
              safety-rated control circuits.

              Apply lockout/tagout, isolate all energy sources
              and verify absence of voltage before wiring.
            </p>

        </section>
    `;
}
/* ==========================================
   PLC WIRING — INITIALIZATION
   ========================================== */

function plcWiringInit() {

    const root = document.getElementById("plcWiring");

    if (!root) return;

    // Reserved for future interactive diagram controls.

}
/* ==========================================
   MTT V2 — ADDITIONAL PLC WIRING DIAGRAMS
   ========================================== */

function plcWireAdditionalCards() {

    const t = (x, y, s, anchor = 'start') =>
        `<text x="${x}" y="${y}" text-anchor="${anchor}">${s}</text>`;

    const w = (d, c = 'pwSignal') =>
        `<path class="${c}" d="${d}"/>`;

    const dot = (x, y) =>
        `<circle cx="${x}" cy="${y}" r="3.5"/>`;

    const box = (x, y, width, height, title, lines = []) =>
        `<rect x="${x}" y="${y}"
               width="${width}" height="${height}" rx="5"/>`
        + t(x + width / 2, y + 22, title, 'middle')
        + lines.map(([lx, ly, s, a]) =>
            t(x + lx, y + ly, s, a)
        ).join('');

    const rails = (bottom = 240) =>
        t(30, 25, '+24 VDC')
        + w('M30 40 H610', 'pwPositive')
        + w(`M30 ${bottom} H610`, 'pwCommon')
        + t(30, bottom + 22, '0 VDC');

    const lamp = (x, y) =>
        `<circle cx="${x}" cy="${y}" r="19"/>
         <path d="M${x - 13} ${y - 13} L${x + 13} ${y + 13}
                  M${x + 13} ${y - 13} L${x - 13} ${y + 13}"/>`;

    const coil = (x, y, name) =>
        `<rect x="${x - 32}" y="${y - 18}"
               width="64" height="36" rx="3"/>`
        + t(x, y + 5, name, 'middle');

    /* FLYBACK DIODE
       Cathode at top, anode at bottom */

    const diode = (x, y) =>
        `<path d="M${x - 10} ${y - 10} H${x + 10}"/>
         <path d="M${x} ${y - 10}
                  L${x - 10} ${y + 10}
                  H${x + 10} Z"
               style="fill:var(--ui-panel)"/>`;

    const card = (
        title,
        svg,
        description,
        check,
        height = 280
    ) => plcWireCard(
        title,
        plcWireSVG(svg, height),
        `${description}
         <br><strong>Field check:</strong> ${check}`
    );


    /* ======================================
       SOURCING AND SINKING TRANSISTOR OUTPUTS
       ====================================== */

    const transistor = source => {

        const commonY = source ? 40 : 240;
        const loadY = source ? 195 : 105;

        return rails()

            + box(
                65, 75, 220, 130,
                source ? 'PLC SOURCING DO' : 'PLC SINKING DO',
                [
                    [15, 38, source ? 'V+ / COM' : '0V / COM'],
                    [166, 110, 'OUT 0']
                ]
            )

            + w(
                `M65 120 H50 V${commonY}`,
                source ? 'pwPositive' : 'pwCommon'
            )

            + dot(50, commonY)

            + w('M65 120 H105 V160 H140')
            + w('M140 160 L190 145 M200 160 H285')

            + dot(140, 160)
            + dot(200, 160)

            + w('M285 160 H515')

            + t(
                385, 140,
                source ? 'ON ≈ +24 VDC' : 'ON ≈ 0 VDC',
                'middle'
            )

            + (
                source

                    ? w('M515 160 V176')
                    + lamp(515, loadY)
                    + w('M515 214 V240', 'pwCommon')
                    + dot(515, 240)

                    : w('M515 160 V124')
                    + lamp(515, loadY)
                    + w('M515 86 V40', 'pwPositive')
                    + dot(515, 40)
            )

            + t(545, loadY + 5, 'LOAD')

            + t(
                320, 225,
                source ? 'High-side switch' : 'Low-side switch',
                'middle'
            );
    };


    /* ======================================
       24 VDC POWER DISTRIBUTION
       ====================================== */

    const power =

        box(35, 85, 145, 120, '24 VDC SUPPLY', [
            [15, 50, 'DC +'],
            [15, 94, 'DC -']
        ])

        + w('M180 135 H205 V40 H235', 'pwPositive')

        + `<rect x="235" y="33"
                 width="45" height="14" rx="2"/>`

        + w('M235 40 H280', 'pwPositive')
        + t(257, 25, 'F1', 'middle')

        + w('M280 40 H610', 'pwPositive')

        + w('M180 179 H205 V240 H610', 'pwCommon')

        + t(300, 25, 'Protected +24 VDC')
        + t(300, 263, '0 VDC return')

        + box(325, 85, 110, 105, 'PLC', [
            [15, 50, '+24V'],
            [15, 87, '0V']
        ])

        + box(480, 85, 120, 105, 'FIELD I/O', [
            [15, 50, '+24V'],
            [15, 87, '0V']
        ])

        + w(
            'M325 135 H310 V40 M480 135 H465 V40',
            'pwPositive'
        )

        + w(
            'M325 172 H300 V240 M480 172 H455 V240',
            'pwCommon'
        )

        + [310, 465].map(x => dot(x, 40)).join('')
        + [300, 455].map(x => dot(x, 240)).join('');


    /* ======================================
       INTERPOSING RELAY
       ====================================== */

    const relay =

        t(30, 25, 'CONTROL +24 VDC')

        + w('M30 40 H305', 'pwPositive')
        + w('M30 240 H305', 'pwCommon')

        + t(30, 263, 'CONTROL 0 VDC')

        + box(45, 75, 120, 90, 'PLC DO', [
            [10, 45, 'V+'],
            [62, 70, 'OUT 0']
        ])

        + w('M45 120 H35 V40', 'pwPositive')
        + dot(35, 40)

        + w('M165 145 H220 V160')
        + coil(220, 178, 'K1')
        + w('M220 196 V240', 'pwCommon')
        + dot(220, 240)

        + w('M220 145 H285 V168')
        + diode(285, 178)
        + w('M285 188 V212 H220')

        + dot(220, 145)
        + dot(220, 212)
        + t(285, 157, 'D1', 'middle')

        + `<path d="M320 55 V230"
                 stroke-dasharray="4 6"/>`

        + t(330, 220, 'Separate circuit')

        + t(350, 25, 'LOAD +24 VDC')
        + w('M350 40 H610', 'pwPositive')
        + w('M350 240 H610', 'pwCommon')
        + t(350, 263, 'LOAD 0 VDC')

        + w('M410 40 V95', 'pwPositive')

        + `<path d="M410 95 L440 125"/>`

        + dot(410, 95)
        + dot(410, 135)

        + w('M410 135 V155 H530 V161')
        + lamp(530, 180)
        + w('M530 199 V240', 'pwCommon')

        + dot(410, 40)
        + dot(530, 240)

        + t(451, 108, 'K1 NO')
        + t(555, 185, 'LOAD');


    /* ======================================
       SOLENOID WITH FLYBACK DIODE
       ====================================== */

    const solenoid = rails()

        + box(50, 75, 155, 95, 'PLC SOURCING DO', [
            [12, 45, 'V+'],
            [95, 77, 'OUT 0']
        ])

        + w('M50 120 H40 V40', 'pwPositive')
        + dot(40, 40)

        + w('M205 152 H370 V167')
        + coil(370, 185, 'Y1')
        + w('M370 203 V240', 'pwCommon')

        + dot(370, 240)

        + w('M370 152 H505 V175')
        + diode(505, 185)
        + w('M505 195 V218 H370')

        + dot(370, 152)
        + dot(370, 218)

        + t(285, 134, 'Switched +24 VDC', 'middle')
        + t(505, 142, 'D1', 'middle')

        + t(520, 170, 'K')
        + t(520, 206, 'A')

        + t(350, 226, '24 VDC coil', 'end');


    /* ======================================
       TWO-WIRE 4–20 mA ANALOG INPUT
       ====================================== */

    const twoWire = rails()

        + box(65, 85, 185, 110, '2-WIRE TRANSMITTER', [
            [12, 50, 'TX +'],
            [120, 78, 'TX -']
        ])

        + w('M65 135 H45 V40', 'pwPositive')
        + dot(45, 40)

        + w('M250 163 H410')
        + t(330, 145, '4–20 mA', 'middle')

        + box(410, 85, 155, 110, 'PASSIVE PLC AI', [
            [12, 78, 'I+'],
            [140, 100, 'I- / RTN', 'end']
        ])

        + w('M565 185 H590 V240', 'pwCommon')

        + dot(590, 240)
        + dot(250, 163)
        + dot(410, 163)

        + t(
            320, 220,
            'External supply powers the series loop',
            'middle'
        );


    /* ======================================
       THREE-WIRE 4–20 mA ANALOG INPUT
       ====================================== */

    const threeWire = rails()

        + box(65, 80, 185, 125, '3-WIRE TRANSMITTER', [
            [12, 50, 'V+'],
            [12, 105, '0V'],
            [112, 79, 'OUT I']
        ])

        + w('M65 130 H45 V40', 'pwPositive')
        + dot(45, 40)

        + w('M65 185 H45 V240', 'pwCommon')
        + dot(45, 240)

        + w('M250 159 H410')
        + t(330, 140, '4–20 mA', 'middle')

        + box(410, 80, 155, 125, 'PASSIVE PLC AI', [
            [12, 79, 'I+'],
            [140, 105, 'I- / RTN', 'end']
        ])

        + w('M565 185 H590 V240', 'pwCommon')

        + dot(590, 240)
        + dot(410, 159)

        + t(
            320, 222,
            'Shared signal return in this example',
            'middle'
        );


    /* ======================================
       ANALOG OUTPUT TO VFD
       ====================================== */

    const analogOut =

        box(55, 60, 195, 155, 'ACTIVE PLC AO', [
            [115, 70, 'I OUT+'],
            [112, 120, 'I OUT-']
        ])

        + box(405, 60, 180, 155, 'PASSIVE VFD AI', [
            [15, 70, 'AI (mA)'],
            [15, 120, 'ACM']
        ])

        + w('M250 130 H405')
        + w('M250 180 H405', 'pwCommon')

        + t(327, 110, '4–20 mA', 'middle')
        + t(327, 204, 'Signal return', 'middle')

        + dot(250, 130)
        + dot(405, 130)
        + dot(250, 180)
        + dot(405, 180)

        + t(
            320, 252,
            'Speed reference only — not a run command',
            'middle'
        );


    /* ======================================
       INDUSTRIAL ETHERNET NETWORK
       ====================================== */

    const network =

        box(225, 90, 190, 100, 'INDUSTRIAL SWITCH', [
            [95, 58, 'Ethernet ports', 'middle']
        ])

        + box(30, 25, 140, 65, 'PLC', [
            [70, 44, 'Ethernet', 'middle']
        ])

        + box(470, 25, 140, 65, 'HMI', [
            [70, 44, 'Ethernet', 'middle']
        ])

        + box(30, 215, 140, 65, 'VFD', [
            [70, 44, 'Ethernet', 'middle']
        ])

        + box(470, 215, 140, 65, 'SERVICE PC', [
            [70, 44, 'Authorized', 'middle']
        ])

        + [
            'M170 58 H200 V110 H225',
            'M470 58 H440 V110 H415',
            'M170 248 H200 V168 H225',
            'M470 248 H440 V168 H415'

        ].map(d =>

            `<path d="${d}"
                   style="stroke:var(--ui-accent);
                          stroke-width:3"/>`

        ).join('')

        + t(
            320, 315,
            'Example switched Ethernet topology',
            'middle'
        );


    /* ======================================
       COMPLETE PLC CONTROL SYSTEM
       ====================================== */

    const system = rails(330)

        + box(40, 85, 145, 105, 'PNP SENSOR', [
            [10, 50, 'BN +'],
            [10, 90, 'BU 0V'],
            [98, 72, 'BK']
        ])

        + w('M40 135 H25 V40 H30', 'pwBrown')
        + w('M40 175 H25 V330 H30', 'pwCommon')

        + w('M185 157 H260', 'pwBlackOutline')
        + w('M185 157 H260', 'pwBlack')

        + t(222, 147, 'BK', 'middle')

        + box(260, 70, 165, 185, 'PLC / I-O', [
            [10, 50, 'PWR +'],
            [10, 87, 'IN 0'],
            [10, 130, 'DI COM'],
            [10, 170, 'PWR 0V'],
            [113, 110, 'V+'],
            [113, 152, 'OUT 0']
        ])

        + w('M260 120 H245 V40', 'pwPositive')
        + dot(245, 40)

        + w('M260 200 H210 V330', 'pwCommon')
        + dot(210, 330)

        + w('M260 240 H235 V330', 'pwCommon')
        + dot(235, 330)

        + w('M425 180 H450 V40', 'pwPositive')
        + dot(450, 40)

        + w('M425 222 H530 V235')
        + coil(530, 253, 'K1')
        + w('M530 271 V330', 'pwCommon')

        + dot(530, 330)

        + w('M530 222 H595 V243')
        + diode(595, 253)
        + w('M595 263 V292 H530')

        + dot(530, 222)
        + dot(530, 292)

        + t(
            320, 310,
            'DI: sinking / DO: sourcing',
            'middle'
        );


    /* ======================================
       BUILD ADDITIONAL ACCORDION CARDS
       ====================================== */

    return [

        card(
            '24 VDC PLC Power Distribution',
            power,
            'A protected DC supply feeds the PLC and compatible field loads in parallel. Upstream AC supply wiring and protective earth are not shown.',
            'Verify voltage at each load under operating conditions. Size branch protection and conductors to equipment requirements.'
        ),

        card(
            'Sourcing Transistor Output — PNP / High Side',
            transistor(true),
            'A sourcing DC output switches the positive side of a compatible load. The internal switch is functional, not a transistor pinout.',
            'Confirm module supply terminals, load current, leakage current and output voltage drop.'
        ),

        card(
            'Sinking Transistor Output — NPN / Low Side',
            transistor(false),
            'A sinking DC output completes the return path to 0 VDC.',
            'With the load and supply connected, the output should approach 0 VDC relative to supply common when ON.'
        ),

        card(
            'Interposing Relay — Separate Load Circuit',
            relay,
            'A sourcing PLC output energizes K1. Its normally open contact switches a separate load circuit. Required circuit protection is not shown.',

        ),

        card(
            '24 VDC Solenoid — Flyback Diode',
            solenoid,
            'The diode cathode connects to the coil positive side and the anode connects to the negative side. This suppresses turn-off voltage transients.',
            'Verify diode polarity, coil current and manufacturer suppression requirements. A flyback diode can increase coil release time.'
        ),

        card(
            '2-Wire 4–20 mA — Loop-Powered Transmitter',
            twoWire,
            'An external supply drives current through the transmitter and passive PLC current input in series.',
            'Configure current mode and verify loop voltage budget, input burden and minimum transmitter voltage.'
        ),

        card(
            '3-Wire 4–20 mA — Active Transmitter',
            threeWire,
            'The transmitter receives separate DC power and sources current into a passive PLC input. This example uses a shared 0 VDC return.',
            'Verify transmitter output type, isolation requirements and terminal assignments. Not all three-wire transmitters use this topology.'
        ),

        card(
            '4–20 mA PLC Analog Output to VFD',
            analogOut,
            'An active PLC current output drives a compatible passive VFD current input. When configured as the speed reference, the analog signal establishes the requested speed. Run commands and safety functions are separate. Do not treat a zero speed reference as electrical isolation or a safety stop.',
        ),
        card(
            'PLC Ethernet Network — Switched Star',
            network,
            'An industrial Ethernet switch connects compatible PLC, HMI, VFD and authorized service computer devices.',
            'Check physical link, IP addresses, subnet masks, supported protocols and controller communication paths.',
            340
        ),

        card(
            'Complete PLC Control System — 24 VDC I/O',
            system,
            'A PNP sensor feeds a sinking PLC input. A sourcing output energizes a suppressed relay coil. Downstream machinery is not shown.',
            'Verify individual supply and common terminals against manufacturer documentation. This is ordinary control wiring, not a safety circuit.',
            370
        )

    ].join('');

}