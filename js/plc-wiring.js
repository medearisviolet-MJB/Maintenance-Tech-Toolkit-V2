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

            </div>

            <p class="footNote">
                Generic training diagrams only.
                Verify manufacturer terminal assignments,
                input polarity, output ratings and circuit
                protection. De-energize and follow site
                LOTO procedures before wiring.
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