
'use strict';

// MTT V2 - Electrical Troubleshooting

const electricalTroubleshootingData = [
    {
        symptom: 'Motor will not start',
        category: 'Motors',
        causes: [
            'Missing supply voltage',
            'Tripped motor overload',
            'Missing start command',
            'Open safety circuit or interlock',
            'Failed contactor',
            'Mechanical obstruction'
        ],
        checks: [
            'Review the machine alarms and operating conditions.',
            'Verify the start command and required permissives.',
            'Check breaker and overload status.',
            'Verify control circuit operation.',
            'Under LOTO, inspect motor connections and windings.',
            'Inspect the driven equipment for mechanical binding.'
        ],
        expected: [
            'All required permissives are satisfied.',
            'Overload is not tripped.',
            'Supply and control voltages match equipment ratings.',
            'Isolated winding resistance readings are consistent with the motor configuration and manufacturer specifications.'
        ],
        actions: [
            'Identify and correct the condition preventing the required permissive. Never force or bypass a safety permissive.',
            'Repair damaged wiring or connections.',
            'Replace confirmed failed components.',
            'Correct mechanical binding before restarting.'
        ]
    },
    {
        symptom: 'Motor overload keeps tripping',
        category: 'Motors',
        causes: [
            'Excessive mechanical load',
            'Incorrect overload setting',
            'Phase loss',
            'Voltage imbalance',
            'Damaged motor windings',
            'Excessive starting frequency'
        ],
        checks: [
            'Review the overload trip indication.',
            'Compare overload settings with motor nameplate and application requirements.',
            'Inspect the driven equipment under LOTO.',
            'Review operating current on all three phases.',
            'Investigate abnormal voltage or current imbalance.',
            'Inspect motor cooling and ventilation.'
        ],
        expected: [
            'Current is within equipment operating limits.',
            'Phase currents are reasonably balanced.',
            'Driven equipment rotates freely.',
            'Overload settings match the application.'
        ],
        actions: [
            'Correct excessive mechanical loading.',
            'Repair phase loss or supply problems.',
            'Correct overload settings according to motor nameplate data, manufacturer instructions and applicable electrical requirements. Never increase the setting simply to prevent tripping.',
            'Repair or replace a confirmed defective motor.'
        ]
    },
    {
        symptom: 'Contactor will not energize',
        category: 'Control Circuits',
        causes: [
            'Missing control voltage',
            'Open stop circuit',
            'Open overload auxiliary contact',
            'Missing PLC output',
            'Failed contactor coil',
            'Loose control wiring'
        ],
        checks: [
            'Review the control schematic.',
            'Verify the start request.',
            'Check safety and overload status.',
            'Verify PLC output status where applicable.',
            'Determine whether rated control voltage reaches the coil using approved procedures.',
            'Under LOTO, isolate the coil and perform manufacturer-approved tests. Never measure resistance on an energized circuit.',
        ],
        expected: [
            'Control circuit permissives are satisfied.',
            'Correct rated coil voltage is available when commanded.',
            'Isolated coil test results match manufacturer specifications. Electronic coils may require specialized testing.',
        ],
        actions: [
            'Restore the missing control signal.',
            'Repair loose or damaged wiring.',
            'Replace a confirmed defective coil or contactor.',
            'Correct the cause of any open protective circuit.'
        ]
    },
    {
        symptom: 'Contactor is chattering',
        category: 'Control Circuits',
        causes: [
            'Low or unstable control voltage',
            'Intermittent PLC output',
            'Loose control wiring',
            'Incorrect coil voltage rating',
            'Damaged magnetic assembly'
        ],
        checks: [
            'Stop equipment to prevent additional damage.',
            'Review control voltage stability.',
            'Check for intermittent control commands.',
            'Under LOTO, inspect terminal connections.',
            'Verify the contactor coil voltage rating.',
            'Inspect the magnetic assembly for damage.'
        ],
        expected: [
            'Stable control voltage within coil specifications.',
            'Consistent control command.',
            'Contactor operates without repeated cycling.'
        ],
        actions: [
            'Correct unstable control voltage.',
            'Repair intermittent wiring or signals.',
            'Replace a damaged contactor.'
        ]
    },
    {
        symptom: 'Control fuse keeps blowing',
        category: 'Circuit Protection',
        causes: [
            'Shorted field wiring',
            'Failed solenoid coil',
            'Failed contactor coil',
            'Damaged control transformer',
            'Incorrect fuse type or rating'
        ],
        checks: [
            'Identify the affected circuit from the schematic.',
            'Apply LOTO and verify absence of voltage.',
            'Inspect wiring for damaged insulation.',
            'Isolate individual loads while deenergized.',
            'Test suspect wiring and components.',
            'Verify the specified fuse type and rating.'
        ],
        expected: [
            'No unintended short circuit exists.',
            'Connected loads are within circuit ratings.',
            'Fuse matches the specified protection requirements.'
        ],
        actions: [
            'Repair damaged field wiring.',
            'Replace confirmed shorted components.',
            'Install the specified replacement fuse after correcting the fault.'
        ]
    },
    {
        symptom: '24 VDC power supply has no output',
        category: 'Power Supplies',
        causes: [
            'Missing input power',
            'Open upstream protection',
            'Shorted DC load',
            'Power supply overload',
            'Internal power supply failure'
        ],
        checks: [
            'Inspect power supply status indicators.',
            'Review upstream circuit protection.',
            'Verify input power using approved procedures.',
            'Under LOTO, isolate downstream DC loads.',
            'Inspect DC distribution wiring.',
            'Evaluate the supply according to manufacturer instructions.'
        ],
        expected: [
            'Input voltage matches the supply rating.',
            'DC output is within manufacturer tolerance.',
            'Connected load is within supply capacity.'
        ],
        actions: [
            'Restore upstream power.',
            'Repair shorted DC wiring.',
            'Correct excessive DC loading.',
            'Replace a confirmed defective power supply.'
        ]
    },
    {
        symptom: 'Circuit breaker keeps tripping',
        category: 'Circuit Protection',
        causes: [
            'Short circuit',
            'Ground fault',
            'Excessive current',
            'Mechanical equipment overload',
            'Incorrect protective device selection',
            'Damaged circuit breaker'
        ],
        checks: [
            'Identify available breaker trip information.',
            'Do not repeatedly reset the breaker. Determine that the equipment and circuit can be safely reenergized before resetting.',
            'Apply LOTO and inspect the affected circuit.',
            'Investigate short circuits and ground faults.',
            'Review equipment loading.',
            'Verify protective device selection.'
        ],
        expected: [
            'No unintended short or ground fault.',
            'Circuit loading remains within design limits.',
            'Protective device matches circuit requirements.'
        ],
        actions: [
            'Repair the identified electrical fault.',
            'Correct excessive equipment loading.',
            'Replace confirmed defective protection with the specified device.'
        ]
    },
    {
        symptom: 'Heater is not heating',
        category: 'Heating Systems',
        causes: [
            'Missing heater supply voltage',
            'Missing temperature controller demand',
            'Failed solid-state relay',
            'Failed contactor',
            'Open heating element',
            'Open high-temperature limit'
        ],
        checks: [
            'Verify temperature setpoint and process temperature.',
            'Check controller output status.',
            'Inspect high-temperature limit status.',
            'Review SSR or contactor operation. An SSR may leak current when OFF or fail in a conducting state. An OFF command does not establish electrical isolation.',
            'Under LOTO, isolate heating elements.',
            'Measure element resistance and compare with specifications.'
        ],
        expected: [
            'Controller requests heat when required.',
            'Temperature safety limits are satisfied.',
            'Element resistance matches its design rating.',
            'Switching device operates as commanded.'
        ],
        actions: [
            'Repair the missing control signal.',
            'Replace a confirmed failed SSR or contactor.',
            'Replace an open heating element.',
            'Correct the cause of any temperature limit trip.'
        ]
    },
    {
        symptom: 'Sensor is not switching',
        category: 'Sensors',
        causes: [
            'Missing sensor supply voltage',
            'Incorrect sensor alignment',
            'Incorrect sensing distance',
            'Damaged sensor cable',
            'Incorrect PNP or NPN configuration',
            'Failed sensor'
        ],
        checks: [
            'Inspect sensor power and output indicators.',
            'Verify target alignment and sensing distance.',
            'Check sensor configuration and teach settings.',
            'Verify sensor and PLC input compatibility.',
            'Compare sensor output status with PLC input status.',
            'Under LOTO, inspect wiring and connectors.'
        ],
        expected: [
            'Supply voltage matches sensor rating.',
            'Sensor output changes according to target presence, configured NO/NC or light-operate/dark-operate mode, and sensing conditions.',
            'PLC input follows the sensor output.',
            'Output configuration matches the input circuit.'
        ],
        actions: [
            'Correct alignment or sensing distance.',
            'Correct sensor configuration.',
            'Repair damaged wiring.',
            'Replace a confirmed defective sensor.'
        ]
    },
    {
        symptom: 'Missing transformer secondary or downstream voltage',
        category: 'Transformers',
        causes: [
            'Missing primary voltage',
            'Open primary fuse',
            'Open secondary protection',
            'Shorted secondary load',
            'Incorrect transformer connections',
            'Failed transformer winding'
        ],
        checks: [
            'Review transformer nameplate and schematic.',
            'Inspect primary and secondary protection.',
            'Using approved procedures, distinguish voltage at the transformer secondary terminals from voltage downstream of secondary protection.',
            'Under LOTO, inspect transformer connections.',
            'Investigate secondary circuit faults.',
            'Perform isolated winding tests as appropriate.'
        ],
        expected: [
            'Primary voltage matches transformer configuration.',
            'Secondary voltage matches the specified ratio.',
            'Winding condition meets manufacturer expectations.'
        ],
        actions: [
            'Restore primary power.',
            'Repair secondary circuit faults.',
            'Correct transformer connections.',
            'Replace a confirmed defective transformer.'
        ]
    },
    {
        symptom: 'Motor is overheating',
        category: 'Motors',
        causes: [
            'Excessive mechanical loading',
            'Blocked ventilation',
            'Damaged cooling fan',
            'Voltage or current imbalance',
            'Bearing failure',
            'Insufficient cooling at low VFD speed'
        ],
        checks: [
            'Review motor temperature and operating history.',
            'Compare operating current with motor ratings.',
            'Inspect ventilation and cooling conditions.',
            'Investigate abnormal phase current imbalance.',
            'Under LOTO, inspect bearings and driven equipment.',
            'Review motor speed and duty cycle.'
        ],
        expected: [
            'Motor operates within rated thermal limits.',
            'Cooling passages are unobstructed.',
            'Mechanical loading remains within design limits.',
            'Motor duty matches the application.'
        ],
        actions: [
            'Restore proper cooling.',
            'Correct excessive mechanical loading.',
            'Repair bearing or supply problems.',
            'Correct motor application or speed-related cooling issues.'
        ]
    },
    {
        symptom: 'Ground fault detected',
        category: 'Circuit Protection',
        causes: [
            'Damaged cable insulation',
            'Moisture inside equipment',
            'Motor winding insulation failure',
            'Damaged heating element',
            'Contaminated electrical enclosure'
        ],
        checks: [
            'Identify the protective device reporting the fault.',
            'Apply LOTO and verify absence of voltage.',
            'Inspect cables and equipment for damage or moisture.',
            'Isolate suspect equipment.',
            'Under verified isolation, disconnect VFDs, PLC modules, electronic controls and other incompatible devices from the insulation test circuit.',
            'Use the manufacturer-approved insulation test voltage and acceptance criteria.',
            'Safely discharge tested conductors and windings after insulation testing.'
        ],
        expected: [
            'No unintended connection between live conductors and ground.',
            'Insulation resistance meets equipment requirements.',
            'Equipment bonding remains intact.'
        ],
        actions: [
            'Repair damaged insulation.',
            'Correct moisture intrusion.',
            'Replace confirmed defective cables or equipment.',
            'Verify the fault is cleared before restoring service.'
        ]
    }
];

// Generate troubleshooting cards

function electricalTroubleshootingCardsHTML(items) {
    if (!items.length) {
        return `
            <div class="subpanel">
                No matching electrical symptoms found.
            </div>
        `;
    }

    const makeList = items => `
        <ul>
            ${items.map(item => `<li>${item}</li>`).join('')}
        </ul>
    `;

    return items.map(item => `
        <details class="etCard">
            <summary>
                <div>
                    <span class="etCategory">
                        ${item.category}
                    </span>
                    <div class="etSymptom">
                        ${item.symptom}
                    </div>
                </div>
            </summary>

            <div class="etBody">

                <div class="etBlock etCauses">
                    <h4>Possible Causes</h4>
                    ${makeList(item.causes)}
                </div>

                <div class="etBlock etChecks">
                    <h4>Diagnostic Steps</h4>
                    <ol>
                        ${item.checks.map(check =>
        `<li>${check}</li>`
    ).join('')}
                    </ol>
                </div>

                <div class="etBlock etExpected">
                    <h4>Expected Results</h4>
                    ${makeList(item.expected)}
                </div>

                <div class="etBlock etActions">
                    <h4>Corrective Actions</h4>
                    ${makeList(item.actions)}
                </div>

            </div>
        </details>
    `).join('');
}

// Main module HTML

function electricalTroubleshootingHTML() {
    return `
        <div id="electricalTroubleshooting">

            <div class="subpanel">
                <h3>Electrical Troubleshooting</h3>

                <p class="footNote">
                    Industrial electrical diagnostic reference.
                    Select an observed equipment symptom.
                </p>
            </div>

        <div class="etSafety">
                <strong>ELECTRICAL SAFETY</strong>
                <p>
                    This reference is intended for trained personnel.

                    Follow applicable lockout/tagout procedures.
                    Isolate all hazardous energy sources, control
                    stored energy and verify absence of voltage
                    before servicing equipment.

                    Electrical testing must be performed by
                    qualified personnel using properly rated
                    test instruments.

                    Energized diagnostics are permitted only
                    when justified under applicable safety
                    requirements and approved work procedures.

                    Use appropriate shock and arc-flash protection.

                    Never bypass safety devices or interlocks.
                    Never repeatedly reset tripped breakers
                    or replace blown fuses without determining
                    that the circuit can be safely reenergized.
                </p>
        </div>
            
        <div class="etToolbar">

                <input
                    id="etSearch"
                    type="search"
                    placeholder="Search electrical symptoms..."
                    aria-label="Search electrical symptoms"
                >

                <select
                    id="etCategory"
                    aria-label="Filter by category"
                >
                    <option value="all">All Categories</option>
                    <option value="Motors">Motors</option>
                    <option value="Control Circuits">
                        Control Circuits
                    </option>
                    <option value="Circuit Protection">
                        Circuit Protection
                    </option>
                    <option value="Power Supplies">
                        Power Supplies
                    </option>
                    <option value="Heating Systems">
                        Heating Systems
                    </option>
                    <option value="Sensors">Sensors</option>
                    <option value="Transformers">
                        Transformers
                    </option>
                </select>

            </div>

            <div id="etCount" class="etCount">
                ${electricalTroubleshootingData.length}
                troubleshooting scenarios
            </div>

            <div id="etResults">
                ${electricalTroubleshootingCardsHTML(
        electricalTroubleshootingData
    )}
            </div>

        </div>
    `;
}

// Search and category filtering

function electricalTroubleshootingInit() {
    const search = document.getElementById('etSearch');
    const category = document.getElementById('etCategory');
    const results = document.getElementById('etResults');
    const count = document.getElementById('etCount');

    if (!search || !category || !results || !count) return;

    function filterResults() {
        const query = search.value.trim().toLowerCase();
        const selected = category.value;

        const filtered = electricalTroubleshootingData.filter(item => {
            const searchable = [
                item.symptom,
                item.category,
                ...item.causes,
                ...item.checks,
                ...item.expected,
                ...item.actions
            ].join(' ').toLowerCase();

            const matchesSearch = searchable.includes(query);

            const matchesCategory =
                selected === 'all' ||
                selected === item.category;

            return matchesSearch && matchesCategory;
        });

        results.innerHTML =
            electricalTroubleshootingCardsHTML(filtered);

        count.textContent =
            `${filtered.length} troubleshooting scenarios`;
    }

    search.addEventListener('input', filterResults);
    category.addEventListener('change', filterResults);
}
