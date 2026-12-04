
'use strict';

// =========================================
// MTT V2 - Heating Element Analyzer
// =========================================

function edHeaterHTML() {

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

    const resistanceState = id => select(
        id,
        'Resistance Test Status',
        [
            ['none', 'Not Tested'],
            ['measured', 'Measured'],
            ['open', 'OL / Open Circuit']
        ]
    );

    return `
        <details class="edCard">

            <summary>Heating Element Analyzer</summary>

            <div class="edBody">

                <h4>Heating System Information</h4>

                <div class="edGrid">

                    ${select(
                        'edHtConfig',
                        'Heater Configuration',
                        [
                            ['single', 'Single Phase'],
                            ['delta', 'Three-Phase Delta'],
                            ['wye', 'Three-Phase Wye']
                        ]
                    )}

                    ${field(
                        'edHtRatedV',
                        'Rated Line Voltage (V)',
                        '480'
                    )}

                    ${field(
                        'edHtRatedKW',
                        'Total Rated Power (kW)',
                        '9'
                    )}

                    ${field(
                        'edHtActualV',
                        'Measured Supply Voltage (V)',
                        '480'
                    )}

                </div>

                <p class="footNote">
                    Assumes one resistive element per branch,
                    equal rated branch resistance and a
                    balanced supply for three-phase systems.
                </p>

                <h4>Temperature Control Status</h4>

                <div class="edGrid">

                    ${select(
                        'edHtDemand',
                        'Controller Heat Demand',
                        [
                            ['on', 'ON'],
                            ['off', 'OFF']
                        ]
                    )}

                    ${select(
                        'edHtOutput',
                        'Controller Output Signal',
                        [
                            ['on', 'ON'],
                            ['off', 'OFF'],
                            ['unknown', 'Unknown']
                        ]
                    )}

                    ${select(
                        'edHtLimit',
                        'High Temperature Limit',
                        [
                            ['normal', 'Normal'],
                            ['tripped', 'Tripped'],
                            ['unknown', 'Unknown']
                        ]
                    )}

                    ${select(
                        'edHtSwitch',
                        'Heater Switching Device',
                        [
                            ['ssr', 'Solid-State Relay'],
                            ['contactor', 'Contactor'],
                            ['other', 'Other']
                        ]
                    )}

                    ${select(
                        'edHtHeating',
                        'Heater Producing Heat',
                        [
                            ['no', 'No'],
                            ['yes', 'Yes'],
                            ['unknown', 'Unknown']
                        ]
                    )}

                    ${select(
                        'edHtFullOutput',
                        'Full Output Confirmed',
                        [
                            ['unknown', 'Not Confirmed'],
                            ['yes', 'Yes']
                        ]
                    )}

                </div>

                <h4>Measured Line Current</h4>

                <div class="edGrid">

                    ${field('edHtI1', 'L1 Current (A)', '10.8')}

                    <div class="edHtThreePhase">
                        ${field('edHtI2', 'L2 Current (A)', '10.8')}
                    </div>

                    <div class="edHtThreePhase">
                        ${field('edHtI3', 'L3 Current (A)', '10.8')}
                    </div>

                </div>

                <h4>Isolated Element Resistance</h4>

                <p class="footNote">
                    Apply LOTO and verify absence of voltage.
                    Isolate each element from other branches
                    and switching devices before measuring.
                    Cold resistance may differ from operating
                    resistance.
                </p>

                <div class="edGrid">

                    <div class="edHtElement">

                        ${resistanceState('edHtRState1')}

                        ${field(
                            'edHtR1',
                            'Element 1 Resistance (Ω)',
                            '76.8'
                        )}

                    </div>

                    <div class="edHtElement edHtThreePhase">

                        ${resistanceState('edHtRState2')}

                        ${field(
                            'edHtR2',
                            'Element 2 Resistance (Ω)',
                            '76.8'
                        )}

                    </div>

                    <div class="edHtElement edHtThreePhase">

                        ${resistanceState('edHtRState3')}

                        ${field(
                            'edHtR3',
                            'Element 3 Resistance (Ω)',
                            '76.8'
                        )}

                    </div>

                </div>

                <h4>Insulation Test Observation</h4>

                <div class="edGrid">

                    ${select(
                        'edHtInsulation',
                        'Element-to-Ground Test',
                        [
                            ['none', 'Not Tested'],
                            ['pass', 'Meets Manufacturer Limit'],
                            ['fail', 'Below Manufacturer Limit'],
                            ['continuity', 'Unexpected Continuity']
                        ]
                    )}

                </div>

                <p class="footNote">
                    Disconnect sensitive electronics before
                    manufacturer-approved insulation testing.
                    A normal resistance reading across an
                    element does not establish insulation
                    integrity.
                </p>

                <div class="edButtons">

                    <button type="button" id="edHtAnalyze">
                        Analyze Heating System
                    </button>

                    <button type="button" id="edHtReset">
                        Reset
                    </button>

                </div>

                <div class="edButtons">

                    <button type="button" id="edHtExample">
                        Load Normal Example
                    </button>

                    <button type="button" id="edHtFault">
                        Load Fault Example
                    </button>

                </div>

                <div
                    id="edHtResults"
                    aria-live="polite">
                </div>

            </div>

        </details>
    `;
}


// =========================================
// Heating Element Analyzer Initialization
// =========================================

function edHeaterInit() {

    const analyze =
        document.getElementById('edHtAnalyze');

    const reset =
        document.getElementById('edHtReset');

    const results =
        document.getElementById('edHtResults');

    if (!analyze || !reset || !results) return;

    const root = analyze.closest('.edCard');

    if (!root || root.dataset.htInitialized === '1') {
        return;
    }

    root.dataset.htInitialized = '1';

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

    const valid = value =>
        value !== null && Number.isFinite(value);

    const config = get('edHtConfig');

    function updateConfiguration() {

        const single = config.value === 'single';

        root.querySelectorAll('.edHtThreePhase')
            .forEach(element => {
                element.hidden = single;
            });

        results.innerHTML = '';
    }

    config.addEventListener(
        'change',
        updateConfiguration
    );

    updateConfiguration();


    // =========================================
    // Analyze heating system
    // =========================================

    analyze.addEventListener('click', () => {

        const configuration = config.value;

        const single = configuration === 'single';
        const delta = configuration === 'delta';
        const wye = configuration === 'wye';

        const branchCount = single ? 1 : 3;

        const ratedV = read('edHtRatedV');
        const ratedKW = read('edHtRatedKW');
        const actualV = read('edHtActualV');

        const demand = get('edHtDemand').value;
        const output = get('edHtOutput').value;
        const limit = get('edHtLimit').value;
        const switching = get('edHtSwitch').value;
        const heating = get('edHtHeating').value;

        const fullOutput =
            get('edHtFullOutput').value === 'yes';

        const insulation =
            get('edHtInsulation').value;

        const currents = [
            read('edHtI1'),
            read('edHtI2'),
            read('edHtI3')
        ].slice(0, branchCount);

        const resistances = [
            read('edHtR1'),
            read('edHtR2'),
            read('edHtR3')
        ].slice(0, branchCount);

        const resistanceStates = [
            get('edHtRState1').value,
            get('edHtRState2').value,
            get('edHtRState3').value
        ].slice(0, branchCount);

        if (
            !valid(ratedV) ||
            !valid(ratedKW) ||
            !valid(actualV) ||
            ratedV <= 0 ||
            ratedKW <= 0 ||
            currents.some(value => !valid(value))
        ) {

            results.innerHTML = edMessage(
                'warning',
                'Incomplete Measurements',
                'Enter valid heater nameplate, supply voltage and required line current readings.'
            );

            return;
        }

        let messages = '';


        // =========================================
        // Expected electrical values
        // =========================================

        const ratedPower = ratedKW * 1000;

        const ratedBranchV = wye
            ? ratedV / Math.sqrt(3)
            : ratedV;

        const actualBranchV = wye
            ? actualV / Math.sqrt(3)
            : actualV;

        const branchPower =
            ratedPower / branchCount;

        const expectedResistance =
            ratedBranchV ** 2 / branchPower;

        const expectedBranchCurrent =
            actualBranchV / expectedResistance;

        const expectedLineCurrent = delta
            ? expectedBranchCurrent * Math.sqrt(3)
            : expectedBranchCurrent;

        const expectedKW =
            branchCount *
            actualBranchV ** 2 /
            expectedResistance / 1000;

        const averageCurrent =
            currents.reduce(
                (sum, value) => sum + value, 0
            ) / branchCount;

        const maximumCurrent =
            Math.max(...currents);

        const currentData = single
            ? null
            : edCalculateImbalance(currents);

        const expectedOn =
            demand === 'on' &&
            output === 'on' &&
            limit === 'normal';

        const expectedOff =
            demand === 'off' ||
            output === 'off' ||
            limit === 'tripped';


        // =========================================
        // Supply voltage diagnostics
        // =========================================

        const voltagePercent =
            actualV / ratedV * 100;

        if (actualV < 1) {

            messages += edMessage(
                'danger',
                'Heater Supply Voltage Missing',
                'Investigate upstream protection, disconnects, supply wiring and switching devices.'
            );

        } else if (
            voltagePercent < 90 ||
            voltagePercent > 110
        ) {

            messages += edMessage(
                'warning',
                'Abnormal Heater Supply Voltage',
                'Measured supply voltage differs from rated voltage by more than the selected 10% screening limit.'
            );

        } else {

            messages += edMessage(
                'good',
                'Supply Voltage Screening',
                'Entered supply voltage is within the selected screening range.'
            );
        }


        // =========================================
        // Temperature controller diagnostics
        // =========================================

        if (limit === 'tripped') {

            messages += edMessage(
                'danger',
                'High Temperature Limit Tripped',
                'Investigate overheating, temperature sensor condition, cooling, controller operation and possible failed switching devices. Never bypass the high limit.'
            );
        }

        if (limit === 'unknown') {

            messages += edMessage(
                'warning',
                'High Limit Status Unknown',
                'Verify the temperature safety circuit before drawing conclusions.'
            );
        }

        if (
            demand === 'on' &&
            output === 'off'
        ) {

            messages += edMessage(
                'warning',
                'Heat Demand Without Output',
                'Investigate controller alarms, output configuration, permissives and control mode. Time-proportioned outputs may cycle normally.'
            );
        }

        if (
            demand === 'off' &&
            output === 'on'
        ) {

            messages += edMessage(
                'warning',
                'Unexpected Controller Output',
                'Review controller configuration, output behavior and temperature feedback.'
            );
        }


        // =========================================
        // Switching device diagnostics
        // =========================================

        const switchName =
            switching === 'ssr'
                ? 'Solid-State Relay'
                : switching === 'contactor'
                    ? 'Contactor'
                    : 'Switching Device';

        if (
            expectedOn &&
            fullOutput &&
            actualV > 1 &&
            currents.every(value => value === 0)
        ) {

            messages += edMessage(
                'danger',
                'Heat Command Present - No Current',
                'Investigate the ' + switchName +
                ', control signal, branch protection, wiring and open heating elements.'
            );
        }

        if (
            expectedOff &&
            maximumCurrent > Math.max(
                0.1,
                expectedLineCurrent * 0.05
            )
        ) {

            messages += edMessage(
                'danger',
                'Unexpected Heater Current',
                'Possible failed-on ' + switchName +
                ', unintended command or alternate supply path. Establish a safe condition and investigate.'
            );
        }

        if (
            expectedOn &&
            fullOutput &&
            heating === 'no' &&
            maximumCurrent > 0
        ) {

            messages += edMessage(
                'warning',
                'Current Present - No Reported Heat',
                'Investigate measurement location, heating power, element condition, heat transfer and temperature feedback.'
            );
        }


        // =========================================
        // Heating current diagnostics
        // =========================================

        if (
            expectedOn &&
            fullOutput &&
            expectedLineCurrent > 0
        ) {

            const lowLimit =
                expectedLineCurrent * 0.9;

            const highLimit =
                expectedLineCurrent * 1.1;

            currents.forEach((value, index) => {

                if (value < lowLimit) {

                    messages += edMessage(
                        'warning',
                        'Low Current on L' + (index + 1),
                        'Measured current is below the selected comparison range. Investigate open elements, switching devices, voltage conditions and wiring.'
                    );

                } else if (value > highLimit) {

                    messages += edMessage(
                        'warning',
                        'High Current on L' + (index + 1),
                        'Verify element resistance, supply voltage, heater configuration and possible abnormal loading.'
                    );
                }
            });

            if (
                currents.every(value =>
                    value >= lowLimit &&
                    value <= highLimit
                )
            ) {

                messages += edMessage(
                    'good',
                    'Heating Current Comparison',
                    'Measured line currents are within the selected expected-current comparison range.'
                );
            }

            if (!single) {

                if (
                    maximumCurrent > 0 &&
                    currents.some(value => value === 0)
                ) {

                    messages += edMessage(
                        'danger',
                        'Possible Open Line or Branch',
                        'One measured line current is zero. Investigate branch protection, wiring, switching devices and element continuity.'
                    );

                } else if (
                    currentData.imbalance !== null &&
                    currentData.imbalance > 10
                ) {

                    messages += edMessage(
                        'warning',
                        'Heater Current Imbalance',
                        'Current imbalance exceeds the selected 10% screening threshold. Compare individual element resistance and investigate supply balance.'
                    );
                }
            }

        } else if (expectedOn && !fullOutput) {

            messages += edMessage(
                'warning',
                'Full Output Not Confirmed',
                'Current comparison is limited because SSR duty cycling, phase-angle control or staged heating may reduce measured current normally.'
            );
        }


        // =========================================
        // Element resistance diagnostics
        // =========================================

        resistanceStates.forEach((state, index) => {

            const label =
                'Element ' + (index + 1);

            const resistance =
                resistances[index];

            if (state === 'open') {

                messages += edMessage(
                    'danger',
                    label + ' - Possible Open Element',
                    'An OL reading across a correctly isolated element may indicate a broken heating conductor. Verify meter operation and test connections.'
                );
            }

            if (state === 'measured') {

                if (!valid(resistance)) {

                    messages += edMessage(
                        'warning',
                        label + ' - Missing Measurement',
                        'Enter a valid isolated element resistance.'
                    );

                    return;
                }

                if (resistance === 0) {

                    messages += edMessage(
                        'warning',
                        label + ' - Near-Zero Resistance',
                        'Verify meter resolution, test lead resistance and element specifications. Possible short circuit or measurement error.'
                    );

                    return;
                }

                const deviation =
                    (resistance - expectedResistance) /
                    expectedResistance * 100;

                if (Math.abs(deviation) > 10) {

                    messages += edMessage(
                        'warning',
                        label + ' - Resistance Variation',
                        'Measured resistance differs from the calculated operating resistance by ' +
                        deviation.toFixed(1) +
                        '%. Compare with the manufacturer cold-resistance specification.'
                    );

                } else {

                    messages += edMessage(
                        'good',
                        label + ' - Resistance Comparison',
                        'Measured resistance is close to the calculated nominal operating resistance. This does not prove element integrity.'
                    );
                }
            }
        });


        // =========================================
        // Insulation diagnostics
        // =========================================

        if (
            insulation === 'fail' ||
            insulation === 'continuity'
        ) {

            messages += edMessage(
                'danger',
                'Possible Element Insulation Failure',
                'Keep affected equipment isolated. Investigate damaged insulation, moisture, contamination and element-to-sheath faults using manufacturer-approved testing.'
            );

        } else if (insulation === 'pass') {

            messages += edMessage(
                'good',
                'Reported Insulation Test Result',
                'The entered observation meets the manufacturer limit. Confirm all required tests before returning equipment to service.'
            );
        }


        // =========================================
        // Power estimation
        // =========================================

        let measuredKW = 'N/A';

        if (single && fullOutput) {

            measuredKW =
                (actualV * averageCurrent / 1000)
                .toFixed(2) + ' kW';

        } else if (
            !single &&
            fullOutput &&
            currentData.imbalance !== null &&
            currentData.imbalance <= 10
        ) {

            measuredKW =
                (
                    Math.sqrt(3) *
                    actualV *
                    averageCurrent / 1000
                ).toFixed(2) + ' kW';
        }

        const imbalance =
            single ||
            currentData.imbalance === null
                ? 'N/A'
                : currentData.imbalance.toFixed(2) + '%';


        // =========================================
        // Display results
        // =========================================

        results.innerHTML = `

            <h3>Diagnostic Results</h3>

            <div class="edMetrics">

                <div>
                    <span>Rated Heating Power</span>
                    <strong>${ratedKW.toFixed(2)} kW</strong>
                </div>

                <div>
                    <span>Rated Element Voltage</span>
                    <strong>${ratedBranchV.toFixed(2)} V</strong>
                </div>

                <div>
                    <span>Expected Element Resistance</span>
                    <strong>${expectedResistance.toFixed(2)} Ω</strong>
                </div>

                <div>
                    <span>Expected Line Current</span>
                    <strong>${expectedLineCurrent.toFixed(2)} A</strong>
                </div>

                <div>
                    <span>Expected Element Current</span>
                    <strong>${expectedBranchCurrent.toFixed(2)} A</strong>
                </div>

                <div>
                    <span>Average Measured Current</span>
                    <strong>${averageCurrent.toFixed(2)} A</strong>
                </div>

                <div>
                    <span>Current Imbalance</span>
                    <strong>${imbalance}</strong>
                </div>

                <div>
                    <span>Expected Full-Output Power</span>
                    <strong>${expectedKW.toFixed(2)} kW</strong>
                </div>

                <div>
                    <span>Estimated Measured Power</span>
                    <strong>${measuredKW}</strong>
                </div>

            </div>

            <h3>Diagnostic Findings</h3>

            ${messages}

            <p class="footNote">
                Calculations assume conventional resistive
                heating elements, approximately unity power
                factor and a balanced three-phase supply.
                Power estimates are not valid for all
                electronically controlled or unbalanced
                heating systems. Screening thresholds are
                advisory and do not replace manufacturer
                specifications or electrical safe-work
                procedures.
            </p>
        `;
    });


    // =========================================
    // Example scenarios
    // =========================================

    function loadExample(fault) {

        const values = {

            edHtConfig: 'delta',
            edHtRatedV: '480',
            edHtRatedKW: '9',
            edHtActualV: '480',

            edHtDemand: 'on',
            edHtOutput: 'on',
            edHtLimit: 'normal',
            edHtSwitch: 'ssr',
            edHtHeating: 'yes',
            edHtFullOutput: 'yes',

            edHtI1: fault ? '6.25' : '10.83',
            edHtI2: fault ? '6.25' : '10.83',
            edHtI3: '10.83',

            edHtRState1: fault ? 'open' : 'measured',
            edHtRState2: 'measured',
            edHtRState3: 'measured',

            edHtR1: fault ? '' : '76.8',
            edHtR2: '76.8',
            edHtR3: '76.8',

            edHtInsulation: 'none'
        };

        Object.entries(values).forEach(([id, value]) => {

            const input = get(id);

            if (input) {
                input.value = value;
            }
        });

        updateConfiguration();

        analyze.click();
    }

    get('edHtExample').addEventListener(
        'click',
        () => loadExample(false)
    );

    get('edHtFault').addEventListener(
        'click',
        () => loadExample(true)
    );


    // =========================================
    // Reset analyzer
    // =========================================

    reset.addEventListener('click', () => {

        root.querySelectorAll('input').forEach(input => {
            input.value = '';
        });

        root.querySelectorAll('select').forEach(select => {
            select.selectedIndex = 0;
        });

        updateConfiguration();

        results.innerHTML = '';
    });
}
