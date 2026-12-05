
// =========================================
// MTT V2 - Electrical Training Manager
// =========================================

const ETS_CIRCUITS = {

    motor: {
        name: 'Three-Wire Motor Starter',
        html: electricalSimulatorHTML,
        init: electricalSimulatorInit
    },

    sensor: {
        name: 'PLC Proximity Sensor Circuit',
        html: electricalSensorSimulatorHTML,
        init: electricalSensorSimulatorInit
    },

    analog: {
        name: '4-20 mA Current Loop',
        html: electricalAnalogSimulatorHTML,
        init: electricalAnalogSimulatorInit
    },

    heater: {
        name: 'SSR Heating Circuit',
        html: electricalHeaterSimulatorHTML,
        init: electricalHeaterSimulatorInit
    },

    reversing: {
        name: 'Forward / Reverse Motor Starter',
        html: electricalReversingSimulatorHTML,
        init: electricalReversingSimulatorInit
    },

    vfd: {
        name: 'VFD Control Circuit',
        html: electricalVfdSimulatorHTML,
        init: electricalVfdSimulatorInit
    },
    
    safety: {
        name: 'Machine Safety Circuit',
        html: electricalSafetySimulatorHTML,
        init: electricalSafetySimulatorInit
    },
    machine: {
       name: 'Complete Automated Machine',
       html: electricalMachineSimulatorHTML,
       init: electricalMachineSimulatorInit
    }
    
};


// =========================================
// Training Bench HTML
// =========================================

function electricalTrainingHTML() {

    return `

        <div id="electricalTraining"
            style="display:grid;gap:14px;min-width:0">

            <div class="etsPanel">

                <h4>Electrical Training Bench</h4>

                <label for="etsCircuitSelect">
                    Select Training Circuit
                </label>

                <select id="etsCircuitSelect">

                    ${Object.entries(ETS_CIRCUITS)
                        .map(([id, circuit]) => `

                            <option value="${id}">
                                ${circuit.name}
                            </option>

                        `).join('')}

                </select>

                <p class="etsSmall">
                    Changing circuits starts a new scenario.
                </p>

            </div>

            <div id="etsCircuitHost"
                style="min-width:0">
            </div>

        </div>

    `;
}


// =========================================
// Training Bench Initialization
// =========================================

function electricalTrainingInit() {

    const selector = document.getElementById(
        'etsCircuitSelect'
    );

    const host = document.getElementById(
        'etsCircuitHost'
    );

    if (!selector || !host) return;

    if (selector.dataset.initialized) return;

    selector.dataset.initialized = 'true';

    function loadCircuit() {

        const circuit =
            ETS_CIRCUITS[selector.value];

        if (!circuit) return;

        host.innerHTML = circuit.html();

        circuit.init();
    }

    selector.addEventListener(
        'change',
        loadCircuit
    );

    loadCircuit();
}
