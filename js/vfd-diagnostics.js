
'use strict';

// MTT V2 — Interactive VFD Drive Diagnostics

const vfdDxScenarios = [
  {
    name: 'Motor Will Not Start',
    steps: [
      {
        check: 'Drive status',
        question: 'Verify the drive is powered, ready, and has no active fault.',
        issue: 'Record the displayed fault or inhibit condition. Use the PowerFlex Fault Library before attempting a restart.'
      },
      {
        check: 'Safety and stop permissives',
        question: 'Verify the approved safety, stop, and machine permissive conditions are satisfied.',
        issue: 'Trace the open permissive using the electrical drawings. Never jumper or bypass safety circuits.'
      },
      {
        check: 'Run command',
        question: 'Confirm the drive receives its intended start/run command from the configured source.',
        issue: 'Investigate the PLC output, communication command, terminal wiring, and drive Start Source configuration.'
      },
      {
        check: 'Speed reference',
        question: 'Verify the active speed reference is valid and commands a nonzero speed.',
        issue: 'Check analog input scaling, network reference, presets, and active speed-source selection.'
      },
      {
        check: 'Motor and load',
        question: 'Confirm the motor circuit and driven equipment are in a suitable condition to operate.',
        issue: 'Use approved isolation procedures to investigate motor wiring, mechanical binding, or other equipment faults.'
      }
    ]
  },
  {
    name: 'Drive Trips on Acceleration',
    steps: [
      {
        check: 'Recorded fault',
        question: 'Identify the exact fault code and capture the operating conditions when it occurred.',
        issue: 'Read the fault history and identify whether the trip involves overcurrent, stall, overload, or another condition.'
      },
      {
        check: 'Mechanical load',
        question: 'Verify the conveyor, gearbox, or connected machine is not jammed or overloaded.',
        issue: 'Investigate mechanical resistance or binding under an approved energy-isolation procedure.'
      },
      {
        check: 'Acceleration profile',
        question: 'Verify the acceleration time and commanded ramp are appropriate for the application.',
        issue: 'Review acceleration time, load demand, and current limit settings against the machine requirements.'
      },
      {
        check: 'Motor configuration',
        question: 'Verify motor nameplate data and drive motor-control settings are correct.',
        issue: 'Review voltage, frequency, motor current, motor-control mode, and commissioning records.'
      },
      {
        check: 'Motor output circuit',
        question: 'Verify the motor cables and connections have no documented electrical defects.',
        issue: 'Inspect the motor and wiring using the approved de-energized test procedure. Disconnect the drive before applicable insulation testing.'
      }
    ]
  },
  {
    name: 'Drive Trips on Deceleration',
    steps: [
      {
        check: 'Fault history',
        question: 'Determine whether the recorded trip indicates DC bus overvoltage.',
        issue: 'Review the actual fault, bus-voltage trend, and drive event history rather than assuming regeneration.'
      },
      {
        check: 'Regenerative load',
        question: 'Verify the regenerative energy produced by the load is within the approved braking system capacity.',
        issue: 'Investigate overhauling loads, inertia, DC bus voltage and the machine braking design. Do not alter braking parameters without approval.'
      },
      {
        check: 'Regenerative load',
        question: 'Determine whether the driven load can back-drive the motor during deceleration.',
        issue: 'Investigate overhauling loads, inertia, and the machine braking design.'
      },
      {
        check: 'Braking equipment',
        question: 'Verify installed braking components and drive configuration match the approved design.',
        issue: 'Inspect braking hardware and diagnostics only under the prescribed isolation and discharge procedure.'
      }
    ]
  },
  {
    name: 'Motor Runs at Wrong Speed',
    steps: [
      {
        check: 'Reference versus output',
        question: 'Compare the commanded speed, active drive reference, and actual drive output frequency.',
        issue: 'Determine where the commanded speed differs from the drive response.'
      },
      {
        check: 'Reference source',
        question: 'Verify the correct analog, keypad, preset, or network speed reference is selected.',
        issue: 'Review source selection, input scaling, and reference ownership.'
      },
      {
        check: 'Speed limits',
        question: 'Verify minimum frequency, maximum frequency, and speed limits match the approved settings.',
        issue: 'Check configured frequency limits and preset speed selections.'
      },
      {
        check: 'Motor feedback',
        question: 'Verify motor nameplate settings, feedback configuration, and mechanical speed relationships.',
        issue: 'Investigate motor slip, encoder configuration where fitted, gearing, and mechanical load.'
      }
    ]
  },
  {
    name: 'Drive Communication Loss',
    steps: [
      {
        check: 'Drive connection status',
        question: 'Check the drive and communication adapter status indicators and event history.',
        issue: 'Identify the reported network fault and whether the drive or adapter lost its connection.'
      },
      {
        check: 'Network path',
        question: 'Verify the intended switch, cable, port, and network connection are functioning.',
        issue: 'Inspect the affected network path and switch diagnostics under approved procedures.'
      },
      {
        check: 'IP configuration',
        question: 'Verify device addressing, subnet, and relevant network configuration are correct.',
        issue: 'Investigate address conflicts, incorrect addressing, or network segmentation.'
      },
      {
        check: 'PLC connection',
        question: 'Verify the PLC recognizes the correct drive and reports a healthy I/O connection.',
        issue: 'Examine controller I/O connection faults, drive configuration, and communication parameters.'
      }
    ]
  },
  {
    name: 'Motor Starts Then Stops',
    steps: [
      {
        check: 'Fault and alarm history',
        question: 'Verify whether the drive records a fault, alarm, or stop event when the motor stops.',
        issue: 'Capture the actual drive event and its timing before clearing fault history.'
      },
      {
        check: 'Run command continuity',
        question: 'Verify the intended Run command remains active until the requested stop.',
        issue: 'Trace PLC logic, stop commands, sequence transitions, and communication status.'
      },
      {
        check: 'Permissive continuity',
        question: 'Verify the approved safety and operating permissives remain satisfied.',
        issue: 'Investigate the changing feedback or permissive without defeating protective functions.'
      },
      {
        check: 'Motor and load',
        question: 'Verify overload, current, temperature, and mechanical load conditions are acceptable.',
        issue: 'Investigate motor overload, drive current limit, or intermittent mechanical problems.'
      }
    ]
  }
];

function vfdDiagnosticsHTML() {
  return `
    <section id="vfdDiagnostics" class="subpanel">


      <h3>Interactive VFD Drive Diagnostics</h3>
      <p class="footNote">
        Select a PowerFlex drive, choose an observed symptom,
        and record your diagnostic findings.
      </p>

      <div class="dxGrid">
        <div>
          <label for="dxDrive">Drive Model</label>
          <select id="dxDrive">
            <option value="525">PowerFlex 525</option>
            <option value="753">PowerFlex 753</option>
          </select>
        </div>

        <div>
          <label for="dxSymptom">Observed Symptom</label>
          <select id="dxSymptom"></select>
        </div>
      </div>

      <div class="dxPanel">
        <h3 id="dxTitle">Diagnostic Procedure</h3>
        <p id="dxStepLabel" class="footNote"></p>

        <div class="dxProgress">
          <div id="dxFill" class="dxFill"></div>
        </div>

        <h4 id="dxCheck"></h4>
        <p id="dxQuestion" class="dxQuestion"></p>

        <label for="dxAnswer">Inspection Result</label>
        <select id="dxAnswer">
          <option value="unchecked">Not Checked</option>
          <option value="pass">Condition Verified / OK</option>
          <option value="issue">Problem Found</option>
        </select>

        <div id="dxAdvice" class="dxAdvice"
             aria-live="polite"></div>

        <div class="dxButtons">
          <button id="dxPrevious" type="button">
            PREVIOUS
          </button>

          <button id="dxNext" type="button">
            NEXT STEP
          </button>

          <button id="dxReset" type="button">
            RESET CHECKLIST
          </button>
        </div>
      </div>

      <div class="dxPanel">
        <h3>Diagnostic Findings</h3>
        <p id="dxSummary" class="footNote"
           aria-live="polite"></p>
        <div id="dxFindings"></div>
      </div>

      <div class="dxPanel">
        <h4>Drive-Specific Reference</h4>
        <p id="dxModelNote" class="footNote"></p>
      </div>

       <p class="footNote">
        Training and troubleshooting reference only.
        Follow facility LOTO and manufacturer-specific discharge
        and voltage verification procedures. STO and STOP do not
        establish electrical isolation. Disconnect the motor circuit
        from the drive before insulation resistance testing.
        Energized testing requires qualified personnel, justification,
        appropriate PPE and approved procedures. Never bypass safety
        circuits or defeat protective functions. Completed checklists
        do not authorize equipment restart.
       </p>
    </section>
  `;
}

function vfdDiagnosticsInit() {
  const root = document.getElementById('vfdDiagnostics');
  if (!root || root.dataset.initialized === 'true') return;

  const el = id => root.querySelector('#' + id);
  const drive = el('dxDrive');
  const symptom = el('dxSymptom');
  const answer = el('dxAnswer');

  symptom.replaceChildren();
  vfdDxScenarios.forEach((scenario, index) => {
    const option = document.createElement('option');
    option.value = String(index);
    option.textContent = scenario.name;
    symptom.appendChild(option);
  });

  let stepIndex = 0;
  let answers = [];
  const currentScenario = () => vfdDxScenarios[Number(symptom.value)];

  function renderFindings() {
    const steps = currentScenario().steps;
    const findings = el('dxFindings');
    const issues = steps.map((step, index) => ({ ...step, index }))
      .filter(step => answers[step.index] === 'issue');
    const checked = answers.filter(a => a === 'pass' || a === 'issue').length;
    const complete = checked === steps.length;

    findings.replaceChildren();
    el('dxFill').style.width = `${checked / steps.length * 100}%`;
    el('dxSummary').textContent =
      `${checked} of ${steps.length} checks completed. ${issues.length} problem(s) recorded.`;

    if (!issues.length) {
      const message = document.createElement('p');
      message.textContent = complete
        ? 'All checks recorded. No problems reported. If the symptom persists, continue troubleshooting.'
        : 'No problems recorded yet. Continue the checklist.';
      findings.appendChild(message);
      return;
    }

    issues.forEach(item => {
      const card = document.createElement('div');
      card.className = 'dxFinding';

      const title = document.createElement('strong');
      title.textContent = `Check ${item.index + 1}: ${item.check}`;

      const detail = document.createElement('p');
      detail.textContent = item.issue;

      card.append(title, detail);
      findings.appendChild(card);
    });
  }

  function render() {
    const scenario = currentScenario();
    const steps = scenario.steps;
    const current = steps[stepIndex];

    el('dxTitle').textContent = scenario.name;
    el('dxStepLabel').textContent =
      `Diagnostic check ${stepIndex + 1} of ${steps.length}`;

    el('dxCheck').textContent = current.check;
    el('dxQuestion').textContent = current.question;
    answer.value = answers[stepIndex] || 'unchecked';

    el('dxAdvice').textContent = answer.value === 'issue'
      ? `Recommended corrective action: ${current.issue}`
      : answer.value === 'pass'
        ? 'Condition verified. Continue to the next diagnostic check.'
        : `Troubleshooting suggestion: ${current.issue}`;

    el('dxPrevious').disabled = stepIndex === 0;
    el('dxNext').disabled = stepIndex === steps.length - 1;

    el('dxModelNote').textContent = drive.value === '525'
      ? 'PowerFlex 525: Review start sources P046/P048/P050, speed references P047/P049/P051, active source selection, digital inputs and STO status. Verify against the drive manual.'
      : 'PowerFlex 753: Review active command and reference sources, start inhibits, fault history, and port/module diagnostics. Use the 750-Series manual for the exact configuration.';

    renderFindings();
  }

  function resetChecklist() {
    stepIndex = 0;
    answers = [];
    render();
  }

  // Record diagnostic findings.
  answer.addEventListener('change', () => {
    answers[stepIndex] = answer.value;
    render();
  });

  // Diagnostic navigation.
  el('dxNext').addEventListener('click', () => {
    stepIndex = Math.min(stepIndex + 1, currentScenario().steps.length - 1);
    render();
  });

  el('dxPrevious').addEventListener('click', () => {
    stepIndex = Math.max(0, stepIndex - 1);
    render();
  });

  // Start a fresh checklist when equipment or symptom changes.
  symptom.addEventListener('change', resetChecklist);
  drive.addEventListener('change', resetChecklist);
  el('dxReset').addEventListener('click', resetChecklist);

  symptom.value = '0';
  root.dataset.initialized = 'true';
  render();
}