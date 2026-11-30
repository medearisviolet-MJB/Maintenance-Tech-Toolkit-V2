
'use strict';

// MTT V2 — PLC Troubleshooting Fault Finder

function plcTroubleshootingHTML() {
  return `
    <section id="plcFaultFinder" class="subpanel">
      <style>
        #plcFaultFinder .faultLayout {
          display: grid;
          grid-template-columns: minmax(190px, 260px) minmax(0, 1fr);
          gap: 14px;
          margin-top: 16px;
        }

        #plcFaultFinder .faultMenu,
        #plcFaultFinder .faultDetail {
          background: #102838;
          border: 1px solid #45657e;
          border-radius: 9px;
          padding: 14px;
          min-width: 0;
        }

        #plcFaultFinder input,
        #plcFaultFinder select {
          width: 100%;
          padding: 11px;
          margin: 7px 0 13px;
          border-radius: 6px;
          border: 1px solid #708fa7;
          background: #19374b;
          color: white;
        }

        #plcFaultFinder .faultButton {
          display: block;
          width: 100%;
          text-align: left;
          padding: 12px;
          margin-bottom: 8px;
          color: white;
          background: #203d52;
          border: 1px solid #54728a;
          border-radius: 7px;
          cursor: pointer;
        }

        #plcFaultFinder .faultButton.active {
          border-color: #8acdf8;
          background: #276184;
        }

        #plcFaultFinder .faultSection {
          margin-top: 18px;
          padding: 13px;
          border: 1px solid #38566c;
          border-radius: 7px;
        }

        #plcFaultFinder .faultSection h4 {
          margin: 0 0 10px;
          color: #9bd3ff;
        }

        #plcFaultFinder li {
          padding: 5px 0;
          line-height: 1.55;
        }

        #plcFaultFinder .faultObserved {
          border-left: 4px solid #f5b942;
          background: #25384a;
          padding: 12px;
          border-radius: 5px;
        }

        @media (max-width: 700px) {
          #plcFaultFinder .faultLayout {
            grid-template-columns: 1fr;
          }
        }
      </style>

      <h3>PLC Troubleshooting — Fault Finder</h3>

      <p class="footNote">
        Select an observed machine problem to investigate
        diagnostic checks, possible causes, and corrective actions.
      </p>

      <div class="faultLayout">
        <div class="faultMenu">
          <label for="plcFaultSearch">Search faults</label>
          <input id="plcFaultSearch"
                 type="search"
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

        <div id="plcFaultDetail" class="faultDetail"
             aria-live="polite"></div>
      </div>

      <p class="footNote">
        Training reference only. Follow facility LOTO,
        electrical safety procedures, machine documentation,
        and manufacturer-specific troubleshooting instructions.
        Never bypass safety devices to test a machine.
      </p>
    </section>
  `;
}

function plcTroubleshootingInit() {
  const root = document.getElementById('plcFaultFinder');
  if (!root) return;

  const faults = [
    {
      title: 'Processor Fault Indicator Is Red',
      category: 'Controller',
      observed:
        'PLC processor fault indicator is red, and the machine does not operate normally.',
      checks: [
        'Identify the exact controller model and indicator state.',
        'Check the controller diagnostic display or fault log.',
        'Connect using Studio 5000 or CCW, as appropriate.',
        'Read and record the fault type and code before clearing anything.',
        'Review recent program, I/O, power, or network changes.',
        'Check the manufacturer manual for the specific fault code.'
      ],
      causes: [
        'Controller major or recoverable fault',
        'Program execution or configuration fault',
        'I/O or communications fault',
        'Controller hardware or power issue'
      ],
      actions: [
        'Correct the documented cause of the fault.',
        'Preserve diagnostics and the current project backup.',
        'Use the approved recovery procedure for that controller.',
        'Verify machine safety and functionality before restarting.'
      ]
    },
    {
      title: 'Sensor Actuates but PLC Input Stays OFF',
      category: 'Inputs',
      observed:
        'Photoeye or proximity sensor changes state, but the expected PLC input remains OFF.',
      checks: [
        'Identify the sensor and PLC input from the electrical schematic.',
        'Verify sensor supply and common using an approved test procedure.',
        'Check sensor status indicators and switching configuration.',
        'Verify voltage at the PLC input terminal using appropriate precautions.',
        'Confirm PNP/NPN compatibility and input wiring.',
        'Monitor the corresponding physical input and PLC tag.'
      ],
      causes: [
        'Missing sensor supply or common',
        'Open or damaged signal conductor',
        'Incorrect sensor configuration',
        'Wrong PLC input point or module type',
        'Failed sensor or input channel'
      ],
      actions: [
        'Correct wiring or configuration after isolating energy as required.',
        'Replace a failed component after confirming the diagnosis.',
        'Retest sensor operation and PLC input feedback.'
      ]
    },
    {
      title: 'PLC Input LED ON but Tag Is OFF',
      category: 'Inputs',
      observed:
        'Input module indicator is ON, but the tag being monitored in the PLC does not change.',
      checks: [
        'Verify the correct controller, slot, module, and input channel.',
        'Check I/O configuration and module connection status.',
        'Inspect alias tags and tag addressing.',
        'Confirm the program reads the intended input tag.',
        'Review mapping logic or input buffering routines.'
      ],
      causes: [
        'Incorrect tag address',
        'Input mapping error',
        'Wrong module or controller selected',
        'I/O connection or configuration problem'
      ],
      actions: [
        'Correct addressing or mapping through approved change control.',
        'Resolve any module communication fault.',
        'Verify physical and program input states agree.'
      ]
    },
    {
      title: 'Output Command ON but Device Does Not Run',
      category: 'Outputs',
      observed:
        'PLC output command is true, but the motor, relay, contactor, or solenoid does not energize.',
      checks: [
        'Trace the output command and permissive logic.',
        'Check physical output status and module diagnostics.',
        'Verify output supply and field voltage using approved procedures.',
        'Check overload, drive fault, and safety status.',
        'Inspect relay coil or solenoid circuit with energy isolated.',
        'Confirm feedback devices report actual equipment status.'
      ],
      causes: [
        'Missing output circuit supply',
        'Open overload or permissive',
        'Failed relay, coil, or output channel',
        'Disconnected field wiring',
        'Drive or actuator fault'
      ],
      actions: [
        'Identify and correct the failed circuit component.',
        'Restore any faulted equipment using authorized procedures.',
        'Verify command, output, and feedback operation together.'
      ]
    },
    {
      title: 'Remote I/O Module Loses Connection',
      category: 'Communications',
      observed:
        'PLC reports an intermittent or persistent connection fault to a remote I/O module.',
      checks: [
        'Check module and network adapter diagnostic indicators.',
        'Read the I/O module fault details in programming software.',
        'Inspect managed-switch port and network diagnostics.',
        'Verify network addressing, configuration, and device identity.',
        'Review power stability and communication error history.',
        'Examine cables and connectors with energy isolated where required.'
      ],
      causes: [
        'Power interruption',
        'Network cable or connector fault',
        'Address conflict or configuration mismatch',
        'Faulted communication adapter',
        'Network traffic or connection problem'
      ],
      actions: [
        'Correct identified power or network faults.',
        'Restore the intended module configuration.',
        'Monitor connection status after the repair.'
      ]
    },
    {
      title: 'Unable to Go Online with PLC',
      category: 'Communications',
      observed:
        'Programming computer cannot establish an online connection to the controller.',
      checks: [
        'Confirm controller model and programming software compatibility.',
        'Check PC network adapter settings and physical connection.',
        'Verify controller IP address, subnet, and communication path.',
        'Confirm that the device appears in the applicable discovery tool.',
        'Check firewall, routing, and network access permissions.',
        'Check the controller and Ethernet port indicators.'
      ],
      causes: [
        'Wrong IP address or subnet',
        'Incorrect communication path',
        'Network or cable fault',
        'Incompatible software or firmware',
        'Restricted network access'
      ],
      actions: [
        'Correct the communication path or network configuration.',
        'Use the correct programming software and project.',
        'Confirm online access without changing machine operation.'
      ]
    },
    {
      title: 'PLC Analog Input Reads Incorrectly',
      category: 'Analog',
      observed:
        'PLC analog value is zero, unstable, or different from the field instrument reading.',
      checks: [
        'Verify whether the signal is 4–20 mA or 0–10 V.',
        'Check the module channel type and configuration.',
        'Review engineering-unit scaling and raw input values.',
        'Compare field transmitter output against the PLC reading.',
        'Check loop power, common, and grounding arrangements.',
        'Inspect for open-loop faults or incorrect wiring.'
      ],
      causes: [
        'Incorrect signal type',
        'Scaling or range mismatch',
        'Missing loop power',
        'Open signal wiring',
        'Transmitter or input-module issue'
      ],
      actions: [
        'Correct channel setup and scaling.',
        'Repair the confirmed field wiring problem.',
        'Validate the input at multiple known process values.'
      ]
    },
    {
      title: 'PLC Output Drops Out Unexpectedly',
      category: 'Outputs',
      observed:
        'Motor or actuator starts normally but stops even though the operator has not requested STOP.',
      checks: [
        'Monitor the output command and actual feedback.',
        'Review permissives and interlocks in the ladder logic.',
        'Check drive, overload, and controller fault history.',
        'Inspect relevant sensors and feedback signals.',
        'Review timer or sequence-step conditions.',
        'Check for intermittent power or I/O communication loss.'
      ],
      causes: [
        'Intermittent permissive signal',
        'Overload or drive fault',
        'Sequence logic transition',
        'Loss of output power',
        'I/O communication interruption'
      ],
      actions: [
        'Capture the condition that removes the output command.',
        'Correct the underlying electrical or logic problem.',
        'Verify stable operation through an authorized test cycle.'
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

    const listElement = document.createElement(
      ordered ? 'ol' : 'ul'
    );

    items.forEach(item => {
      addText(listElement, 'li', item);
    });

    section.appendChild(listElement);
    detail.appendChild(section);
  }

  function renderDetail() {
    detail.replaceChildren();

    if (!selected) {
      addText(detail, 'p', 'No matching fault found.');
      return;
    }

    addText(detail, 'h3', selected.title);

    const observed = document.createElement('div');
    observed.className = 'faultObserved';

    addText(observed, 'h4', 'Observed Problem');
    addText(observed, 'p', selected.observed);

    detail.appendChild(observed);

    addSection(
      'Diagnostic Steps — Check in Order',
      selected.checks,
      true
    );

    addSection('Possible Causes', selected.causes);
    addSection('Corrective Actions', selected.actions);
  }

  function renderList() {
    const query = search.value.trim().toLowerCase();
    const filter = category.value;

    const matches = faults.filter(fault => {
      const matchesCategory =
        filter === 'all' || fault.category === filter;

      const searchable = [
        fault.title,
        fault.observed,
        ...fault.checks,
        ...fault.causes
      ].join(' ').toLowerCase();

      return matchesCategory && searchable.includes(query);
    });

    if (!matches.includes(selected)) {
      selected = matches[0] || null;
    }

    list.replaceChildren();

    matches.forEach(fault => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'faultButton';

      if (fault === selected) {
        button.classList.add('active');
      }

      button.textContent = fault.title;

      button.addEventListener('click', () => {
        selected = fault;
        renderList();
      });

      list.appendChild(button);
    });

    count.textContent = `${matches.length} fault(s) found`;

    renderDetail();
  }

  search.addEventListener('input', renderList);
  category.addEventListener('change', renderList);

  renderList();
}
