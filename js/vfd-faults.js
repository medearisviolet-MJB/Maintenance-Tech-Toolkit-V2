
'use strict';

// V2 — PowerFlex 525 & 753 Fault Library
// Starter reference; not an exhaustive fault list.

const vfdFaultData = {
  '525': [
    ['F000', 'No Fault',
        'No active fault is indicated.',
        'If the motor will not run, inspect start commands, speed reference, safety permissives and drive enable conditions.'
    ],

    ['F002', 'Auxiliary Input',
      'An external auxiliary trip is active.',
      'Check auxiliary input configuration, wiring and interlocks.'],

    ['F003', 'Power Loss',
      'A supply-power problem was detected under load.',
      'Check incoming three-phase power and input fuses.'],

    ['F004', 'UnderVoltage',
      'DC bus voltage dropped below the minimum.',
      'Check incoming voltage and power interruptions.'],

    ['F005', 'OverVoltage',
      'DC bus voltage exceeded the maximum.',
      'Check line voltage, regeneration and deceleration time.'],

    ['F006', 'Motor Stalled',
      'Motor cannot accelerate or decelerate as commanded.',
      'Inspect mechanical load, acceleration and current limits.'],

    ['F007', 'Motor Overload',
      'The electronic motor overload protection tripped.',
      'Check load, output current and P033 Motor OL Current.'],

    ['F008', 'Heatsink OvrTmp',
      'The drive heatsink temperature is excessive.',
      'Check fans, airflow, heatsink fins and ambient temperature.'],
          
    ['F009', 'Control Module Overtemperature',
      'Excessive temperature inside the control module.',
      'Inspect enclosure ventilation, cooling fans, ambient temperature and accumulated debris.'],

    ['F012', 'HW OverCurrent',
      'Output current exceeded the hardware current limit.',
      'Check excessive load, motor wiring and configuration.'],

    ['F013', 'Ground Fault',
      'A ground current path was detected at the output.',
      'Isolate power and inspect motor cables and insulation.'],

    ['F015', 'Load Loss',
      'Motor torque current has remained below the configured load-loss threshold.',
      'Inspect belts, couplings and mechanical connections. Review A490 and A491.'
    ],

    ['F021', 'Output Phase Loss',
      'The drive detected a missing motor output phase.',
      'Under LOTO, inspect motor leads, terminals and winding continuity. Review A557.'
    ],

    ['F029', 'Analog In Loss',
      'A configured analog input signal was lost.',
      'Check analog signal, wiring and loss configuration.'],

    ['F033', 'Auto Restart Tries',
      'Automatic restart attempts were exhausted without successful recovery.',
      'Review fault history to identify the original fault. Inspect A541 and A542. Correct the underlying problem before manually clearing the fault.'
    ],

    ['F038', 'Phase U to Ground',
      'Ground fault detected on motor output phase U.',
      'Isolate the equipment and disconnect the motor leads from the drive before insulation testing. Inspect phase U wiring and motor insulation.'
    ],

    ['F039', 'Phase V to Ground',
      'Ground fault detected on motor output phase V.',
      'Under LOTO, inspect phase V wiring and motor insulation. Disconnect the drive before insulation resistance testing.'],

    ['F040', 'Phase W to Ground',
      'Ground fault detected on motor output phase W.',
      'Under LOTO, inspect phase W wiring and motor insulation. Disconnect the drive before insulation resistance testing.'],
      
    ['F041', 'Phase UV Short',
      'Excessive current detected between output phases U and V.',
      'Inspect isolated motor wiring and compare winding resistance. Investigate the drive power section if external wiring and motor tests pass.'
    ],

    ['F042', 'Phase UW Short',
      'Excessive current detected between output phases U and W.',
      'Inspect isolated motor wiring and compare winding resistance. Investigate the drive power section if external wiring and motor tests pass.'
    ],

    ['F043', 'Phase VW Short',
      'Excessive current detected between output phases V and W.',
      'Inspect isolated motor wiring and compare winding resistance. Investigate the drive power section if external wiring and motor tests pass.'
    ],

    ['F048', 'Parameters Defaulted',
      'Drive parameters have been returned to default values.',
      'Compare the current configuration against the approved parameter backup. Restore the validated machine configuration before operation.'
    ],

    ['F059', 'Safety Open',
      'Drive safety inputs are not both enabled.',
      'Check the approved safety circuit. Never bypass safety devices.'],

    ['F063', 'Software Overcurrent',
      'Motor current exceeded a configured shear-pin threshold for the associated time period.',
      'Inspect mechanical binding and excessive loading. Review A486 through A489.'
    ],  

    ['F064', 'Drive Overload',
      'The drive has exceeded its overload capacity.',
      'Review motor loading, acceleration time, drive sizing and operating duty cycle.'
    ], 

    ['F070', 'Power Unit',
      'Internal drive power-section malfunction detected.',
      'Inspect environmental conditions and fault history. Follow the approved diagnostic procedure before considering drive replacement.'
    ],
    
    ['F071', 'DSI Network Loss',
      'Drive control through the Modbus or DSI network was interrupted.',
      'Inspect communication cables, network configuration, termination and master-device status.'
    ],
    
    ['F072', 'Option Network Loss',
      'Communication with the external network through an option card was interrupted.',
      'Inspect the option-card network connection, adapter configuration and controller status.'
    ],

    ['F073', 'EN Net Loss',
      'Embedded EtherNet/IP communication was interrupted.',
      'Check network cables, link status and PLC connection.'],

    ['F080', 'Autotune Failure',
      'The motor autotune procedure failed or was cancelled.',
      'Verify motor nameplate parameters and motor connections. Follow the approved autotune procedure with the machine secured.'
    ], 

    ['F081', 'DSI Communication Loss',
      'Communication between the drive and its DSI or Modbus master was lost.',
      'Inspect communication wiring, master availability and serial settings. Review C125 without defeating the required communication-loss response.'
    ],
    
    ['F082', 'Option Communication Loss',
      'Internal communication between the drive and its network option card was interrupted.',
      'Inspect option-card compatibility and connections with power isolated. Review adapter diagnostics and C125.'
    ],

    ['F083', 'EtherNet/IP Communication Loss',
      'Communication between the drive and its embedded Ethernet adapter was interrupted.',
      'Inspect Ethernet diagnostics, network configuration, switch connections and adapter status. Review C125.'
    ],

    ['F091', 'Encoder Loss',
      'A required differential encoder feedback signal is missing.',
      'Inspect encoder power, connectors, feedback wiring and configuration. Review A535 and the selected speed-reference parameters.'
    ],

    ['F094', 'Function Loss',
      'The configured function-loss input is inactive.',
      'Trace the assigned input and determine why the external permissive was removed. Restore only the approved operating condition.'
    ],

    ['F100', 'Parameter Checksum',
      'Stored drive parameter data is corrupted.',
      'Preserve available configuration information. Consult the manufacturer recovery procedure for P053 and restore a validated parameter backup.'
    ],

    ['F101','External Storage',
      'A nonvolatile storage malfunction has occurred.',
      'Review configuration backups and the manufacturer recovery procedure. Investigate persistent storage faults before returning the drive to service.'
    ],

    ['F105', 'Control Connection Error',
       'The control module was disconnected while the drive was energized.',
       'Isolate power and verify DC bus discharge before inspecting module connections. Verify the drive configuration afterward.'
    ],

    ['F106', 'Incompatible Control and Power Module',
       'The PowerFlex 525 control module is incompatible with the installed power module rating.',
       'Compare control and power module catalog numbers and manufacturer compatibility information.'
    ],

    ['F107', 'Control and Power Module Recognition Error',
       'The control module cannot identify the power module.',
       'Check module compatibility and connection integrity under LOTO. Investigate possible module hardware failure.'
    ],

    ['F109', 'Control and Power Module Mismatch',
       'The control module is installed on a different drive type of power module.',
       'Verify hardware compatibility and review the manufacturer power-reset procedure for P053. Preserve the approved machine configuration.'
    ],

    ['F110', 'Keypad Membrane',
      'A keypad membrane malfunction or disconnection was detected.',
      'Inspect keypad condition. If the fault persists after approved troubleshooting, evaluate control-module replacement.'
    ],

    ['F111', 'Safety Hardware',
      'A safety enable input discrepancy or hardware malfunction was detected.',
      'Inspect the external safety controller, both STO channels and associated wiring. Never jumper or bypass an active machine safety circuit.'
    ],

    ['F114', 'Microprocessor Failure',
      'An internal processor malfunction was detected.',
      'Inspect grounding, electrical interference and environmental conditions. Follow manufacturer diagnostics for recurring failures.'
    ],

    ['F122', 'I/O Board Failure',
      'A malfunction was detected in the control or I/O section.',
      'Inspect external I/O wiring for damage or shorts under LOTO. Investigate control-module failure if the fault persists.'
    ],

    ['F125', 'Flash Update Required',
      'The installed firmware is corrupted or incompatible.',
      'Verify hardware identification and supported firmware versions. Use the approved Rockwell firmware recovery procedure.'
    ],

    ['F126', 'Nonrecoverable Error',
      'A serious internal hardware or firmware error occurred.',
      'Record the fault history and firmware revision. Follow manufacturer diagnostics and evaluate hardware replacement if necessary.'
    ],

    ['F127', 'DSI Flash Update Required',
      'The drive is operating from restricted backup firmware following a critical firmware problem.',
      'Follow the manufacturer DSI firmware recovery procedure using supported firmware and communication hardware.'
    ]

  ],

  '753': [
    ['2', 'Auxiliary Input',
      'An auxiliary input interlock is open.',
      'Check assigned digital input and machine interlocks.'],

    ['3', 'Power Loss',
      'DC bus remained below the configured power-loss level.',
      'Check incoming power and power-loss settings.'],

    ['4', 'UnderVoltage',
      'DC bus voltage is below the configured level.',
      'Check incoming power and P11 DC Bus Volts.'],

    ['5', 'OverVoltage',
      'DC bus voltage exceeded its maximum.',
      'Check line voltage, regeneration and deceleration.'],

    ['7', 'Motor Overload',
      'The electronic motor overload function operated.',
      'Check motor current, loading and motor nameplate settings.'],

    ['8', 'Heatsink OvrTemp',
      'Drive heatsink temperature exceeded its limit.',
      'Inspect fans, airflow and heatsink condition.'],

    ['12', 'HW OverCurrent',
      'Output current exceeded the hardware limit.',
      'Inspect motor load and output wiring after isolation.'],

    ['13', 'Ground Fault',
      'Excessive motor/output ground current was detected.',
      'Isolate power and inspect motor and cable insulation.'],

    ['17', 'Input Phase Loss',
      'An input-phase-loss condition was detected.',
      'Check incoming phases, fuses and drive diagnostics.']
  ]
};

function vfdFaultLibraryHTML() {
  return `
    <section id="vfdFaultLibrary" class="subpanel">

      <style>
        #vfdFaultLibrary .vfdSearchRow {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
          margin: 15px 0;
        }

        #vfdFaultLibrary select,
        #vfdFaultLibrary input {
          padding: 12px;
          background: #17344c;
          color: white;
          border: 1px solid #62849f;
          border-radius: 7px;
          min-width: 0;
        }

        #vfdFaultLibrary select {
          flex: 0 0 180px;
        }

        #vfdFaultLibrary input {
          flex: 1 1 190px;
        }

        #vfdFaultLibrary .faultHit {
          background: #102a3b;
          border: 1px solid #48667d;
          border-radius: 8px;
          padding: 14px;
          margin: 12px 0;
        }

        #vfdFaultLibrary .faultHit h4 {
          color: #9bd3ff;
          margin: 0 0 9px;
        }

        #vfdFaultLibrary .faultHit p {
          line-height: 1.5;
          margin: 8px 0;
        }

        #vfdFaultLibrary .vfdWarn {
          border-left: 3px solid #f2bc56;
          padding: 10px;
          background: #293b48;
          border-radius: 4px;
          margin-top: 14px;
        }

        #vfdFaultLibrary a {
          color: #9bd3ff;
          overflow-wrap: anywhere;
        }
      </style>

      <h3>PowerFlex Fault Library</h3>

      <p class="footNote">
        Select a drive and search by fault number,
        name or symptom.
      </p>

      <div class="vfdSearchRow">
        <select id="vfdDrive">
          <option value="525">PowerFlex 525</option>
          <option value="753">PowerFlex 753</option>
        </select>

        <input id="vfdQuery"
               type="search"
               placeholder="Example: F005, overload..."
               autocomplete="off">
      </div>

      <p class="footNote" id="vfdCount"
         aria-live="polite">
        Enter a fault code to begin searching.
      </p>

      <div id="vfdResults"></div>

      <p class="vfdWarn">
        Training reference only. Verify fault information
        against the exact drive and firmware.
        Follow LOTO procedures. VFD DC bus capacitors
        can retain hazardous voltage after power is removed.
        Do not insulation-test a motor through the drive.
      </p>

      <p class="footNote">
        Rockwell reference manuals:
        <a target="_blank" rel="noopener noreferrer"
           href="https://literature.rockwellautomation.com/idc/groups/literature/documents/du/520-du001_-en-e.pdf">
          PowerFlex 525
        </a>
        |
        <a target="_blank" rel="noopener noreferrer"
           href="https://literature.rockwellautomation.com/idc/groups/literature/documents/pm/750-pm001_-en-p.pdf">
          PowerFlex 750 Series
        </a>
      </p>

    </section>
  `;
}

function vfdFaultLibraryInit() {
  const root = document.getElementById('vfdFaultLibrary');
  if (!root) return;

  const drive = root.querySelector('#vfdDrive');
  const query = root.querySelector('#vfdQuery');
  const count = root.querySelector('#vfdCount');
  const results = root.querySelector('#vfdResults');

  function update() {
    const term = query.value.trim().toLowerCase();

    results.replaceChildren();

    if (!term) {
      count.textContent =
        'Enter a fault code or name to search.';
      return;
    }

    const matches = vfdFaultData[drive.value]
      .filter(([code, name, cause, check]) => {
        const text = [
          code, name, cause, check
        ].join(' ').toLowerCase();

        // Accept F005, 005, or 5 for the same fault.
        const numeric = term
          .replace(/^f0*/i, '')
          .replace(/^0+/, '');

        const codeNumber = String(
          Number(code.replace(/^f/i, ''))
        );

        return text.includes(term) ||
          (
            /^f?\d+$/i.test(term) &&
            numeric !== '' &&
            codeNumber === numeric
          );
      });

    count.textContent =
      `${matches.length} matching fault(s) ` +
      `for PowerFlex ${drive.value}`;

    if (!matches.length) {
      const empty = document.createElement('p');
      empty.textContent =
        'No matching entry in this starter library. ' +
        'Check the Rockwell manual linked below.';
      results.appendChild(empty);
      return;
    }

    matches.forEach(([code, name, cause, check]) => {
      const card = document.createElement('article');
      card.className = 'faultHit';

      const heading = document.createElement('h4');
      heading.textContent = `${code} — ${name}`;

      const meaning = document.createElement('p');
      meaning.textContent = `Meaning: ${cause}`;

      const action = document.createElement('p');
      action.textContent = `First checks: ${check}`;

      card.append(heading, meaning, action);
      results.appendChild(card);
    });
  }

  drive.addEventListener('change', update);
  query.addEventListener('input', update);

  update();
}
