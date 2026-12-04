
'use strict';

// =========================================
// MTT V2 - PNP / NPN Sensor Analyzer
// =========================================

function edSensorHTML() {

    const field = (id, label, placeholder) => `
        <label class="edField">
            <span>${label}</span>
            <input
                id="${id}"
                type="number"
                min="0"
                step="any"
                placeholder="${placeholder}"
            >
        </label>
    `;

    const select = (id, label, options) => `
        <label class="edField">
            <span>${label}</span>
            <select id="${id}">
                ${options.map(option => `
                    <option value="${option[0]}">
                        ${option[1]}
                    </option>
                `).join('')}
            </select>
        </label>
    `;

    return `
        <details class="edCard">

            <summary>PNP / NPN Sensor Analyzer</summary>

            <div class="edBody">

                <h4>Sensor Configuration</h4>

                <div class="edGrid">

                    ${select(
                        'edSnDevice',
                        'Sensor Type',
                        [
                            ['prox', 'Proximity Sensor'],
                            ['photo', 'Photoelectric Sensor'],
                            ['other', 'Other Discrete Sensor']
                        ]
                    )}

                    ${select(
                        'edSnType',
                        'Output Configuration',
                        [
                            ['pnp', 'PNP - Sourcing'],
                            ['npn', 'NPN - Sinking']
                        ]
                    )}

                    ${select(
                        'edSnMode',
                        'Output Operation',
                        [
                            ['no', 'Normally Open'],
                            ['nc', 'Normally Closed']
                        ]
                    )}

                    ${select(
                        'edSnTarget',
                        'Target Detected Condition',
                        [
                            ['yes', 'Target Present'],
                            ['no', 'Target Absent']
                        ]
                    )}

                    ${select(
                        'edSnLED',
                        'Sensor Output LED',
                        [
                            ['unknown', 'Unknown'],
                            ['on', 'ON'],
                            ['off', 'OFF']
                        ]
                    )}

                    ${select(
                        'edSnInput',
                        'Raw PLC Input Status',
                        [
                            ['unknown', 'Unknown'],
                            ['on', 'ON'],
                            ['off', 'OFF']
                        ]
                    )}

                    ${select(
                        'edSnCommon',
                        'PLC Input Common Connected To',
                        [
                            ['unknown', 'Unknown'],
                            ['negative', '0 VDC'],
                            ['positive', '+24 VDC']
                        ]
                    )}

                </div>

                <h4>Sensor Wiring Reference</h4>

                <div id="edSnDiagram"></div>

                <p class="footNote">
                    Diagram shows the expected configuration
                    for a conventional three-wire DC sensor.
                    Verify actual wire colors, pin assignments,
                    PLC input type and sensor specifications.
                    Not intended for safety-rated sensors.
                </p>

                <h4>Voltage Measurements</h4>

                <div class="edGrid">

                    ${field(
                        'edSnSupply',
                        'Sensor Supply Brown to Blue (VDC)',
                        '24'
                    )}

                    ${field(
                        'edSnOutput',
                        'Black Wire to 0 VDC (V)',
                        '24'
                    )}

                    ${field(
                        'edSnTerminal',
                        'PLC Input Terminal to 0 VDC (V)',
                        '24'
                    )}

                </div>

                <p class="footNote">
                    Enter readings taken with the sensor
                    connected to its intended PLC input.
                    Use the same DC reference and target
                    condition for all measurements.
                    Verify the sensor and PLC share the
                    required supply reference.
                </p>

                <div class="edButtons">

                    <button type="button" id="edSnAnalyze">
                        Analyze Sensor
                    </button>

                    <button type="button" id="edSnReset">
                        Reset
                    </button>

                </div>

                <h4>Training Examples</h4>

                <div class="edSnExamples">

                    <button type="button" data-sn-example="pnp">
                        Normal PNP
                    </button>

                    <button type="button" data-sn-example="npn">
                        Normal NPN
                    </button>

                    <button type="button" data-sn-example="nc">
                        Normally Closed
                    </button>

                    <button type="button" data-sn-example="wire">
                        Field Wiring Fault
                    </button>

                    <button type="button" data-sn-example="common">
                        Incorrect Common
                    </button>

                    <button type="button" data-sn-example="stuck">
                        Possible Stuck Output
                    </button>

                    <button type="button" data-sn-example="input">
                        PLC Input Fault
                    </button>

                    <button type="button" data-sn-example="power">
                        Missing Sensor Power
                    </button>

                </div>

                <div id="edSnResults"
                    aria-live="polite">
                </div>

            </div>

        </details>
    `;
}


// =========================================
// Dynamic Sensor Wiring Diagram
// =========================================

function edSensorDiagram(type, active) {

    const pnp = type === 'pnp';

    const commonLabel = pnp
        ? '0 VDC'
        : '+24 VDC';

    const inputType = pnp
        ? 'SINKING INPUT'
        : 'SOURCING INPUT';

    const commonY = pnp ? 230 : 28;

    const expectedOutput = active
        ? (pnp ? 'HIGH' : 'LOW')
        : (pnp ? 'LOW' : 'HIGH');

    return `
        <svg
            viewBox="0 0 480 270"
            role="img"
            aria-label="${type.toUpperCase()} sensor wiring reference">

            <!-- Power rails -->

            <path d="M20 28 H460"
                stroke="#ef4444"
                stroke-width="3"
                fill="none"/>

            <text x="22" y="19"
                fill="#f87171"
                font-size="12">
                +24 VDC
            </text>

            <path d="M20 230 H460"
                stroke="#60a5fa"
                stroke-width="3"
                fill="none"/>

            <text x="22" y="250"
                fill="#93c5fd"
                font-size="12">
                0 VDC
            </text>

            <!-- Sensor housing -->

            <rect x="55" y="65"
                width="150" height="125"
                rx="8"
                fill="#172435"
                stroke="#607e99"/>

            <text x="130" y="85"
                text-anchor="middle"
                fill="#38bdf8"
                font-weight="bold"
                font-size="14">
                ${type.toUpperCase()} SENSOR
            </text>

            <!-- Brown supply wire -->

            <path d="M55 103 H36 V28"
                stroke="#b77945"
                stroke-width="3"
                fill="none"/>

            <circle cx="36" cy="28"
                r="4" fill="#ef4444"/>

            <text x="65" y="107"
                fill="#d6a477"
                font-size="11">
                BN / BROWN
            </text>

            <!-- Blue return wire -->

            <path d="M55 165 H36 V230"
                stroke="#60a5fa"
                stroke-width="3"
                fill="none"/>

            <circle cx="36" cy="230"
                r="4" fill="#60a5fa"/>

            <text x="65" y="169"
                fill="#93c5fd"
                font-size="11">
                BU / BLUE
            </text>

            <!-- Black signal wire -->

            <path d="M205 125 H285"
                stroke="#0b1220"
                stroke-width="6"
                fill="none"/>

            <path d="M205 125 H285"
                stroke="#cbd5e1"
                stroke-width="2"
                stroke-dasharray="6 4"
                fill="none"/>

            <text x="245" y="113"
                fill="#cbd5e1"
                text-anchor="middle"
                font-size="11">
                BK / BLACK
            </text>

            <!-- PLC input module -->

            <rect x="285" y="65"
                width="145" height="125"
                rx="8"
                fill="#172435"
                stroke="#607e99"/>

            <text x="357" y="87"
                fill="#38bdf8"
                text-anchor="middle"
                font-weight="bold"
                font-size="14">
                PLC INPUT
            </text>

            <text x="357" y="105"
                fill="#94a3b8"
                text-anchor="middle"
                font-size="10">
                ${inputType}
            </text>

            <circle cx="285" cy="125"
                r="4" fill="#38bdf8"/>

            <text x="298" y="129"
                fill="#e2e8f0"
                font-size="11">
                IN
            </text>

            <!-- Conceptual input load -->

            <path d="M318 125 H340
                l6 -6 l8 12 l8 -12
                l8 12 l6 -6 H393 V165 H430"
                stroke="#cbd5e1"
                stroke-width="2"
                fill="none"/>

            <text x="397" y="180"
                fill="#94a3b8"
                font-size="10">
                COM
            </text>

            <!-- Common connection -->

            <path d="M430 165 H448 V${commonY}"
                stroke="${pnp ? '#60a5fa' : '#ef4444'}"
                stroke-width="3"
                fill="none"/>

            <circle cx="448" cy="${commonY}"
                r="4"
                fill="${pnp ? '#60a5fa' : '#ef4444'}"/>

            <text x="240" y="212"
                text-anchor="middle"
                fill="#94a3b8"
                font-size="12">
                Expected PLC Common: ${commonLabel}
            </text>

            <!-- Expected output indicator -->

            <circle cx="72" cy="138"
                r="5"
                fill="${active ? '#4ade80' : '#64748b'}"/>

            <text x="83" y="142"
                fill="#cbd5e1"
                font-size="10">
                Expected: ${active ? 'ON' : 'OFF'}
            </text>

            <text x="245" y="143"
                text-anchor="middle"
                fill="#38bdf8"
                font-size="10">
                ${expectedOutput}
            </text>

        </svg>
    `;
}


// =========================================
// Sensor Analyzer Initialization
// =========================================

function edSensorInit() {

    const analyze =
        document.getElementById('edSnAnalyze');

    const reset =
        document.getElementById('edSnReset');

    const results =
        document.getElementById('edSnResults');

    if (!analyze || !reset || !results) return;

    const root = analyze.closest('.edCard');

    if (!root || root.dataset.snInitialized === '1') {
        return;
    }

    root.dataset.snInitialized = '1';

    const get = id =>
        root.querySelector('#' + id);

    const read = id => {

        const input = get(id);

        if (!input || input.value.trim() === '') {
            return null;
        }

        const value = Number(input.value);

        return Number.isFinite(value) && value >= 0
            ? value
            : NaN;
    };

    function expectedActive() {

        const normallyOpen =
            get('edSnMode').value === 'no';

        const target =
            get('edSnTarget').value === 'yes';

        return normallyOpen ? target : !target;
    }

    function updateDiagram() {

        get('edSnDiagram').innerHTML =
            edSensorDiagram(
                get('edSnType').value,
                expectedActive()
            );
    }

    root.addEventListener('input', () => {

        updateDiagram();

        results.innerHTML = '';
    });

    root.addEventListener('change', () => {

        updateDiagram();

        results.innerHTML = '';
    });

    updateDiagram();


    // =========================================
    // Analyze sensor measurements
    // =========================================

    analyze.addEventListener('click', () => {

        const type = get('edSnType').value;
        const pnp = type === 'pnp';

        const led = get('edSnLED').value;
        const input = get('edSnInput').value;
        const common = get('edSnCommon').value;

        const supply = read('edSnSupply');
        const output = read('edSnOutput');
        const terminal = read('edSnTerminal');

        const expectedOn = expectedActive();

        const valid = [supply, output, terminal]
            .every(value =>
                value !== null &&
                Number.isFinite(value)
            );

        if (!valid) {

            results.innerHTML = edMessage(
                'warning',
                'Incomplete Measurements',
                'Enter valid supply, sensor output and PLC terminal voltage readings.'
            );

            return;
        }

        let messages = '';

        const expectedCommon = pnp
            ? 'negative'
            : 'positive';

        const commonCorrect =
            common === expectedCommon;

        const supplyAvailable = supply >= 18;

        const supplyNormal =
            supply >= 21.6 && supply <= 26.4;

        // General voltage screening thresholds

        const lowLimit = 2;

        const highLimit = supply - 2;

        function voltageState(value) {

            if (!supplyAvailable) return 'unknown';

            if (value > supply + 2) return 'unknown';

            if (value <= lowLimit) return 'low';

            if (value >= highLimit) return 'high';

            return 'intermediate';
        }

        const outputState = voltageState(output);

        const terminalState = voltageState(terminal);

        const expectedVoltageState = pnp
            ? (expectedOn ? 'high' : 'low')
            : (expectedOn ? 'low' : 'high');

        const wireDifference =
            Math.abs(output - terminal);


        // =========================================
        // Sensor supply diagnostics
        // =========================================

        if (supply < 1) {

            messages += edMessage(
                'danger',
                'Sensor Power Missing',
                'Investigate the 24 VDC supply, branch protection, brown supply conductor, blue return conductor and sensor connector.'
            );

        } else if (!supplyNormal) {

            messages += edMessage(
                'warning',
                'Abnormal Sensor Supply Voltage',
                'Voltage is outside the selected 21.6 to 26.4 V screening range. Verify the actual sensor operating voltage specifications.'
            );

        } else {

            messages += edMessage(
                'good',
                'Sensor Supply Voltage',
                'Measured supply is within the selected screening range.'
            );
        }


        // =========================================
        // PLC common configuration
        // =========================================

        if (common === 'unknown') {

            messages += edMessage(
                'warning',
                'PLC Input Common Unknown',
                'Verify the input module wiring diagram and the actual common connection before interpreting signal voltages.'
            );

        } else if (!commonCorrect) {

            messages += edMessage(
                'danger',
                'Possible Incorrect Input Common',
                pnp
                    ? 'A conventional PNP sensor requires a compatible sinking PLC input referenced to 0 VDC. Verify the module configuration.'
                    : 'A conventional NPN sensor requires a compatible sourcing PLC input referenced to positive DC supply. Verify the module configuration.'
            );

        } else {

            messages += edMessage(
                'good',
                'Expected Common Connection',
                'The reported common connection matches the selected sensor configuration. Confirm that the input module supports this wiring.'
            );
        }


        // =========================================
        // Target and output indicator
        // =========================================

        if (led !== 'unknown' && supplyAvailable) {

            const ledOn = led === 'on';

            if (ledOn !== expectedOn) {

                messages += edMessage(
                    'warning',
                    'Unexpected Sensor Output Indicator',
                    'Verify target alignment, sensing distance, teach settings, NO/NC configuration and the meaning of the sensor LED.'
                );

            } else {

                messages += edMessage(
                    'good',
                    'Output Indicator Agreement',
                    'The reported output indicator agrees with the expected target condition.'
                );
            }
        }


        // =========================================
        // Signal voltage diagnostics
        // =========================================

        if (supplyAvailable && commonCorrect) {

            if (outputState === 'intermediate') {

                messages += edMessage(
                    'warning',
                    'Intermediate Sensor Output Voltage',
                    'Investigate sensor loading, high-resistance connections, leakage current and output specifications.'
                );

            } else if (
                outputState !== 'unknown' &&
                outputState !== expectedVoltageState
            ) {

                messages += edMessage(
                    'warning',
                    expectedOn
                        ? 'Expected Active Output Missing'
                        : 'Possible Stuck-ON Sensor Output',
                    'Verify the sensor settings, target condition, output wiring and transistor condition. Compare readings with the target both present and absent.'
                );

            } else if (
                outputState === expectedVoltageState
            ) {

                messages += edMessage(
                    'good',
                    'Sensor Output Voltage Agreement',
                    'Measured output voltage agrees with the selected sensor type and expected switching condition.'
                );
            }

            if (
                led !== 'unknown' &&
                ['high', 'low'].includes(outputState)
            ) {

                const outputActive = pnp
                    ? outputState === 'high'
                    : outputState === 'low';

                if ((led === 'on') !== outputActive) {

                    messages += edMessage(
                        'warning',
                        'Sensor LED / Voltage Mismatch',
                        'The reported output indicator does not agree with the measured signal. Investigate output loading, sensor wiring and indicator definitions.'
                    );
                }
            }

        } else {

            messages += edMessage(
                'warning',
                'Signal Analysis Limited',
                'Confirm adequate sensor power and compatible PLC common wiring before interpreting the output switching state.'
            );
        }


        // =========================================
        // Field wiring diagnostics
        // =========================================

        if (wireDifference > 2) {

            messages += edMessage(
                'warning',
                'Sensor-to-PLC Voltage Difference',
                'Investigate damaged cables, loose terminals, intermediate connectors, open conductors and incorrect reference points. Confirm both readings represent the same signal and target condition.'
            );

        } else {

            messages += edMessage(
                'good',
                'Signal Voltage Comparison',
                'Sensor output and PLC terminal readings are close. Matching voltage alone does not establish wiring continuity.'
            );
        }


        // =========================================
        // PLC digital input diagnostics
        // =========================================

        let inputVoltage = null;

        if (commonCorrect && supplyAvailable) {

            inputVoltage = pnp
                ? terminal
                : supply - terminal;

            if (inputVoltage < 0) {

                inputVoltage = null;
            }

            if (
                input !== 'unknown' &&
                ['high', 'low'].includes(terminalState)
            ) {

                const terminalActive = pnp
                    ? terminalState === 'high'
                    : terminalState === 'low';

                if (terminalActive !== (input === 'on')) {

                    messages += edMessage(
                        'danger',
                        'PLC Input Status Mismatch',
                        'The measured input terminal voltage does not agree with the reported raw input status. Verify input thresholds, module power, common wiring, input LED, channel address, forcing and module configuration.'
                    );

                } else {

                    messages += edMessage(
                        'good',
                        'PLC Input Status Agreement',
                        'The reported raw input status agrees with the measured terminal voltage screening state.'
                    );
                }
            }
        }

        if (
            input !== 'unknown' &&
            (input === 'on') !== expectedOn
        ) {

            messages += edMessage(
                'warning',
                'PLC Input Does Not Match Target',
                'Trace the signal from target detection through the sensor output, field wiring and PLC input channel.'
            );
        }

        if (
            output > supply + 2 ||
            terminal > supply + 2
        ) {

            messages += edMessage(
                'warning',
                'Unexpected Signal Voltage',
                'Signal voltage exceeds the entered sensor supply. Verify reference points, backfeed and other connected supplies.'
            );
        }


        // =========================================
        // Display diagnostic results
        // =========================================

        results.innerHTML = `

            <h3>Diagnostic Results</h3>

            <div class="edMetrics">

                <div>
                    <span>Sensor Configuration</span>
                    <strong>${type.toUpperCase()}</strong>
                </div>

                <div>
                    <span>Expected Sensor Output</span>
                    <strong>${expectedOn ? 'ON' : 'OFF'}</strong>
                </div>

                <div>
                    <span>Expected Signal Voltage</span>
                    <strong>
                        ${expectedVoltageState.toUpperCase()}
                    </strong>
                </div>

                <div>
                    <span>Sensor Supply</span>
                    <strong>${supply.toFixed(2)} V</strong>
                </div>

                <div>
                    <span>Sensor Output Voltage</span>
                    <strong>${output.toFixed(2)} V</strong>
                </div>

                <div>
                    <span>PLC Terminal Voltage</span>
                    <strong>${terminal.toFixed(2)} V</strong>
                </div>

                <div>
                    <span>Signal Voltage Difference</span>
                    <strong>${wireDifference.toFixed(2)} V</strong>
                </div>

                <div>
                    <span>Estimated Voltage Across PLC Input</span>
                    <strong>
                        ${inputVoltage === null
                            ? 'N/A'
                            : inputVoltage.toFixed(2) + ' V'}
                    </strong>
                </div>

                <div>
                    <span>Expected PLC Common</span>
                    <strong>${pnp ? '0 V' : '+24 V'}</strong>
                </div>

            </div>

            <h3>Diagnostic Findings</h3>

            ${messages}

            <p class="footNote">
                Intended for conventional three-wire 24 VDC
                PNP and NPN sensors with compatible PLC
                digital inputs and a shared supply reference.
                OFF-state voltage depends on the connected
                input circuitry. Screening thresholds are
                advisory, not manufacturer acceptance limits.
                Verify both target states before diagnosing
                a stuck or failed output. Follow LOTO and
                approved electrical safe-work procedures.
                Never bypass safety devices.
            </p>
        `;
    });


    // =========================================
    // Simulated training examples
    // =========================================

    function loadExample(name) {

        const values = {

            edSnDevice: 'prox',
            edSnType: 'pnp',
            edSnMode: 'no',
            edSnTarget: 'yes',
            edSnLED: 'on',
            edSnInput: 'on',
            edSnCommon: 'negative',

            edSnSupply: '24',
            edSnOutput: '24',
            edSnTerminal: '24'
        };

        const examples = {

            pnp: {},

            npn: {
                edSnType: 'npn',
                edSnCommon: 'positive',
                edSnOutput: '0.2',
                edSnTerminal: '0.2'
            },

            nc: {
                edSnMode: 'nc',
                edSnTarget: 'yes',
                edSnLED: 'off',
                edSnInput: 'off',
                edSnOutput: '0',
                edSnTerminal: '0'
            },

            wire: {
                edSnTerminal: '0',
                edSnInput: 'off'
            },

            common: {
                edSnCommon: 'positive',
                edSnInput: 'off'
            },

            stuck: {
                edSnTarget: 'no'
            },

            input: {
                edSnInput: 'off'
            },

            power: {
                edSnSupply: '0',
                edSnOutput: '0',
                edSnTerminal: '0',
                edSnLED: 'off',
                edSnInput: 'off'
            }
        };

        Object.assign(
            values,
            examples[name] || {}
        );

        Object.entries(values)
            .forEach(([id, value]) => {

                const element = get(id);

                if (element) {
                    element.value = value;
                }
            });

        updateDiagram();

        analyze.click();
    }

    root.querySelectorAll('[data-sn-example]')
        .forEach(button => {

            button.addEventListener('click', () => {

                loadExample(
                    button.dataset.snExample
                );
            });
        });


    // =========================================
    // Reset analyzer
    // =========================================

    reset.addEventListener('click', () => {

        root.querySelectorAll('input')
            .forEach(input => {
                input.value = '';
            });

        root.querySelectorAll('select')
            .forEach(select => {
                select.selectedIndex = 0;
            });

        results.innerHTML = '';

        updateDiagram();
    });
}
