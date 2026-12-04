
'use strict';

// =========================================
// MTT V2 - Advanced Electrical Diagnostics
// =========================================

function electricalDiagnosticsHTML() {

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

    return `
        <div id="electricalDiagnostics">

            <div class="subpanel">
                <h3>Advanced Electrical Diagnostics</h3>
                <p class="footNote">
                    Analyze electrical measurements and
                    identify potential equipment faults.
                </p>
            </div>

            <div class="etSafety">
                <strong>ELECTRICAL SAFETY</strong>
                <p>
                    Follow applicable LOTO procedures.
                    Resistance measurements require isolated,
                    deenergized equipment. Energized testing
                    requires qualified personnel and approved
                    safe-work procedures.
                </p>
            </div>

            <details class="edCard" open>
                <summary>Three-Phase Motor Diagnostics</summary>

                <div class="edBody">

                    <h4>Motor Nameplate</h4>

                    <div class="edGrid">
                        ${field('edRatedV', 'Rated Voltage (V)', '480')}
                        ${field('edFLA', 'Full Load Amps (A)', '14')}
                    </div>

                    <h4>Phase-to-Phase Voltage</h4>

                    <div class="edGrid">
                        ${field('edV12', 'L1 - L2 (V)', '480')}
                        ${field('edV23', 'L2 - L3 (V)', '478')}
                        ${field('edV31', 'L3 - L1 (V)', '482')}
                    </div>

                    <h4>Running Current</h4>

                    <div class="edGrid">
                        ${field('edI1', 'L1 (A)', '12')}
                        ${field('edI2', 'L2 (A)', '12.2')}
                        ${field('edI3', 'L3 (A)', '11.8')}
                    </div>

                    <h4>Isolated Winding Resistance</h4>

                    <p class="footNote">
                        Optional. Enter individual isolated
                        winding measurements in ohms.
                        Do not measure energized windings.
                    </p>

                    <div class="edGrid">
                        ${field('edR1', 'Winding 1 (Ω)', '2.4')}
                        ${field('edR2', 'Winding 2 (Ω)', '2.4')}
                        ${field('edR3', 'Winding 3 (Ω)', '2.4')}
                    </div>

                    <div class="edButtons">
                        <button type="button" id="edAnalyze">
                            Analyze Motor
                        </button>

                        <button type="button" id="edReset">
                            Reset
                        </button>
                    </div>

                    <div id="edResults" aria-live="polite"></div>

                </div>
            </details>
           
         ${edControlCircuitHTML()}
         ${edStarterHTML()}
         ${edHeaterHTML()}
         ${edSensorHTML()}
         ${edAnalogHTML()}

        </div>
    `;
}

// Calculate percentage imbalance

function edCalculateImbalance(values) {

    const average =
        values.reduce((sum, value) => sum + value, 0)
        / values.length;

    const deviation = Math.max(
        ...values.map(value => Math.abs(value - average))
    );

    return {
        average,
        imbalance: average > 0
            ? (deviation / average) * 100
            : null
    };
}

// Generate diagnostic messages

function edMessage(type, title, message) {

    return `
        <div class="edMessage ${type}">
            <strong>${title}</strong>
            <p>${message}</p>
        </div>
    `;
}

// Initialize diagnostics

function electricalDiagnosticsInit() {

    const root =
        document.getElementById('electricalDiagnostics');

    if (!root) return;

    edControlCircuitInit();
    edStarterInit();
    edHeaterInit();
    edSensorInit();
    edAnalogInit();
    

    const analyze = root.querySelector('#edAnalyze');
    const reset = root.querySelector('#edReset');
    const results = root.querySelector('#edResults');

    const read = id => {
        const input = root.querySelector('#' + id);

        if (!input || input.value.trim() === '') {
            return null;
        }

        const value = Number(input.value);

        return Number.isFinite(value) && value >= 0
            ? value
            : NaN;
    };

    analyze.addEventListener('click', () => {

        const ratedV = read('edRatedV');
        const fla = read('edFLA');

        const volts = [
            read('edV12'),
            read('edV23'),
            read('edV31')
        ];

        const amps = [
            read('edI1'),
            read('edI2'),
            read('edI3')
        ];

        const ohms = [
            read('edR1'),
            read('edR2'),
            read('edR3')
        ];

        const required = [
            ratedV,
            fla,
            ...volts,
            ...amps
        ];

        if (
            required.some(value =>
                value === null ||
                !Number.isFinite(value)
            ) ||
            ratedV <= 0 ||
            fla <= 0
        ) {
            results.innerHTML = edMessage(
                'warning',
                'Incomplete Measurements',
                'Enter valid nameplate, voltage and current readings.'
            );

            return;
        }

        const v = edCalculateImbalance(volts);
        const i = edCalculateImbalance(amps);

        const maxCurrent = Math.max(...amps);
        const maxLoad = (maxCurrent / fla) * 100;

        const voltageDeviation =
            ((v.average - ratedV) / ratedV) * 100;

        const formatPercent = value =>
            value === null
                ? 'N/A'
                : value.toFixed(2) + '%';

        let messages = '';

        // Supply voltage diagnostics

        if (volts.every(value => value === 0)) {

            messages += edMessage(
                'danger',
                'No Measured Supply Voltage',
                'Review the supply, disconnect, protection and switching circuit.'
            );

        } else if (volts.some(value => value === 0)) {

            messages += edMessage(
                'danger',
                'Abnormal Phase Voltage',
                'Possible supply interruption, phase loss or measurement error. Investigate before operation.'
            );

        } else if (v.imbalance > 1) {

            messages += edMessage(
                'warning',
                'Voltage Imbalance Detected',
                'Voltage imbalance exceeds the 1% screening threshold. Investigate supply conditions and connections.'
            );

        } else {

            messages += edMessage(
                'good',
                'Voltage Balance',
                'Measured phase voltages are within the 1% imbalance screening threshold.'
            );
        }

        if (Math.abs(voltageDeviation) > 10) {

            messages += edMessage(
                'warning',
                'Nameplate Voltage Deviation',
                'Average voltage differs from rated voltage by more than 10%. Verify motor-specific operating limits.'
            );
        }

        // Running current diagnostics

        if (amps.every(value => value === 0)) {

            messages += edMessage(
                'warning',
                'No Running Current',
                'The motor may be stopped, disconnected or missing a run command.'
            );

        } else if (amps.some(value => value === 0)) {

            messages += edMessage(
                'danger',
                'Possible Open Phase',
                'One or more phases have no measured current. Investigate fuses, contactor poles, connections and motor circuits.'
            );

        } else {

            if (i.imbalance > 10) {

                messages += edMessage(
                    'warning',
                    'High Current Imbalance',
                    'Investigate supply imbalance, high-resistance connections and motor winding condition.'
                );

            } else {

                messages += edMessage(
                    'good',
                    'Current Balance Screening',
                    'Current imbalance does not exceed the selected 10% screening threshold.'
                );
            }

            if (maxCurrent > fla) {

                messages += edMessage(
                    'warning',
                    'Current Above Nameplate FLA',
                    'Investigate mechanical loading, supply conditions, duty cycle and motor ratings.'
                );

            } else {

                messages += edMessage(
                    'good',
                    'Current Versus FLA',
                    'No measured phase current exceeds the entered nameplate FLA.'
                );
            }
        }

        // Optional winding diagnostics

        let resistanceResult = 'Not tested';

        if (ohms.some(value => value !== null)) {

            if (
                ohms.some(value =>
                    value === null ||
                    !Number.isFinite(value) ||
                    value <= 0
                )
            ) {

                resistanceResult = 'Incomplete';

                messages += edMessage(
                    'warning',
                    'Incomplete Resistance Test',
                    'Enter three valid positive winding resistance readings. An OL reading requires separate investigation.'
                );

            } else {

                const r = edCalculateImbalance(ohms);

                resistanceResult =
                    formatPercent(r.imbalance);

                if (r.imbalance > 5) {

                    messages += edMessage(
                        'warning',
                        'Winding Resistance Variation',
                        'Compare isolated winding readings with manufacturer specifications. Check meter resolution, lead resistance and connections.'
                    );

                } else {

                    messages += edMessage(
                        'good',
                        'Winding Resistance Comparison',
                        'Readings are within the selected comparison threshold. This does not establish insulation integrity.'
                    );
                }
            }
        }

        results.innerHTML = `

            <h3>Diagnostic Results</h3>

            <div class="edMetrics">

                <div>
                    <span>Average Voltage</span>
                    <strong>${v.average.toFixed(2)} V</strong>
                </div>

                <div>
                    <span>Voltage Imbalance</span>
                    <strong>
                        ${formatPercent(v.imbalance)}
                    </strong>
                </div>

                <div>
                    <span>Average Current</span>
                    <strong>${i.average.toFixed(2)} A</strong>
                </div>

                <div>
                    <span>Current Imbalance</span>
                    <strong>
                        ${formatPercent(i.imbalance)}
                    </strong>
                </div>

                <div>
                    <span>Highest Phase / FLA</span>
                    <strong>${maxLoad.toFixed(1)}%</strong>
                </div>

                <div>
                    <span>Resistance Imbalance</span>
                    <strong>${resistanceResult}</strong>
                </div>

            </div>

            <h3>Diagnostic Findings</h3>

            ${messages}

            <p class="footNote">
                Screening results are not proof of motor
                health or authorization to operate.
                Verify manufacturer specifications.
                Intended for conventional three-phase
                AC motor measurements, not PWM VFD
                output measurements.
            </p>
        `;
    });

    reset.addEventListener('click', () => {

        root.querySelectorAll('input').forEach(input => {
            input.value = '';
        });

        results.innerHTML = '';
    });
}

 
// =========================================
// MTT V2 - 24 VDC Control Circuit Analyzer
// =========================================

function edControlCircuitHTML() {

    return `
        <details class="edCard">
            <summary>24 VDC Control Circuit Analyzer</summary>

            <div class="edBody">

                <h4>Circuit Information</h4>

                <div class="edGrid">

                    <label class="edField">
                        <span>Field Device</span>
                        <select id="edDcDevice">
                            <option>Relay</option>
                            <option>Contactor</option>
                            <option>Solenoid Valve</option>
                            <option>Other DC Load</option>
                        </select>
                    </label>

                    <label class="edField">
                        <span>PLC Output Command</span>
                        <select id="edDcCommand">
                            <option value="on">ON</option>
                            <option value="off">OFF</option>
                        </select>
                    </label>

                    <label class="edField">
                        <span>Device Energized</span>
                        <select id="edDcDeviceState">
                            <option value="no">No</option>
                            <option value="yes">Yes</option>
                        </select>
                    </label>

                </div>

                <h4>Voltage Measurements</h4>

                <div class="edGrid">

                    <label class="edField">
                        <span>Power Supply Output (VDC)</span>
                        <input id="edDcSupply"
                            type="number"
                            min="0"
                            step="any"
                            placeholder="24">
                    </label>

                    <label class="edField">
                        <span>Voltage Across Device (VDC)</span>
                        <input id="edDcLoadVoltage"
                            type="number"
                            min="0"
                            step="any"
                            placeholder="24">
                    </label>

                    <label class="edField">
                        <span>PLC Output to DC Common (VDC)</span>
                        <input id="edDcOutput"
                            type="number"
                            min="0"
                            step="any"
                            placeholder="24">
                    </label>

                </div>

                <p class="footNote">
                    Intended for conventional 24 VDC
                    sourcing (PNP) output circuits.
                    Take voltage readings under the
                    same commanded operating condition.
                </p>

                <h4>Optional Power Supply Measurements</h4>

                <div class="edGrid">

                    <label class="edField">
                        <span>Supply Rated Current (A)</span>
                        <input id="edDcRatedCurrent"
                            type="number"
                            min="0"
                            step="any"
                            placeholder="5">
                    </label>

                    <label class="edField">
                        <span>Measured Supply Current (A)</span>
                        <input id="edDcMeasuredCurrent"
                            type="number"
                            min="0"
                            step="any"
                            placeholder="3.2">
                    </label>

                </div>

                <h4>Optional Isolated Coil Test</h4>

                <div class="edGrid">

                    <label class="edField">
                        <span>Resistance Test Result</span>
                        <select id="edDcResistanceState">
                            <option value="none">Not Tested</option>
                            <option value="measured">Measured Resistance</option>
                            <option value="open">OL / Open Circuit</option>
                        </select>
                    </label>

                    <label class="edField">
                        <span>Measured Resistance (Ω)</span>
                        <input id="edDcResistance"
                            type="number"
                            min="0"
                            step="any"
                            placeholder="240">
                    </label>

                    <label class="edField">
                        <span>Expected Resistance (Ω)</span>
                        <input id="edDcExpectedResistance"
                            type="number"
                            min="0"
                            step="any"
                            placeholder="Manufacturer value">
                    </label>

                </div>

                <p class="footNote">
                    Apply LOTO and verify absence of
                    voltage before resistance testing.
                    Isolate the coil from the circuit.
                    Suppression diodes and electronic
                    coils may affect resistance readings.
                </p>

                <div class="edButtons">

                    <button type="button" id="edDcAnalyze">
                        Analyze Control Circuit
                    </button>

                    <button type="button" id="edDcReset">
                        Reset
                    </button>

                </div>

                <div id="edDcResults"
                    aria-live="polite">
                </div>

            </div>

        </details>
    `;
}

// =========================================
// 24 VDC Analyzer Initialization
// =========================================

function edControlCircuitInit() {

    const analyze = document.getElementById('edDcAnalyze');
    const reset = document.getElementById('edDcReset');
    const results = document.getElementById('edDcResults');

    if (!analyze || !reset || !results) return;

    const root = analyze.closest('.edCard');

    if (!root || root.dataset.dcInitialized === '1') return;

    root.dataset.dcInitialized = '1';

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

    analyze.addEventListener('click', () => {

        const device = get('edDcDevice').value;
        const command = get('edDcCommand').value;
        const deviceState = get('edDcDeviceState').value;

        const supply = read('edDcSupply');
        const loadVoltage = read('edDcLoadVoltage');
        const outputVoltage = read('edDcOutput');

        const ratedCurrent = read('edDcRatedCurrent');
        const measuredCurrent = read('edDcMeasuredCurrent');

        const resistanceState =
            get('edDcResistanceState').value;

        const resistance = read('edDcResistance');
        const expectedResistance =
            read('edDcExpectedResistance');

        const required = [
            supply,
            loadVoltage,
            outputVoltage
        ];

        if (required.some(value =>
            value === null ||
            !Number.isFinite(value)
        )) {

            results.innerHTML = edMessage(
                'warning',
                'Incomplete Measurements',
                'Enter all three valid voltage readings.'
            );

            return;
        }

        let messages = '';

        // Power supply screening

        if (supply < 1) {

            messages += edMessage(
                'danger',
                'Missing 24 VDC Control Power',
                'Investigate upstream protection, supply input power, power supply condition and possible downstream faults.'
            );

        } else if (supply < 21.6) {

            messages += edMessage(
                'warning',
                'Low Control Voltage',
                'Supply voltage is below the selected 21.6 V screening limit. Investigate loading and supply condition.'
            );

        } else if (supply > 26.4) {

            messages += edMessage(
                'warning',
                'High Control Voltage',
                'Supply voltage exceeds the selected 26.4 V screening limit. Verify equipment voltage ratings.'
            );

        } else {

            messages += edMessage(
                'good',
                'Control Supply Voltage',
                'Supply voltage is within the selected 24 VDC screening range.'
            );
        }

        // Compare command and output

        if (command === 'on' && supply >= 21.6) {

            if (outputVoltage < 2) {

                messages += edMessage(
                    'danger',
                    'Command Present - Output Voltage Missing',
                    'Verify output module field power, output protection, module status, terminal identification and possible output failure.'
                );

            } else if (supply - outputVoltage > 2) {

                messages += edMessage(
                    'warning',
                    'Low PLC Output Voltage',
                    'Investigate output loading, supply connections and output module condition.'
                );

            } else {

                messages += edMessage(
                    'good',
                    'PLC Output Voltage Present',
                    'Measured output voltage is consistent with the ON command and supply voltage.'
                );
            }
        }

        // Field circuit diagnostics

        if (command === 'on') {

            if (
                outputVoltage >= 21.6 &&
                loadVoltage < 2
            ) {

                messages += edMessage(
                    'danger',
                    'Output Present - Field Voltage Missing',
                    'Possible open field conductor, open series contact, missing DC return or incorrect wiring. Trace the circuit using its schematic.'
                );

            } else if (
                outputVoltage >= 21.6 &&
                outputVoltage - loadVoltage > 2
            ) {

                messages += edMessage(
                    'warning',
                    'Voltage Lost in Field Circuit',
                    'Investigate high-resistance connections, series contacts, terminal blocks and DC return wiring.'
                );
            }

            if (
                loadVoltage >= 21.6 &&
                loadVoltage <= 26.4 &&
                deviceState === 'no'
            ) {

                messages += edMessage(
                    'danger',
                    device + ' Not Operating',
                    'Voltage is present across the device but it is not operating. Investigate coil condition, device ratings and mechanical binding.'
                );
            }

            if (deviceState === 'yes') {

                messages += edMessage(
                    'good',
                    'Device Reported Energized',
                    'The entered device state agrees with the ON command. Review any other diagnostic warnings before drawing a conclusion.'
                );
            }

        } else {

            if (outputVoltage > 2 || loadVoltage > 2) {

                messages += edMessage(
                    'warning',
                    'Unexpected Voltage With Command OFF',
                    'Investigate leakage current, backfeed, forced outputs, incorrect wiring or a failed switching device. Verify the reading using an approved method.'
                );

            } else {

                messages += edMessage(
                    'good',
                    'Output OFF Voltage',
                    'Measured output and device voltages are low with the command OFF.'
                );
            }

            if (deviceState === 'yes') {

                messages += edMessage(
                    'danger',
                    'Unexpected Device Operation',
                    'Device remains energized or actuated with the command OFF. Establish a safe condition and investigate before restarting.'
                );
            }
        }

        // Check inconsistent measurements

        if (
            outputVoltage > supply + 2 ||
            loadVoltage > supply + 2
        ) {

            messages += edMessage(
                'warning',
                'Unexpected Voltage Relationship',
                'A measured voltage exceeds the entered supply voltage. Verify reference points, additional supplies and measurement accuracy.'
            );
        }

        // Power supply loading

        let loading = 'Not tested';

        if (
            ratedCurrent !== null ||
            measuredCurrent !== null
        ) {

            if (
                ratedCurrent === null ||
                measuredCurrent === null ||
                !Number.isFinite(ratedCurrent) ||
                !Number.isFinite(measuredCurrent) ||
                ratedCurrent <= 0
            ) {

                messages += edMessage(
                    'warning',
                    'Incomplete Current Measurements',
                    'Enter both valid rated and measured supply current values.'
                );

            } else {

                const percent =
                    measuredCurrent / ratedCurrent * 100;

                loading = percent.toFixed(1) + '%';

                if (percent > 100) {

                    messages += edMessage(
                        'danger',
                        'Power Supply Overload',
                        'Measured current exceeds rated supply current. Investigate connected loads, inrush and possible shorted devices.'
                    );

                } else if (percent > 80) {

                    messages += edMessage(
                        'warning',
                        'Limited Power Supply Headroom',
                        'Supply loading exceeds the selected 80% advisory threshold. Review temperature derating and load requirements.'
                    );

                } else {

                    messages += edMessage(
                        'good',
                        'Power Supply Loading',
                        'Measured current is below the selected loading advisory threshold.'
                    );
                }
            }
        }

        // Isolated coil resistance

        let coilResult = 'Not tested';
        let estimatedCurrent = 'N/A';

        if (resistanceState === 'open') {

            coilResult = 'OL / Open';

            messages += edMessage(
                'warning',
                'Possible Open Coil',
                'Verify meter connections and manufacturer test instructions. An OL reading across an isolated conventional coil may indicate a broken winding.'
            );
        }

        if (resistanceState === 'measured') {

            if (
                resistance === null ||
                !Number.isFinite(resistance)
            ) {

                messages += edMessage(
                    'warning',
                    'Missing Resistance Measurement',
                    'Enter a valid isolated coil resistance.'
                );

            } else {

                coilResult =
                    resistance.toFixed(2) + ' Ω';

                if (resistance === 0) {

                    messages += edMessage(
                        'warning',
                        'Near-Zero Coil Resistance',
                        'Verify meter resolution, test lead resistance and manufacturer specifications. A shorted coil is possible but not confirmed.'
                    );

                } else {

                    estimatedCurrent =
                        (24 / resistance * 1000)
                        .toFixed(1) + ' mA';

                    if (
                        expectedResistance !== null &&
                        Number.isFinite(expectedResistance) &&
                        expectedResistance > 0
                    ) {

                        const variation =
                            (resistance - expectedResistance)
                            / expectedResistance * 100;

                        if (Math.abs(variation) > 20) {

                            messages += edMessage(
                                'warning',
                                'Coil Resistance Variation',
                                'Measured resistance differs from the entered reference by more than the selected 20% screening threshold. Verify temperature and manufacturer tolerances.'
                            );

                        } else {

                            messages += edMessage(
                                'good',
                                'Coil Resistance Comparison',
                                'Resistance is within the selected comparison threshold. This does not prove the coil is functional.'
                            );
                        }

                    } else {

                        messages += edMessage(
                            'warning',
                            'No Coil Reference Value',
                            'Resistance alone cannot establish coil condition. Compare with manufacturer data.'
                        );
                    }
                }
            }
        }

        const voltageDrop = command === 'on'
            ? (supply - loadVoltage).toFixed(2) + ' V'
            : 'N/A - OFF';

        results.innerHTML = `

            <h3>Diagnostic Results</h3>

            <div class="edMetrics">

                <div>
                    <span>Supply Voltage</span>
                    <strong>${supply.toFixed(2)} V</strong>
                </div>

                <div>
                    <span>Output Voltage</span>
                    <strong>${outputVoltage.toFixed(2)} V</strong>
                </div>

                <div>
                    <span>Device Voltage</span>
                    <strong>${loadVoltage.toFixed(2)} V</strong>
                </div>

                <div>
                    <span>Supply-to-Device Difference</span>
                    <strong>${voltageDrop}</strong>
                </div>

                <div>
                    <span>Supply Loading</span>
                    <strong>${loading}</strong>
                </div>

                <div>
                    <span>Coil Resistance</span>
                    <strong>${coilResult}</strong>
                </div>

                <div>
                    <span>Estimated Resistive Current at 24 V</span>
                    <strong>${estimatedCurrent}</strong>
                </div>

            </div>

            <h3>Diagnostic Findings</h3>

            ${messages}

            <p class="footNote">
                Diagnostic screening only. Voltage,
                resistance and loading thresholds
                are general advisory values.
                Verify manufacturer specifications.
                Estimated coil current assumes a
                conventional resistive DC winding.
                Never bypass safety circuits or
                protective devices.
            </p>
        `;
    });

    reset.addEventListener('click', () => {

        root.querySelectorAll('input').forEach(input => {
            input.value = '';
        });

        root.querySelectorAll('select').forEach(select => {
            select.selectedIndex = 0;
        });

        results.innerHTML = '';
    });
}

 
// =========================================
// MTT V2 - Contactor & Overload Analyzer
// =========================================

function edStarterHTML() {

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
            <summary>Contactor & Overload Analyzer</summary>

            <div class="edBody">

                <h4>Motor Starter Status</h4>

                <div class="edGrid">

                    ${select(
                        'edStCommand',
                        'Start Command',
                        [
                            ['on', 'ON'],
                            ['off', 'OFF']
                        ]
                    )}

                    ${select(
                        'edStPermissive',
                        'Control Permissives',
                        [
                            ['ready', 'Satisfied'],
                            ['open', 'Not Satisfied'],
                            ['unknown', 'Unknown']
                        ]
                    )}

                    ${select(
                        'edStOverload',
                        'Overload Status',
                        [
                            ['normal', 'Normal'],
                            ['tripped', 'Tripped'],
                            ['unknown', 'Unknown']
                        ]
                    )}

                    ${select(
                        'edStPosition',
                        'Contactor Position',
                        [
                            ['open', 'Open'],
                            ['closed', 'Closed'],
                            ['unknown', 'Unknown']
                        ]
                    )}

                    ${select(
                        'edStFeedback',
                        'Auxiliary Feedback',
                        [
                            ['off', 'OFF'],
                            ['on', 'ON'],
                            ['unknown', 'Not Available']
                        ]
                    )}

                    ${select(
                        'edStMotor',
                        'Motor Running',
                        [
                            ['no', 'No'],
                            ['yes', 'Yes'],
                            ['unknown', 'Unknown']
                        ]
                    )}

                </div>

                <h4>Contactor Coil Measurements</h4>

                <div class="edGrid">

                    ${field(
                        'edStRatedCoil',
                        'Rated Coil Voltage (V)',
                        '24'
                    )}

                    ${field(
                        'edStActualCoil',
                        'Voltage Across A1 - A2 (V)',
                        '24'
                    )}

                    ${select(
                        'edStCoilType',
                        'Coil Type',
                        [
                            ['dc', 'DC'],
                            ['ac', 'AC']
                        ]
                    )}

                </div>

                <p class="footNote">
                    Measure across A1 and A2 using the
                    appropriate AC or DC meter setting.
                    Enter readings taken during the same
                    commanded operating condition.
                </p>

                <h4>Incoming Line Voltage</h4>

                <div class="edGrid">

                    ${field(
                        'edStL12',
                        'L1 - L2 (V)',
                        '480'
                    )}

                    ${field(
                        'edStL23',
                        'L2 - L3 (V)',
                        '480'
                    )}

                    ${field(
                        'edStL31',
                        'L3 - L1 (V)',
                        '480'
                    )}

                </div>

                <h4>Outgoing Load Voltage</h4>

                <div class="edGrid">

                    ${field(
                        'edStT12',
                        'T1 - T2 (V)',
                        '480'
                    )}

                    ${field(
                        'edStT23',
                        'T2 - T3 (V)',
                        '480'
                    )}

                    ${field(
                        'edStT31',
                        'T3 - T1 (V)',
                        '480'
                    )}

                </div>

                <h4>Optional Contact Voltage Drop</h4>

                <div class="edGrid">

                    ${field(
                        'edStPole1',
                        'L1 - T1 (V)',
                        '0.1'
                    )}

                    ${field(
                        'edStPole2',
                        'L2 - T2 (V)',
                        '0.1'
                    )}

                    ${field(
                        'edStPole3',
                        'L3 - T3 (V)',
                        '0.1'
                    )}

                </div>

                <p class="footNote">
                    Contact voltage-drop comparisons apply
                    only when the contactor is closed and
                    carrying a stable load. Energized testing
                    requires qualified personnel and approved
                    electrical safe-work procedures.
                </p>

                <div class="edButtons">

                    <button
                        type="button"
                        id="edStAnalyze">
                        Analyze Motor Starter
                    </button>

                    <button
                        type="button"
                        id="edStReset">
                        Reset
                    </button>

                </div>

                <div
                    id="edStResults"
                    aria-live="polite">
                </div>

            </div>

        </details>
    `;
}


// =========================================
// Contactor & Overload Initialization
// =========================================

function edStarterInit() {

    const analyze =
        document.getElementById('edStAnalyze');

    const reset =
        document.getElementById('edStReset');

    const results =
        document.getElementById('edStResults');

    if (!analyze || !reset || !results) return;

    const root = analyze.closest('.edCard');

    if (!root || root.dataset.stInitialized === '1') {
        return;
    }

    root.dataset.stInitialized = '1';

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

    analyze.addEventListener('click', () => {

        const command =
            get('edStCommand').value;

        const permissive =
            get('edStPermissive').value;

        const overload =
            get('edStOverload').value;

        const position =
            get('edStPosition').value;

        const feedback =
            get('edStFeedback').value;

        const motor =
            get('edStMotor').value;

        const coilType =
            get('edStCoilType').value;

        const ratedCoil =
            read('edStRatedCoil');

        const actualCoil =
            read('edStActualCoil');

        const line = [
            read('edStL12'),
            read('edStL23'),
            read('edStL31')
        ];

        const load = [
            read('edStT12'),
            read('edStT23'),
            read('edStT31')
        ];

        const poles = [
            read('edStPole1'),
            read('edStPole2'),
            read('edStPole3')
        ];

        const required = [
            ratedCoil,
            actualCoil,
            ...line,
            ...load
        ];

        if (
            required.some(value =>
                value === null ||
                !Number.isFinite(value)
            ) ||
            ratedCoil <= 0
        ) {

            results.innerHTML = edMessage(
                'warning',
                'Incomplete Measurements',
                'Enter valid coil, incoming line and outgoing load voltage readings.'
            );

            return;
        }

        let messages = '';

        const coilPercent =
            actualCoil / ratedCoil * 100;

        const lineData =
            edCalculateImbalance(line);

        const loadData =
            edCalculateImbalance(load);

        const coilUnit =
            coilType === 'dc' ? 'VDC' : 'VAC';

        const expectedOn =
            command === 'on' &&
            permissive === 'ready' &&
            overload === 'normal';

        const expectedOff =
            command === 'off' ||
            permissive === 'open' ||
            overload === 'tripped';


        // Overload diagnostics

        if (overload === 'tripped') {

            messages += edMessage(
                'danger',
                'Motor Overload Tripped',
                'Investigate excessive current, mechanical loading, phase loss, cooling and overload settings before resetting. Do not repeatedly reset a tripped overload.'
            );

        } else if (overload === 'normal') {

            messages += edMessage(
                'good',
                'Overload Status Normal',
                'The entered overload status indicates no active trip. This does not verify overload protection functionality.'
            );

        } else {

            messages += edMessage(
                'warning',
                'Overload Status Unknown',
                'Verify overload indication and auxiliary contact status using the starter schematic.'
            );
        }


        // Control permissives

        if (
            command === 'on' &&
            permissive === 'open'
        ) {

            messages += edMessage(
                'warning',
                'Start Permissive Missing',
                'Trace the control circuit, stop circuit, overload auxiliary contacts and required machine interlocks. Never bypass protective circuits.'
            );

        } else if (
            command === 'on' &&
            permissive === 'unknown'
        ) {

            messages += edMessage(
                'warning',
                'Permissive Status Unknown',
                'Confirm that the required start conditions are satisfied.'
            );
        }


        // Coil diagnostics

        if (expectedOn) {

            if (coilPercent < 10) {

                messages += edMessage(
                    'danger',
                    'Coil Voltage Missing',
                    'A start command is present but little or no voltage reaches A1 and A2. Investigate the control supply, output device, series contacts and wiring.'
                );

            } else if (coilPercent < 85) {

                messages += edMessage(
                    'warning',
                    'Low Contactor Coil Voltage',
                    'Measured coil voltage is below the selected 85% screening threshold. Investigate control voltage loss and verify the manufacturer pickup voltage.'
                );

            } else if (coilPercent > 110) {

                messages += edMessage(
                    'warning',
                    'Excessive Coil Voltage',
                    'Measured voltage exceeds the selected 110% screening threshold. Verify the coil rating and control supply.'
                );

            } else {

                messages += edMessage(
                    'good',
                    'Coil Voltage Present',
                    'Measured coil voltage is within the selected screening range. Confirm manufacturer-specific pickup and holding limits.'
                );
            }

            if (
                coilPercent >= 85 &&
                coilPercent <= 110 &&
                position === 'open'
            ) {

                messages += edMessage(
                    'danger',
                    'Coil Voltage Present - Contactor Open',
                    'Possible open coil, damaged magnetic assembly, mechanical obstruction or incorrect coil type. Inspect and test the isolated contactor under LOTO.'
                );
            }

            if (
                coilPercent < 10 &&
                position === 'closed'
            ) {

                messages += edMessage(
                    'danger',
                    'Contactor Closed Without Expected Coil Voltage',
                    'Investigate mechanical sticking, welded contacts, a latched contactor design or inconsistent measurements. Establish a safe condition before inspection.'
                );
            }
        }


        // Unexpected contactor operation

        if (expectedOff) {

            if (coilPercent >= 10) {

                messages += edMessage(
                    'warning',
                    'Unexpected Coil Voltage',
                    'Voltage is present despite an expected OFF condition. Investigate backfeed, leakage, control logic and switching device operation.'
                );
            }

            if (position === 'closed') {

                messages += edMessage(
                    'danger',
                    'Contactor Not Releasing',
                    'The contactor is reported closed despite an expected OFF condition. Possible welded contacts, mechanical sticking or unintended coil energization.'
                );
            }

            if (motor === 'yes') {

                messages += edMessage(
                    'danger',
                    'Unexpected Motor Operation',
                    'The motor is reported running during an expected OFF condition. Establish a safe condition and investigate unintended power or mechanical rotation.'
                );
            }
        }


        // Incoming three-phase voltage

        if (line.every(value => value < 1)) {

            messages += edMessage(
                'danger',
                'Incoming Line Voltage Missing',
                'Investigate upstream power, disconnects and protective devices.'
            );

        } else if (
            line.some(value => value < 1) ||
            lineData.imbalance > 1
        ) {

            messages += edMessage(
                'warning',
                'Abnormal Incoming Voltage',
                'Possible supply imbalance, phase interruption or measurement issue. Investigate the incoming supply before attributing the problem to the contactor.'
            );

        } else {

            messages += edMessage(
                'good',
                'Incoming Voltage Balance',
                'Incoming phase-to-phase voltages are within the selected 1% imbalance screening threshold.'
            );
        }


        // Outgoing three-phase voltage

        if (position === 'closed') {

            if (load.every(value => value < 1)) {

                messages += edMessage(
                    'danger',
                    'Contactor Closed - No Load Voltage',
                    'Verify incoming power, contactor operation, terminal identification and the condition of the power contacts.'
                );

            } else if (
                load.some(value => value < 1) ||
                loadData.imbalance > 1
            ) {

                messages += edMessage(
                    'warning',
                    'Abnormal Outgoing Voltage',
                    'Investigate contactor poles, incoming voltage, terminal connections and downstream circuit conditions.'
                );
            }

            line.forEach((value, index) => {

                if (
                    value > 0 &&
                    Math.abs(value - load[index])
                        / value * 100 > 5
                ) {

                    const pair = [
                        'Phase 1-2',
                        'Phase 2-3',
                        'Phase 3-1'
                    ][index];

                    messages += edMessage(
                        'warning',
                        pair + ' Voltage Difference',
                        'Incoming and outgoing phase-to-phase readings differ by more than the selected 5% screening threshold. Investigate the power circuit; this does not identify a specific failed pole.'
                    );
                }
            });

            if (
                motor === 'no' &&
                load.every(value => value > 1)
            ) {

                messages += edMessage(
                    'warning',
                    'Load Voltage Present - Motor Stopped',
                    'Verify motor terminal voltage, downstream overload connections, cable continuity and mechanical condition. Use the motor analyzer for current and winding comparisons.'
                );
            }
        }

        if (
            position === 'open' &&
            load.some(value => value > 2)
        ) {

            messages += edMessage(
                'warning',
                'Voltage Present With Contactor Open',
                'Possible backfeed, induced voltage or welded power contacts. Voltage readings alone cannot establish contact isolation or absence of hazardous energy.'
            );
        }


        // Auxiliary contact feedback

        if (
            position !== 'unknown' &&
            feedback !== 'unknown'
        ) {

            const expectedFeedback =
                position === 'closed'
                    ? 'on'
                    : 'off';

            if (feedback !== expectedFeedback) {

                messages += edMessage(
                    'warning',
                    'Auxiliary Feedback Mismatch',
                    'Reported auxiliary feedback does not agree with contactor position. Verify the auxiliary contact type, wiring, PLC input and mechanical operation.'
                );

            } else {

                messages += edMessage(
                    'good',
                    'Auxiliary Feedback Agreement',
                    'Entered auxiliary feedback agrees with the reported contactor position.'
                );
            }
        }


        // Individual contactor pole measurements

        let highestDrop = 'Not tested';

        if (poles.some(value => value !== null)) {

            if (
                poles.some(value =>
                    value === null ||
                    !Number.isFinite(value)
                )
            ) {

                messages += edMessage(
                    'warning',
                    'Incomplete Pole Measurements',
                    'Enter all three contact voltage-drop readings or leave all three blank.'
                );

            } else if (
                position !== 'closed' ||
                motor !== 'yes'
            ) {

                messages += edMessage(
                    'warning',
                    'Contact Drop Comparison Not Validated',
                    'Compare closed-contact voltage drop only under confirmed stable current and appropriate manufacturer test conditions.'
                );

            } else {

                highestDrop =
                    Math.max(...poles).toFixed(3) + ' V';

                poles.forEach((value, index) => {

                    if (value > 1) {

                        messages += edMessage(
                            'warning',
                            'Elevated Pole ' +
                                (index + 1) +
                                ' Voltage Drop',
                            'Measured voltage drop exceeds the selected 1 V advisory threshold. Investigate contact wear, damaged terminals and high-resistance connections.'
                        );
                    }
                });

                if (poles.every(value => value <= 1)) {

                    messages += edMessage(
                        'good',
                        'Contact Voltage Drop Screening',
                        'No entered pole exceeds the selected advisory threshold. Compare readings with actual current and manufacturer limits.'
                    );
                }
            }
        }


        // Display diagnostic results

        const percent = value =>
            value === null
                ? 'N/A'
                : value.toFixed(2) + '%';

        results.innerHTML = `

            <h3>Diagnostic Results</h3>

            <div class="edMetrics">

                <div>
                    <span>Measured Coil Voltage</span>
                    <strong>
                        ${actualCoil.toFixed(2)}
                        ${coilUnit}
                    </strong>
                </div>

                <div>
                    <span>Coil Voltage / Rating</span>
                    <strong>
                        ${coilPercent.toFixed(1)}%
                    </strong>
                </div>

                <div>
                    <span>Average Line Voltage</span>
                    <strong>
                        ${lineData.average.toFixed(2)} V
                    </strong>
                </div>

                <div>
                    <span>Average Load Voltage</span>
                    <strong>
                        ${loadData.average.toFixed(2)} V
                    </strong>
                </div>

                <div>
                    <span>Line Voltage Imbalance</span>
                    <strong>
                        ${percent(lineData.imbalance)}
                    </strong>
                </div>

                <div>
                    <span>Load Voltage Imbalance</span>
                    <strong>
                        ${percent(loadData.imbalance)}
                    </strong>
                </div>

                <div>
                    <span>Highest Contact Drop</span>
                    <strong>${highestDrop}</strong>
                </div>

                <div>
                    <span>Contactor Position</span>
                    <strong>
                        ${position.toUpperCase()}
                    </strong>
                </div>

                <div>
                    <span>Overload Status</span>
                    <strong>
                        ${overload.toUpperCase()}
                    </strong>
                </div>

            </div>

            <h3>Diagnostic Findings</h3>

            ${messages}

            <p class="footNote">
                Intended for conventional non-latching
                three-phase motor starters with normally
                open auxiliary feedback. Screening
                thresholds are advisory, not universal
                manufacturer limits. Measurements do not
                prove electrical isolation or establish
                that equipment is safe to operate.
                Follow LOTO and approved electrical
                safe-work procedures.
            </p>
        `;
    });


    // Reset analyzer

    reset.addEventListener('click', () => {

        root.querySelectorAll('input').forEach(input => {
            input.value = '';
        });

        root.querySelectorAll('select').forEach(select => {
            select.selectedIndex = 0;
        });

        results.innerHTML = '';
    });
}
