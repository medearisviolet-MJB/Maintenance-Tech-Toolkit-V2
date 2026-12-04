
'use strict';

// =========================================
// MTT V2 - 4-20 mA Signal Diagnostics
// =========================================

function edAnalogHTML() {

    const field = (id, label, placeholder) => `
        <label class="edField">
            <span>${label}</span>
            <input
                id="${id}"
                type="number"
                step="any"
                placeholder="${placeholder}"
            >
        </label>
    `;

    return `
        <details class="edCard">

            <summary>4–20 mA Signal Diagnostics</summary>

            <div class="edBody">

                <h4>Transmitter Configuration</h4>

                <div class="edGrid">

                    <label class="edField">
                        <span>Process Units</span>
                        <select id="edAnUnit">
                            <option>PSI</option>
                            <option>bar</option>
                            <option>°F</option>
                            <option>°C</option>
                            <option>GPM</option>
                            <option>L/min</option>
                            <option>%</option>
                            <option>in</option>
                            <option>ft</option>
                            <option>mm</option>
                            <option>m</option>
                            <option>Units</option>
                        </select>
                    </label>

                    ${field(
                        'edAnMin',
                        'Lower Range Value (4 mA)',
                        '0'
                    )}

                    ${field(
                        'edAnMax',
                        'Upper Range Value (20 mA)',
                        '100'
                    )}

                    <label class="edField">
                        <span>Transmitter Fault Signaling</span>
                        <select id="edAnFaultMode">
                            <option value="unknown">
                                Unknown / Standard
                            </option>
                            <option value="ne43">
                                NAMUR NE43 Configured
                            </option>
                        </select>
                    </label>

                </div>

                <h4>Current Loop Reference</h4>

                <div id="edAnDiagram"></div>

                <p class="footNote">
                    Conventional two-wire loop-powered
                    transmitter with external DC supply
                    and passive analog input.
                    Verify actual device wiring.
                </p>

                <h4>Signal Measurements</h4>

                <div class="edGrid">

                    ${field(
                        'edAnMeasured',
                        'Measured Loop Current (mA)',
                        '12'
                    )}

                    ${field(
                        'edAnReference',
                        'Independent Process Value (Optional)',
                        '50'
                    )}

                    ${field(
                        'edAnPlcCurrent',
                        'PLC Reported Current (Optional mA)',
                        '12'
                    )}

                    ${field(
                        'edAnPlcValue',
                        'PLC Scaled Value (Optional)',
                        '50'
                    )}

                    ${field(
                        'edAnTolerance',
                        'Signal Comparison Tolerance (mA)',
                        '0.2'
                    )}

                </div>

                <p class="footNote">
                    Current measurements must use an
                    appropriate loop-current measurement
                    method. Never connect a meter in
                    current mode directly across a
                    voltage supply.
                </p>

                <h4>Optional Loop Voltage Budget</h4>

                <div class="edGrid">

                    ${field(
                        'edAnSupply',
                        'Measured Loop Supply (VDC)',
                        '24'
                    )}

                    ${field(
                        'edAnTxMin',
                        'Minimum Transmitter Voltage (V)',
                        '12'
                    )}

                    ${field(
                        'edAnBurden',
                        'Analog Input Resistance (Ω)',
                        '250'
                    )}

                    ${field(
                        'edAnWire',
                        'Total Round-Trip Wire Resistance (Ω)',
                        '20'
                    )}

                    ${field(
                        'edAnExtraDrop',
                        'Additional Fixed Voltage Drop (V)',
                        '0'
                    )}

                    ${field(
                        'edAnTxActual',
                        'Measured Transmitter Voltage (V)',
                        '20.76'
                    )}

                    ${field(
                        'edAnDesignCurrent',
                        'Maximum Design Current (mA)',
                        '20'
                    )}

                </div>

                <p class="footNote">
                    Use the transmitter minimum operating
                    voltage and analog input burden from
                    the equipment documentation. Include
                    barriers, isolators and other series
                    devices where applicable.
                </p>

                <div class="edButtons">

                    <button type="button" id="edAnAnalyze">
                        Analyze Current Loop
                    </button>

                    <button type="button" id="edAnReset">
                        Reset
                    </button>

                </div>

                <h4>Training Examples</h4>

                <div class="edSnExamples">

                    <button type="button" data-an-example="normal">
                        Normal 12 mA Signal
                    </button>

                    <button type="button" data-an-example="zero">
                        Normal 4 mA Zero
                    </button>

                    <button type="button" data-an-example="full">
                        Normal 20 mA Full Scale
                    </button>

                    <button type="button" data-an-example="open">
                        Possible Open Loop
                    </button>

                    <button type="button" data-an-example="low">
                        Transmitter Low Fault
                    </button>

                    <button type="button" data-an-example="high">
                        Transmitter High Fault
                    </button>

                    <button type="button" data-an-example="scaling">
                        PLC Scaling Fault
                    </button>

                    <button type="button" data-an-example="input">
                        Analog Input Mismatch
                    </button>

                    <button type="button" data-an-example="voltage">
                        Insufficient Loop Voltage
                    </button>

                    <button type="button" data-an-example="process">
                        Process Reading Mismatch
                    </button>

                </div>

                <div id="edAnResults"
                    aria-live="polite">
                </div>

            </div>

        </details>
    `;
}


// =========================================
// Current Loop Diagram
// =========================================

function edAnalogDiagram() {

    return `
        <svg viewBox="0 0 480 260"
            role="img"
            aria-label="Two-wire analog current loop">

            <!-- Power supply -->

            <rect x="20" y="65"
                width="105" height="125"
                rx="7"
                fill="#172435"
                stroke="#607e99"/>

            <text x="72" y="86"
                text-anchor="middle"
                fill="#e2e8f0"
                font-size="11">
                DC SUPPLY
            </text>

            <text id="edAnDiagramSupply"
                x="72" y="130"
                text-anchor="middle"
                fill="#38bdf8"
                font-weight="bold"
                font-size="18">
                -- V
            </text>

            <text x="111" y="105"
                fill="#f87171">+</text>

            <text x="111" y="170"
                fill="#93c5fd">−</text>

            <!-- Positive supply conductor -->

            <path d="M125 100 H145 V42 H180"
                fill="none"
                stroke="#ef4444"
                stroke-width="3"/>

            <!-- Transmitter -->

            <rect x="180" y="15"
                width="155" height="60"
                rx="7"
                fill="#172435"
                stroke="#607e99"/>

            <text x="257" y="36"
                text-anchor="middle"
                fill="#e2e8f0"
                font-size="11">
                2-WIRE TRANSMITTER
            </text>

            <text x="190" y="47"
                fill="#cbd5e1"
                font-size="13">+</text>

            <text x="322" y="47"
                fill="#cbd5e1"
                font-size="13">−</text>

            <text id="edAnDiagramTx"
                x="257" y="60"
                text-anchor="middle"
                fill="#38bdf8"
                font-size="14">
                -- V
            </text>

            <!-- Current signal conductor -->

            <path id="edAnSignalWire"
                d="M335 42 H415 V100"
                fill="none"
                stroke="#64748b"
                stroke-width="3"/>

            <!-- Current measurement display -->

            <rect x="175" y="100"
                width="155" height="55"
                rx="6"
                fill="#111e2d"
                stroke="#475569"/>

            <text x="252" y="117"
                text-anchor="middle"
                fill="#94a3b8"
                font-size="10">
                LOOP CURRENT
            </text>

            <text id="edAnDiagramCurrent"
                x="252" y="141"
                text-anchor="middle"
                fill="#38bdf8"
                font-size="20"
                font-weight="bold">
                -- mA
            </text>

            <!-- PLC analog input -->

            <rect x="350" y="100"
                width="110" height="95"
                rx="7"
                fill="#172435"
                stroke="#607e99"/>

            <text x="405" y="125"
                text-anchor="middle"
                fill="#e2e8f0"
                font-size="11">
                ANALOG INPUT
            </text>

            <text x="427" y="110"
                fill="#cbd5e1"
                font-size="10">AI+</text>

            <text id="edAnDiagramBurden"
                x="405" y="149"
                text-anchor="middle"
                fill="#38bdf8"
                font-size="15">
                -- Ω
            </text>

            <text x="427" y="187"
                fill="#cbd5e1"
                font-size="10">AI−</text>

            <path d="M415 195 V225 H145 V165 H125"
                fill="none"
                stroke="#60a5fa"
                stroke-width="3"/>

            <text x="255" y="246"
                text-anchor="middle"
                fill="#94a3b8"
                font-size="11">
                DC RETURN / SERIES CURRENT LOOP
            </text>

        </svg>
    `;
}


// =========================================
// Analog Analyzer Initialization
// =========================================

function edAnalogInit() {

    const analyze =
        document.getElementById('edAnAnalyze');

    const reset =
        document.getElementById('edAnReset');

    const results =
        document.getElementById('edAnResults');

    if (!analyze || !reset || !results) return;

    const root = analyze.closest('.edCard');

    if (!root || root.dataset.anInitialized === '1') {
        return;
    }

    root.dataset.anInitialized = '1';

    const get = id =>
        root.querySelector('#' + id);

    const read = id => {

        const input = get(id);

        if (!input || input.value.trim() === '') {
            return null;
        }

        const value = Number(input.value);

        return Number.isFinite(value)
            ? value
            : NaN;
    };

    const valid = value =>
        value !== null &&
        Number.isFinite(value);

    const nonnegative = value =>
        valid(value) && value >= 0;

    const format = (value, suffix, digits = 2) =>
        Number.isFinite(value)
            ? value.toFixed(digits) + ' ' + suffix
            : 'N/A';

    get('edAnDiagram').innerHTML =
        edAnalogDiagram();


    // =========================================
    // Update diagram
    // =========================================

    function updateDiagram() {

        const supply = read('edAnSupply');
        const current = read('edAnMeasured');
        const burden = read('edAnBurden');
        const transmitter = read('edAnTxActual');

        get('edAnDiagramSupply').textContent =
            format(supply, 'V', 1);

        get('edAnDiagramCurrent').textContent =
            format(current, 'mA', 2);

        get('edAnDiagramBurden').textContent =
            format(burden, 'Ω', 1);

        get('edAnDiagramTx').textContent =
            format(transmitter, 'V', 2);

        let color = '#64748b';

        if (nonnegative(current)) {

            if (current < 4 || current > 20) {

                color = '#f59e0b';

                if (current < 0.5) {
                    color = '#ef4444';
                }

            } else {

                color = '#4ade80';
            }
        }

        get('edAnSignalWire')
            .setAttribute('stroke', color);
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
    // Analyze current loop
    // =========================================

    analyze.addEventListener('click', () => {

        const unit = get('edAnUnit').value;

        const minimum = read('edAnMin');
        const maximum = read('edAnMax');

        const current = read('edAnMeasured');
        const reference = read('edAnReference');
        const plcCurrent = read('edAnPlcCurrent');
        const plcValue = read('edAnPlcValue');

        const tolerance =
            read('edAnTolerance') ?? 0.2;

        const ne43 =
            get('edAnFaultMode').value === 'ne43';

        if (
            !valid(minimum) ||
            !valid(maximum) ||
            maximum <= minimum ||
            !nonnegative(current) ||
            !nonnegative(tolerance)
        ) {

            results.innerHTML = edMessage(
                'warning',
                'Invalid or Incomplete Measurements',
                'Enter a valid increasing transmitter range, nonnegative loop current and comparison tolerance.'
            );

            return;
        }

        if (
            (reference !== null && !valid(reference)) ||
            (plcCurrent !== null &&
                !nonnegative(plcCurrent)) ||
            (plcValue !== null && !valid(plcValue))
        ) {

            results.innerHTML = edMessage(
                'warning',
                'Invalid Optional Measurement',
                'Check the optional process and PLC readings.'
            );

            return;
        }

        let messages = '';

        const span = maximum - minimum;

        const percent =
            (current - 4) / 16 * 100;

        const scaledValue =
            minimum + (current - 4) / 16 * span;

        const engineeringTolerance =
            tolerance / 16 * span;

        const normalSignal =
            current >= 4 && current <= 20;

        const signalUsable =
            normalSignal ||
            (
                ne43 &&
                current >= 3.8 &&
                current <= 20.5
            );

        let expectedCurrent = null;
        let signalError = null;
        let plcError = null;


        // =========================================
        // Signal range diagnostics
        // =========================================

        if (current < 0.5) {

            messages += edMessage(
                'danger',
                'Possible Open or Unpowered Loop',
                'Near-zero current may indicate missing supply power, an open conductor, incorrect polarity, an open input circuit or a failed transmitter.'
            );

        } else if (
            ne43 &&
            (current <= 3.6 || current >= 21)
        ) {

            messages += edMessage(
                'danger',
                current <= 3.6
                    ? 'Transmitter Low Fault Signal'
                    : 'Transmitter High Fault Signal',
                'The current falls within a configured NAMUR NE43 failure signaling region. Check transmitter diagnostics and fault configuration.'
            );

        } else if (
            ne43 &&
            (
                (current > 3.6 && current < 3.8) ||
                (current > 20.5 && current < 21)
            )
        ) {

            messages += edMessage(
                'warning',
                'Ambiguous NE43 Signal Region',
                'Verify transmitter configuration, accuracy and current measurement before interpreting the signal.'
            );

        } else if (current < 4) {

            messages += edMessage(
                'warning',
                'Signal Below 4 mA',
                'Possible process underrange, calibration error, insufficient loop voltage or transmitter fault. Verify device-specific signaling limits.'
            );

        } else if (current > 20) {

            messages += edMessage(
                'warning',
                'Signal Above 20 mA',
                'Possible process overrange, calibration error or transmitter alarm. Verify device-specific signaling limits.'
            );

        } else {

            messages += edMessage(
                'good',
                'Signal Within Nominal Range',
                'Measured current is within 4–20 mA. This does not independently establish transmitter accuracy.'
            );
        }

        if (current === 4) {

            messages += edMessage(
                'good',
                'Live Zero Signal',
                'A 4 mA signal represents the configured lower range value, not necessarily a failed transmitter.'
            );
        }


        // =========================================
        // Independent process comparison
        // =========================================

        if (valid(reference)) {

            if (
                reference < minimum ||
                reference > maximum
            ) {

                messages += edMessage(
                    'warning',
                    'Reference Outside Configured Range',
                    'The independent process reading is outside the transmitter range. Check overrange behavior and configuration.'
                );

            } else {

                expectedCurrent =
                    4 +
                    (reference - minimum) /
                    span * 16;

                signalError =
                    current - expectedCurrent;

                if (signalUsable) {

                    if (
                        Math.abs(signalError) > tolerance
                    ) {

                        messages += edMessage(
                            'warning',
                            'Transmitter Signal Mismatch',
                            'Measured current differs from the current expected for the independent process reading. Verify calibration, transmitter range, process conditions and the reference instrument.'
                        );

                    } else {

                        messages += edMessage(
                            'good',
                            'Process Signal Agreement',
                            'Measured loop current agrees with the independent process value within the selected tolerance.'
                        );
                    }
                }
            }
        }


        // =========================================
        // PLC analog input comparison
        // =========================================

        if (nonnegative(plcCurrent)) {

            plcError = plcCurrent - current;

            if (Math.abs(plcError) > tolerance) {

                messages += edMessage(
                    'warning',
                    'PLC Analog Input Current Mismatch',
                    'The reported PLC current differs from the measured loop current. Check input channel configuration, current mode, wiring, channel address, calibration and module condition.'
                );

            } else {

                messages += edMessage(
                    'good',
                    'PLC Current Agreement',
                    'The reported PLC current agrees with the measured loop current within the selected tolerance.'
                );
            }
        }


        // =========================================
        // PLC engineering-unit scaling
        // =========================================

        if (valid(plcValue) && signalUsable) {

            const scalingCurrent =
                plcCurrent === null
                    ? current
                    : plcCurrent;

            const expectedPLCValue =
                minimum +
                (scalingCurrent - 4) /
                16 * span;

            const plcSignalUsable =
                (
                    scalingCurrent >= 4 &&
                    scalingCurrent <= 20
                ) ||
                (
                    ne43 &&
                    scalingCurrent >= 3.8 &&
                    scalingCurrent <= 20.5
                );

            if (!plcSignalUsable) {

                messages += edMessage(
                    'warning',
                    'PLC Scaling Comparison Limited',
                    'The PLC reported current is outside the supported measurement region. Resolve the signal fault before evaluating scaling.'
                );

            } else if (
                Math.abs(
                    plcValue - expectedPLCValue
                ) > engineeringTolerance
            ) {

                messages += edMessage(
                    'warning',
                    'Possible PLC Scaling Error',
                    'The displayed PLC value does not agree with the expected linear scaling. Verify engineering units, configured minimum and maximum, raw input conversion and program logic.'
                );

            } else {

                messages += edMessage(
                    'good',
                    'PLC Scaling Agreement',
                    'The reported engineering value agrees with the expected scaling within the selected tolerance.'
                );
            }
        }

        if (!signalUsable) {

            messages += edMessage(
                'warning',
                'Process Value Not Validated',
                'The calculated engineering value is an extrapolation of the signal. Do not treat a fault current as a valid process measurement.'
            );
        }


        // =========================================
        // Loop voltage budget
        // =========================================

        const supply = read('edAnSupply');
        const txMinimum = read('edAnTxMin');
        const burden = read('edAnBurden');
        const wire = read('edAnWire');
        const extraDrop = read('edAnExtraDrop') ?? 0;
        const txActual = read('edAnTxActual');

        const designCurrent =
            read('edAnDesignCurrent') ?? 20;

        let totalResistance = null;
        let maxResistance = null;
        let requiredVoltage = null;
        let voltageMargin = null;
        let estimatedTxVoltage = null;
        let burdenVoltage = null;

        const budgetValues = [
            supply,
            txMinimum,
            burden,
            wire
        ];

        if (budgetValues.some(v => v !== null)) {

            if (
                !budgetValues.every(nonnegative) ||
                txMinimum <= 0 ||
                !nonnegative(extraDrop) ||
                !valid(designCurrent) ||
                designCurrent < 20
            ) {

                messages += edMessage(
                    'warning',
                    'Incomplete Loop Voltage Budget',
                    'Enter valid supply voltage, transmitter minimum voltage, input burden and round-trip wire resistance. Design current must be at least 20 mA.'
                );

            } else {

                totalResistance =
                    burden + wire;

                requiredVoltage =
                    txMinimum +
                    (designCurrent / 1000) *
                    totalResistance +
                    extraDrop;

                voltageMargin =
                    supply - requiredVoltage;

                maxResistance = Math.max(
                    0,
                    (supply - txMinimum - extraDrop) /
                    (designCurrent / 1000)
                );

                estimatedTxVoltage =
                    supply -
                    (current / 1000) *
                    totalResistance -
                    extraDrop;

                burdenVoltage =
                    current / 1000 * burden;

                if (supply < 1) {

                    messages += edMessage(
                        'danger',
                        'Loop Supply Voltage Missing',
                        'Investigate power supply condition, branch protection and loop supply wiring.'
                    );
                }

                if (voltageMargin < 0) {

                    messages += edMessage(
                        'danger',
                        'Insufficient Loop Voltage Budget',
                        'The available supply cannot support the selected design current while maintaining the entered transmitter minimum voltage. Verify supply voltage, receiver burden, cable resistance and other series-device drops.'
                    );

                } else if (voltageMargin < 2) {

                    messages += edMessage(
                        'warning',
                        'Limited Loop Voltage Headroom',
                        'Calculated voltage margin is less than the selected 2 V advisory threshold. Review supply tolerance and worst-case loop loading.'
                    );

                } else {

                    messages += edMessage(
                        'good',
                        'Loop Voltage Budget',
                        'The entered values provide calculated voltage headroom at the selected design current.'
                    );
                }

                if (
                    current >= 4 &&
                    estimatedTxVoltage < txMinimum
                ) {

                    messages += edMessage(
                        'warning',
                        'Calculated Transmitter Voltage Low',
                        'The estimated transmitter terminal voltage is below its entered minimum operating requirement.'
                    );
                }
            }
        }


        // =========================================
        // Measured transmitter voltage
        // =========================================

        if (txActual !== null) {

            if (
                !nonnegative(txActual) ||
                !valid(txMinimum) ||
                txMinimum <= 0
            ) {

                messages += edMessage(
                    'warning',
                    'Incomplete Transmitter Voltage Test',
                    'Enter a valid measured transmitter voltage and its specified minimum operating voltage.'
                );

            } else if (txActual < txMinimum) {

                messages += edMessage(
                    'danger',
                    'Measured Transmitter Voltage Too Low',
                    'The measured terminal voltage is below the entered operating minimum. Investigate loop supply and voltage drops.'
                );

            } else {

                messages += edMessage(
                    'good',
                    'Transmitter Terminal Voltage',
                    'Measured terminal voltage meets the entered minimum voltage requirement.'
                );
            }

            if (
                nonnegative(txActual) &&
                nonnegative(supply) &&
                txActual > supply + 1
            ) {

                messages += edMessage(
                    'warning',
                    'Unexpected Transmitter Voltage',
                    'Measured transmitter voltage exceeds the entered supply voltage. Verify measurement points and circuit configuration.'
                );
            }
        }


        // =========================================
        // Display diagnostic metrics
        // =========================================

        const metrics = [

            [
                'Measured Loop Current',
                format(current, 'mA')
            ],

            [
                'Signal Percentage',
                format(percent, '%')
            ],

            [
                signalUsable
                    ? 'Calculated Process Value'
                    : 'Unvalidated Extrapolation',

                format(scaledValue, unit)
            ],

            [
                'Expected Loop Current',
                format(expectedCurrent, 'mA')
            ],

            [
                'Process Signal Error',
                format(signalError, 'mA')
            ],

            [
                'PLC Current Error',
                format(plcError, 'mA')
            ],

            [
                'Total External Resistance',
                format(totalResistance, 'Ω')
            ],

            [
                'Maximum External Resistance',
                format(maxResistance, 'Ω')
            ],

            [
                'Minimum Required Supply',
                format(requiredVoltage, 'V')
            ],

            [
                'Design Voltage Headroom',
                format(voltageMargin, 'V')
            ],

            [
                'Estimated Transmitter Voltage',
                format(estimatedTxVoltage, 'V')
            ],

            [
                'Analog Input Voltage Drop',
                format(burdenVoltage, 'V')
            ]
        ];

        const metricHTML = metrics.map(item => `

            <div>
                <span>${item[0]}</span>
                <strong>${item[1]}</strong>
            </div>

        `).join('');

        const barPosition = Math.max(
            0,
            Math.min(100, percent)
        );

        results.innerHTML = `

            <h3>Diagnostic Results</h3>

            <div class="edAnSignalMeter">

                <div class="edAnSignalLabels">
                    <span>4 mA</span>
                    <span>12 mA</span>
                    <span>20 mA</span>
                </div>

                <div class="edAnSignalTrack">

                    <div class="edAnSignalFill"
                        style="
                            width: ${barPosition}%;
                            background:
                                ${normalSignal
                                    ? '#38bdf8'
                                    : '#f59e0b'};
                        ">
                    </div>

                </div>

                <div class="edAnSignalLabels">
                    <span>0%</span>
                    <span>50%</span>
                    <span>100%</span>
                </div>

                <strong>
                    ${current.toFixed(2)} mA
                </strong>

            </div>

            <div class="edMetrics">
                ${metricHTML}
            </div>

            <h3>Diagnostic Findings</h3>

            ${messages}

            <p class="footNote">
                Intended for conventional linear
                4–20 mA signals and externally
                powered two-wire current loops.
                Voltage budget calculations assume
                resistive series loads and entered
                fixed voltage drops. Verify device
                specifications and worst-case
                operating conditions. NAMUR fault
                interpretation applies only when
                configured and supported.
                Follow LOTO and approved electrical
                safe-work procedures.
            </p>
        `;

        updateDiagram();
    });


    // =========================================
    // Training examples
    // =========================================

    function loadExample(name) {

        const values = {

            edAnUnit: 'PSI',
            edAnMin: '0',
            edAnMax: '100',
            edAnFaultMode: 'unknown',

            edAnMeasured: '12',
            edAnReference: '50',
            edAnPlcCurrent: '12',
            edAnPlcValue: '50',
            edAnTolerance: '0.2',

            edAnSupply: '24',
            edAnTxMin: '12',
            edAnBurden: '250',
            edAnWire: '20',
            edAnExtraDrop: '0',
            edAnTxActual: '20.76',
            edAnDesignCurrent: '20'
        };

        const examples = {

            normal: {},

            zero: {
                edAnMeasured: '4',
                edAnReference: '0',
                edAnPlcCurrent: '4',
                edAnPlcValue: '0',
                edAnTxActual: '22.92'
            },

            full: {
                edAnMeasured: '20',
                edAnReference: '100',
                edAnPlcCurrent: '20',
                edAnPlcValue: '100',
                edAnTxActual: '18.6'
            },

            open: {
                edAnMeasured: '0',
                edAnPlcCurrent: '0',
                edAnPlcValue: '',
                edAnTxActual: ''
            },

            low: {
                edAnFaultMode: 'ne43',
                edAnMeasured: '3.5',
                edAnPlcCurrent: '3.5',
                edAnPlcValue: '',
                edAnTxActual: '23.055'
            },

            high: {
                edAnFaultMode: 'ne43',
                edAnMeasured: '21.5',
                edAnPlcCurrent: '21.5',
                edAnPlcValue: '',
                edAnTxActual: '18.195',
                edAnDesignCurrent: '22'
            },

            scaling: {
                edAnPlcValue: '75'
            },

            input: {
                edAnPlcCurrent: '8',
                edAnPlcValue: '25'
            },

            voltage: {
                edAnSupply: '18',
                edAnBurden: '500',
                edAnMeasured: '11',
                edAnReference: '100',
                edAnPlcCurrent: '11',
                edAnPlcValue: '43.75',
                edAnTxActual: '12.28'
            },

            process: {
                edAnReference: '80'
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

    root.querySelectorAll('[data-an-example]')
        .forEach(button => {

            button.addEventListener('click', () => {

                loadExample(
                    button.dataset.anExample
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
