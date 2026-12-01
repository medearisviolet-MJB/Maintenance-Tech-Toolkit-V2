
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
        check: 'Deceleration time',
        question: 'Verify the deceleration ramp is suitable for the load and machine stopping requirements.',
        issue: 'Review commanded stopping time and regenerative energy. Any change requires engineering and safety approval.'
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
      <style>
        #vfdDiagnostics .dxGrid {
          display: grid;
          grid-template-columns: repeat(
            auto-fit, minmax(min(100%, 240px), 1fr)
          );
          gap: 12px;
          margin: 15px 0;
        }

        #vfdDiagnostics .dxPanel {
          padding: 16px;
          margin: 14px 0;
          background: #102a3d;
          border: 1px solid #466781;
          border-radius: 9px;
        }

        #vfdDiagnostics label {
          display: block;
          color: #bbd0df;
          margin-bottom: 6px;
          font-size: 13px;
        }

        #vfdDiagnostics select,
        #vfdDiagnostics input {
          width: 100%;
          min-width: 0;
          padding: 11px;
          background: #17384e;
          color: #fff;
          border: 1px solid #7195ae;
          border-radius: 6px;
        }

        #vfdDiagnostics .dxButtons {
          display: flex;
          flex-wrap: wrap;
          gap: 9px;
          margin-top: 15px;
        }

        #vfdDiagnostics button {
          padding: 11px 15px;
          color: #fff;
          background: #28638e;
          border: 1px solid #79b2db;
          border-radius: 7px;
          cursor: pointer;
        }

        #vfdDiagnostics button:disabled {
          opacity: 0.4;
          cursor: not-allowed;
        }

        #vfdDiagnostics .dxQuestion {
          font-size: 16px;
          font-weight: 700;
          line-height: 1.55;
          margin: 12px 0;
        }

        #vfdDiagnostics .dxProgress {
          height: 11px;
          background: #0a1d2c;
          border-radius: 20px;
          overflow: hidden;
          margin: 12px 0;
        }

        #vfdDiagnostics .dxFill {
          height: 100%;
          width: 0%;
          background: #4bd58d;
          transition: width 0.2s;
        }

        #vfdDiagnostics .dxAdvice {
          padding: 12px;
          background: #243c4d;
          border-left: 4px solid #e9ba59;
          border-radius: 5px;
          margin-top: 13px;
          line-height: 1.5;
        }

        #vfdDiagnostics .dxFinding {
          padding: 12px;
          margin-top: 10px;
          border: 1px solid #56778c;
          border-radius: 6px;
          line-height: 1.5;
        }

        #vfdDiagnostics .dxFinding strong {
          color: #ffcf80;
        }
      </style>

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
        Follow plant LOTO and electrical safety procedures.
        VFD DC buses may retain hazardous voltage after
        power removal. Do not bypass safety circuits or
        perform live tests without an authorized procedure.
      </p>
    </section>
  `;
}

function vfdDiagnosticsInit() {
  const root = document.getElementById('vfdDiagnostics');
  if (!root || root.dataset.initialized === 'true') return;

  root.dataset.initialized = 'true';

  const el = id => root.querySelector('#' + id);

  const drive = el('dxDrive');
  const symptom = el('dxSymptom');
  const answer = el('dxAnswer');

  vfdDxScenarios.forEach((scenario, index) => {
    const option = document.createElement('option');
    option.value = String(index);
    option.textContent = scenario.name;
    symptom.appendChild(option);
  });

  let stepIndex = 0;
  let answers = [];

  function currentScenario() {
    return vfdDxScenarios[Number(symptom.value)];
  }

  function renderFindings() {
    const scenario = currentScenario();
    const findings = el('dxFindings');

    findings.replaceChildren();

    const issues = scenario.steps
      .map((step, index) => ({ ...step, index }))
      .filter(step => answers[step.index] === 'issue');

    const checked = answers.filter(
      a => a === 'pass' || a === 'issue'
    ).length;

    el('dxSummary').textContent =
      `${checked} of ${scenario.steps.length} checks completed. ` +
      `${issues.length} problem(s) recorded.`;

    if (!issues.length) {
      const message = document.createElement('p');
      message.textContent =
        'No problems recorded yet. Continue the checklist.';
      findings.appendChild(message);
      return;
    }

    issues.forEach(item => {
      const card = document.createElement('div');
      card.className = 'dxFinding';

      const title = document.createElement('strong');
      title.textContent =
        `Check ${item.index + 1}: ${item.check}`;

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

    el('dxFill').style.width =
      `${((stepIndex + 1) / steps.length) * 100}%`;

    el('dxCheck').textContent = current.check;
    el('dxQuestion').textContent = current.question;

    answer.value = answers[stepIndex] || 'unchecked';

    if (answer.value === 'issue') {
      el('dxAdvice').textContent =
        `Problem found — ${current.issue}`;
    } else if (answer.value === 'pass') {
      el('dxAdvice').textContent =
        'Condition verified. Continue to the next check.';
    } else {
      el('dxAdvice').textContent =
        'Inspect the condition and select the result. ' +
        'Use Not Checked if it cannot be verified safely.';
    }

    el('dxPrevious').disabled = stepIndex === 0;
    el('dxNext').disabled = stepIndex === steps.length - 1;

    el('dxModelNote').textContent =
      drive.value === '525'
        ? 'PowerFlex 525: For start problems, check ' +
          'the configured start source (P046/P048/P050), ' +
          'the active control source, and the applicable ' +
          'digital input and STO status.'
        : 'PowerFlex 753: Check the active control ' +
          'and speed reference sources, status, fault ' +
          'history, and module/adapter diagnostics. ' +
          'Use the 750-Series manual for the exact configuration.';

    renderFindings();
  }

  // Record the finding for the active check.
  answer.addEventListener('change', () => {
    answers[stepIndex] = answer.value;
    render();
  });

  // Next diagnostic check.
  el('dxNext').addEventListener('click', () => {
    const length = currentScenario().steps.length;
    stepIndex = Math.min(stepIndex + 1, length - 1);
    render();
  });

  // Previous diagnostic check.
  el('dxPrevious').addEventListener('click', () => {
    stepIndex = Math.max(0, stepIndex - 1);
    render();
  });

  // New symptom starts a fresh checklist.
  symptom.addEventListener('change', () => {
    stepIndex = 0;
    answers = [];
    render();
  });

  // Drive model changes the model-specific note.
  drive.addEventListener('change', render);

  // Clear recorded results.
  el('dxReset').addEventListener('click', () => {
    stepIndex = 0;
    answers = [];
    render();
  });

  symptom.value = '0';
  render();
}
