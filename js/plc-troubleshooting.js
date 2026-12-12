'use strict';

// MTT V2 — PLC Troubleshooting Fault Finder

function plcTroubleshootingHTML() {
  return `
    <section id="plcFaultFinder" class="subpanel">
      <h3>PLC Troubleshooting — Fault Finder</h3>
      <p class="footNote">
        Select an observed machine problem to investigate diagnostic checks,
        possible causes and corrective actions. Begin with nonintrusive checks.
      </p>
      <div class="faultLayout">
        <div class="faultMenu">
          <label for="plcFaultSearch">Search faults</label>
          <input id="plcFaultSearch" type="search"
                 placeholder="Sensor, output, processor...">
          <label for="plcFaultCategory">Category</label>
          <select id="plcFaultCategory">
            <option value="all">All categories</option>
            <option value="Controller">Controller</option>
            <option value="Inputs">Inputs</option>
            <option value="Outputs">Outputs</option>
            <option value="Communications">Communications</option>
            <option value="Analog">Analog</option>
          </select>
          <div id="plcFaultList"></div>
          <p id="plcFaultCount" class="footNote"></p>
        </div>
        <div id="plcFaultDetail" class="faultDetail" aria-live="polite"></div>
      </div>
      <p class="footNote">
        Training reference only. Follow facility LOTO and manufacturer procedures.
        Isolate all hazardous energy and verify isolation before servicing.
        Energized testing is restricted to qualified personnel when justified,
        using approved procedures, rated instruments and appropriate PPE.
        PLC bits, LEDs and STOP commands do not establish energy isolation.
        Never bypass safety devices or force I/O to test a machine.
        Prevent unexpected motion during fault recovery and authorized testing.
        Safety references: OSHA 29 CFR 1910.147 and 1910.333.
      </p>
    </section>
  `;
}

function plcTroubleshootingInit() {
  const root = document.getElementById('plcFaultFinder');
  if (!root || root.dataset.faultReady === '1') return;

  const faults = [
    {
      title: 'Processor Fault Indicator Is Red',
      category: 'Controller',
      observed: 'PLC processor fault indicator is red, and the machine does not operate normally.',
      checks: [
        'Identify controller model, exact LED label and solid or flashing state.',
        'Check controller power, mode and diagnostic indicators.',
        'Use compatible software: Studio 5000, RSLogix 500 or CCW, as applicable.',
        'Read and record fault type, code and available diagnostic history before clearing.',
        'Review recent program, I/O, power and network changes.',
        'Consult the controller-specific manual to determine the required recovery procedure.'
      ],
      causes: [
        'Controller major fault or hardware diagnostic condition',
        'Program execution or configuration fault',
        'I/O connection failure, depending on controller configuration',
        'Controller power or hardware issue'
      ],
      actions: [
        'Preserve diagnostic records and obtain an authorized project backup.',
        'Correct the documented cause before clearing the fault.',
        'Do not repeatedly reset or power-cycle an unexplained fault.',
        'Perform authorized recovery and verify safety before restarting.'
      ]
    },
    {
      title: 'Sensor Actuates but PLC Input Stays OFF',
      category: 'Inputs',
      observed: 'A photoeye or proximity sensor detects a target, but the expected PLC input remains OFF.',
      checks: [
        'Identify the sensor, input channel and common from the schematic.',
        'Check sensor indicators, alignment, sensing range and NO/NC or light/dark operation.',
        'Confirm sensor output type and PLC sourcing/sinking compatibility.',
        'Check module connection status and the physical input indicator.',
        'If justified, verify supply and signal voltage relative to the specified circuit common.',
        'Compare the module input data with the intended program tag.'
      ],
      causes: [
        'Missing sensor supply or common',
        'Open or damaged signal conductor',
        'Incorrect sensor configuration or incompatible input type',
        'Wrong input point or failed sensor/input channel'
      ],
      actions: [
        'Isolate hazardous energy before repairing wiring or replacing components.',
        'Correct confirmed configuration or alignment problems through approved procedures.',
        'Retest the sensor, module input and program tag safely.'
      ]
    },
    {
      title: 'PLC Input LED ON but Tag Is OFF',
      category: 'Inputs',
      observed: 'The input channel indicator is ON, but the monitored PLC tag remains OFF.',
      checks: [
        'Verify the correct controller, slot, module and input channel.',
        'Check module connection, inhibit state and data validity where supported.',
        'Compare the module-defined input tag with the mapped program tag.',
        'Inspect alias addressing and input mapping or buffering routines.',
        'Check installed and enabled I/O forces without changing them.',
        'Verify the mapping routine is executing and cross-reference other tag writers.'
      ],
      causes: [
        'Incorrect tag address or alias',
        'Input mapping error or routine not executing',
        'Enabled input force',
        'Stale or invalid data from an I/O connection fault'
      ],
      actions: [
        'Correct addressing or mapping through approved change control.',
        'Resolve module connection faults and report unexpected forces for authorized review.',
        'Verify physical input, module data and program input agree.'
      ]
    },
    {
      title: 'Output Command ON but Device Does Not Run',
      category: 'Outputs',
      observed: 'The program output command is true, but the controlled device does not operate.',
      checks: [
        'Trace the command, permissives and mapped hardware output tag.',
        'Check controller mode, module connection, inhibit state and force status.',
        'Check channel indicators, field power and module fault diagnostics.',
        'Check drive ready/fault status, overloads and safety-system status without bypassing them.',
        'If justified, verify field supply and output voltage using the correct output common.',
        'Isolate energy before inspecting field wiring, coils or actuators.',
        'Compare command and actual equipment feedback.'
      ],
      causes: [
        'Missing field supply or open output circuit',
        'Output mapping, force or module connection issue',
        'Controller not in Run or configured output fault/program state',
        'Failed relay, coil, output channel, drive or actuator',
        'Open safety circuit or equipment permissive'
      ],
      actions: [
        'Correct the confirmed electrical, configuration or equipment fault.',
        'Do not enable outputs or change controller mode merely to test a device.',
        'Verify command, hardware output and feedback during an authorized test.'
      ]
    },
    {
      title: 'Remote I/O Module Loses Connection',
      category: 'Communications',
      observed: 'PLC reports an intermittent or persistent remote I/O connection fault.',
      checks: [
        'Check adapter, module and network diagnostic indicators.',
        'Record module connection errors and inspect inhibit state.',
        'Check switch port errors, link status and communication history.',
        'Verify addressing, device identity, configuration and electronic keying where applicable.',
        'Review adapter and field power stability.',
        'Inspect connectors and cables under approved isolation procedures.',
        'Check configured output behavior on connection loss and whether input data is stale.'
      ],
      causes: [
        'Power interruption or faulty network connection',
        'Address conflict or configuration/keying mismatch',
        'Inhibited module or failed adapter',
        'Network traffic or connection resource problem'
      ],
      actions: [
        'Correct the identified power, cable or network problem.',
        'Restore approved module configuration without defeating electronic keying.',
        'Anticipate output changes when communications recover.',
        'Verify stable connections and valid I/O data before returning to service.'
      ]
    },
    {
      title: 'Unable to Go Online with PLC',
      category: 'Communications',
      observed: 'Programming computer cannot establish an online controller connection.',
      checks: [
        'Confirm controller identity, model, firmware and compatible programming software.',
        'Check PC adapter settings, physical connection and controller port indicators.',
        'Verify IP address, subnet and communication path for Ethernet connections.',
        'Use the applicable discovery tool, such as FactoryTalk Linx or RSLinx Classic.',
        'Check authorized network access, routing, firewall and controller security.',
        'Confirm the project matches the intended controller before going online.'
      ],
      causes: [
        'Wrong address, subnet or communication path',
        'Cable, switch or network fault',
        'Incompatible software or controller firmware',
        'Project mismatch or restricted network access'
      ],
      actions: [
        'Correct the approved PC communication configuration or path.',
        'If required and authorized, upload from the controller into a separate backup file.',
        'A download transfers a project to the controller; do not download just to go online.',
        'Do not change controller IP, firmware, mode or security without approval.'
      ]
    },
    {
      title: 'PLC Analog Input Reads Incorrectly',
      category: 'Analog',
      observed: 'PLC analog value is zero, unstable or different from the field instrument reading.',
      checks: [
        'Verify signal type: 4–20 mA, 0–10 V or the specified channel range.',
        'Confirm channel configuration, wiring and engineering-unit scaling.',
        'Check channel validity, open-wire, underrange and overrange diagnostics if supported.',
        'Compare raw or configured module data with the scaled program value.',
        'Check loop supply, active/passive wiring, common and shield termination.',
        'If justified, compare transmitter output using suitable rated test equipment.'
      ],
      causes: [
        'Incorrect signal type or scaling range',
        'Missing loop power or open signal wiring',
        'Grounding, shielding or electrical noise issue',
        'Transmitter or module channel fault'
      ],
      actions: [
        'Correct confirmed channel configuration, scaling or wiring problems.',
        'Never connect a current meter directly across a voltage supply.',
        'Check known points across the configured range using approved test procedures.',
        'For a 4–20 mA loop, 4 mA is nominal low scale; 0 mA is not normal low scale.'
      ]
    },
    {
      title: 'PLC Output Drops Out Unexpectedly',
      category: 'Outputs',
      observed: 'Motor or actuator stops even though the operator has not requested STOP.',
      checks: [
        'Trend the command, hardware output tag and actual feedback where supported.',
        'Determine whether the command drops out or the device stops with command still ON.',
        'Review permissives, interlocks, sequence transitions and timer conditions.',
        'Cross-reference output tag writers and review force status without changing it.',
        'Check drive, overload, safety-system and controller fault history.',
        'Check intermittent field power, wiring and I/O connection loss.'
      ],
      causes: [
        'Intermittent permissive or feedback signal',
        'Overload, drive or safety-system trip',
        'Sequence transition or conflicting tag writes',
        'Loss of field power or I/O communication'
      ],
      actions: [
        'Capture the initiating condition before resetting faults.',
        'Correct the underlying electrical, network or logic problem.',
        'Verify stable operation and restart behavior during an authorized test cycle.'
      ]
    }
  ];

  const search = root.querySelector('#plcFaultSearch');
  const category = root.querySelector('#plcFaultCategory');
  const list = root.querySelector('#plcFaultList');
  const detail = root.querySelector('#plcFaultDetail');
  const count = root.querySelector('#plcFaultCount');
  let selected = faults[0];

  function addText(parent, tag, value) {
    const node = document.createElement(tag);
    node.textContent = value;
    parent.appendChild(node);
    return node;
  }

  function addSection(title, items, ordered = false) {
    const section = document.createElement('div');
    section.className = 'faultSection';
    addText(section, 'h4', title);
    const itemsList = document.createElement(ordered ? 'ol' : 'ul');
    items.forEach(item => addText(itemsList, 'li', item));
    section.appendChild(itemsList);
    detail.appendChild(section);
  }

  function renderDetail() {
    detail.replaceChildren();
    if (!selected) {
      addText(detail, 'p', 'No matching fault found. Try another search or category.');
      return;
    }
    addText(detail, 'h3', selected.title);
    const observed = document.createElement('div');
    observed.className = 'faultObserved';
    addText(observed, 'h4', 'Observed Problem');
    addText(observed, 'p', selected.observed);
    detail.appendChild(observed);
    addSection('Diagnostic Steps — Suggested Order', selected.checks, true);
    addSection('Possible Causes', selected.causes);
    addSection('Corrective Actions', selected.actions);
  }

  function updateSelection() {
    Array.from(list.children).forEach(button => {
      const active = button.textContent === selected?.title;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    renderDetail();
  }

  function renderList() {
    const terms = search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const filter = category.value;
    const matches = faults.filter(fault => {
      const searchable = [
        fault.title, fault.category, fault.observed,
        ...fault.checks, ...fault.causes, ...fault.actions
      ].join(' ').toLowerCase();
      return (filter === 'all' || fault.category === filter) &&
        terms.every(term => searchable.includes(term));
    });

    if (!matches.includes(selected)) selected = matches[0] || null;
    list.replaceChildren();

    matches.forEach(fault => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'faultButton';
      button.textContent = fault.title;
      button.addEventListener('click', () => {
        selected = fault;
        updateSelection();
      });
      list.appendChild(button);
    });

    count.textContent = `${matches.length} fault${matches.length === 1 ? '' : 's'} found`;
    updateSelection();
  }

  search.addEventListener('input', renderList);
  category.addEventListener('change', renderList);
  root.dataset.faultReady = '1';
  renderList();
}