
'use strict';

// MTT V2 — Schematic Reading / Three-Wire Motor Starter
// Virtual training circuit, not machine control.

function referenceSchematicHTML() {
  const phasePaths = [130, 270, 410].map((x, i) => `
    <text x="${x}" y="22" text-anchor="middle">L${i + 1}</text>

    <line class="scWire scLive"
          x1="${x}" y1="30" x2="${x}" y2="69"/>

    <circle cx="${x}" cy="73" r="4"
            class="scTerminal"/>

    <line id="scQ1Bridge${i}" class="scWire"
          x1="${x}" y1="77" x2="${x}" y2="105"/>

    <circle cx="${x}" cy="109" r="4"
            class="scTerminal"/>

    <line id="scPowerBeforeKM${i}" class="scWire"
          x1="${x}" y1="113" x2="${x}" y2="179"/>

    <rect x="${x - 13}" y="125"
          width="26" height="24" rx="3"
          class="scComponent"/>

    <text x="${x + 21}" y="142"
          font-size="11">F${i + 1}</text>

    <circle cx="${x}" cy="182" r="3"
            class="scTerminal"/>

    <line id="scKMBridge${i}" class="scWire"
          x1="${x}" y1="186" x2="${x}" y2="210"/>

    <circle cx="${x}" cy="214" r="3"
            class="scTerminal"/>

    <line id="scPowerToMotor${i}" class="scWire"
          x1="${x}" y1="218" x2="${x}" y2="270"/>

    <rect x="${x - 13}" y="231"
          width="26" height="20" rx="3"
          class="scComponent"/>
  `).join('');

  return `
    <section id="referenceSchematic" class="subpanel">

    <h3>Schematic Reading — Three-Wire Motor Starter</h3>

      <p class="footNote">
        Interactive 120 VAC control rung and
        separate illustrative three-phase power circuit.
        No actual equipment is controlled.
      </p>

      <details>
        <summary>Interactive Start / Stop & Seal-In Circuit</summary>

        <div class="scButtons">
          <button id="scStart" type="button">
            START (NO)
          </button>

          <button id="scStop" type="button">
            STOP (NC)
          </button>

          <button id="scOLToggle" type="button">
            TRIP OVERLOAD
          </button>

          <button id="scFuseToggle" type="button">
            OPEN FU1 (FAULT)
          </button>

          <button id="scCtrlToggle" type="button">
            TURN CONTROL POWER OFF
          </button>

          <button id="scQ1Toggle" type="button">
            OPEN Q1 DISCONNECT
          </button>

          <button id="scCoilToggle" type="button">
            OPEN KM1 COIL (FAULT)
          </button>

          <button id="scReset" type="button">
            RESET TRAINER
          </button>
        </div>

        <div class="scGrid">
          <div class="scStat">
            <small>KM1 COIL</small>
            <strong id="scCoilStatus">OFF</strong>
          </div>

          <div class="scStat">
            <small>KM1 AUX 13–14</small>
            <strong id="scAuxStatus">OPEN</strong>
          </div>

          <div class="scStat">
            <small>OL 95–96</small>
            <strong id="scOLStatus">CLOSED</strong>
          </div>

          <div class="scStat">
            <small>MOTOR POWER PATH</small>
            <strong id="scMotorStatus">OFF</strong>
          </div>
        </div>

        <h4>Control Circuit — 120 VAC (illustrative)</h4>

        <div class="scDrawing">
          <svg viewBox="0 0 660 240"
               role="img"
               aria-label="Control circuit with fuse, stop, overload, parallel start and auxiliary contacts, and contactor coil">

            <text x="18" y="35">L</text>
            <text x="625" y="35">N</text>

            <line id="scCSource" class="scWire"
                  x1="23" y1="68" x2="89" y2="68"/>

            <rect class="scComponent"
                  x="90" y="55" width="38"
                  height="26" rx="3"/>

            <line id="scCFuse" class="scWire"
                  x1="96" y1="68" x2="122" y2="68"/>

            <text x="95" y="105">FU1</text>

            <line id="scCAfterFuse" class="scWire"
                  x1="128" y1="68" x2="174" y2="68"/>

            <line class="scWire"
                  x1="175" y1="52" x2="175" y2="84"/>

            <line class="scWire"
                  x1="203" y1="52" x2="203" y2="84"/>

            <line id="scCStop" class="scWire"
                  x1="175" y1="78" x2="203" y2="58"/>

            <text x="188" y="44" text-anchor="middle">
              STOP NC
            </text>

            <line id="scCAfterStop" class="scWire"
                  x1="204" y1="68" x2="255" y2="68"/>

            <line class="scWire"
                  x1="256" y1="52" x2="256" y2="84"/>

            <line class="scWire"
                  x1="284" y1="52" x2="284" y2="84"/>

            <line id="scCOL" class="scWire"
                  x1="256" y1="78" x2="284" y2="58"/>

            <text x="270" y="44" text-anchor="middle">
              OL NC
            </text>

            <text x="270" y="106" text-anchor="middle">
              95–96
            </text>

            <line id="scCAfterOL" class="scWire"
                  x1="285" y1="68" x2="350" y2="68"/>

            <line id="scCStartLeft" class="scWire"
                  x1="350" y1="68" x2="400" y2="68"/>

            <line class="scWire"
                  x1="400" y1="52" x2="400" y2="84"/>

            <line class="scWire"
                  x1="430" y1="52" x2="430" y2="84"/>

            <text x="415" y="44" text-anchor="middle">
              START NO
            </text>

            <line id="scCStartRight" class="scWire"
                  x1="430" y1="68" x2="480" y2="68"/>

            <line id="scCBranchLeft" class="scWire"
                  x1="350" y1="68" x2="350" y2="152"/>

            <line id="scCAuxLeft" class="scWire"
                  x1="350" y1="152" x2="400" y2="152"/>

            <line class="scWire"
                  x1="400" y1="136" x2="400" y2="168"/>

            <line class="scWire"
                  x1="430" y1="136" x2="430" y2="168"/>

            <line id="scCAuxContact" class="scWire"
                  x1="400" y1="152" x2="430" y2="152"/>

            <line id="scCAuxRight" class="scWire"
                  x1="430" y1="152" x2="480" y2="152"/>

            <line id="scCBranchRight" class="scWire"
                  x1="480" y1="152" x2="480" y2="68"/>

            <text x="415" y="192" text-anchor="middle">
              KM1 NO 13–14
            </text>

            <line id="scCToCoil" class="scWire"
                  x1="480" y1="68" x2="499" y2="68"/>

            <ellipse id="scCCoil" class="scComponent"
                     cx="531" cy="68" rx="31" ry="24"/>

            <text x="531" y="73" text-anchor="middle">
              KM1
            </text>

            <line id="scCReturn" class="scWire"
                  x1="563" y1="68" x2="628" y2="68"/>

            <text x="328" y="226" text-anchor="middle">
              Green = energized / active path
            </text>
          </svg>
        </div>

        <h4>Three-Phase Motor Power Circuit</h4>

        <div class="scDrawing">
          <svg viewBox="0 0 540 336"
               role="img"
               aria-label="Three phase supply through Q1, fuses, KM1, overload and motor">

            <text x="20" y="96">Q1</text>
            <text x="20" y="143">F1–F3</text>
            <text x="20" y="198">KM1</text>
            <text x="20" y="243">OL</text>

            ${phasePaths}

            <rect x="84" y="272"
                  width="372" height="48"
                  rx="9" class="scComponent"/>

            <text x="270" y="300" text-anchor="middle">
              M1 — THREE-PHASE MOTOR
            </text>
          </svg>
        </div>

        <p class="scLegend">
          On a phone, swipe the schematics sideways
          to trace each component.
        </p>

        <p class="scLegend">
          Green shows modeled energized portions
          of the diagrams. Gray paths may still
          be hazardous in real equipment. The
          separate control source can remain
          energized even when Q1 is open.
        </p>

        <p id="scMessage" class="scNote"
           aria-live="polite">
          Ready. Press START.
        </p>
      </details>

      <details>
        <summary>Trace the Circuit — Virtual Test Points</summary>

        <label for="scProbe">
          Choose a schematic point
        </label>

        <select id="scProbe">
          <option value="source">Control L supply</option>
          <option value="fuse">After FU1</option>
          <option value="stop">After STOP NC</option>
          <option value="overload">After OL 95–96</option>
          <option value="coil">KM1 coil A1 (to N)</option>
          <option value="q1">Motor feed after Q1</option>
          <option value="motor">
            Motor line terminals after KM1
          </option>
        </select>

        <p id="scProbeResult"
           class="scNote"
           aria-live="polite"></p>

        <p class="footNote">
          These are simulated steady-state logic conditions
          with START and STOP released.

          They are not actual voltage or current readings.

          Green identifies modeled active circuit paths,
          not necessarily voltage relative to ground.

          An open component may have voltage across its
          terminals even when no current flows.

          Actual measurements depend on the meter reference,
          circuit condition and supply configuration.
        </p>
      </details>

      <details>
        <summary>Schematic Reading — Field Guide</summary>

        <ol>
          <li>
            <b>Separate power from control:</b>
            Trace the three-phase supply to M1 and
            the control circuit to KM1.
          </li>

          <li>
            <b>Read normal contact states:</b>
            STOP and OL are NC. START and the
            KM1 auxiliary seal-in contact are NO.
          </li>

          <li>
            <b>Find the seal-in branch:</b>
            KM1 auxiliary 13–14 is connected
            in parallel with START.
          </li>

          <li>
            <b>Check loss-of-run conditions:</b>
            STOP, overload trip, control fuse,
            and control-power failure can
            interrupt the coil circuit.
          </li>

          <li>
            <b>Separate control and motor power:</b>
            An energized contactor coil does not
            prove motor supply is available.
          </li>

          <li>
            <b>Understand overload operation:</b>
            Motor-current sensing elements detect
            an overload; the NC trip contact
            95–96 interrupts the coil circuit.
          </li>
        </ol>
      </details>

      <details>
        <summary>Motor Control Knowledge Check</summary>

        <div id="scQuiz"></div>

        <button id="scGrade" type="button">
          CHECK ANSWERS
        </button>

        <p id="scScore" aria-live="polite">
          Answer all four questions.
        </p>
      </details>

    <p class="scNote">
       <strong>Safety:</strong>

       Training model only. This is an ordinary
       motor-control circuit, not a safety-rated
       control system.

       A STOP button or dropped contactor is not
       an energy-isolating device.

       Opening Q1 does not isolate the independent
       control supply. Incoming disconnect terminals
       may also remain energized.

       Restoring motor power while KM1 remains closed
       may cause unexpected motor operation.

       Follow approved lockout/tagout procedures,
       isolate all hazardous energy sources and verify
       absence of voltage before servicing equipment.

       Never use this simulation to establish an
       electrically safe work condition.
     </p>

    </section>
  `;
}

function referenceSchematicInit() {
  const root = document.getElementById(
    'referenceSchematic'
  );

  if (!root || root.dataset.ready === '1') return;

  root.dataset.ready = '1';

  const el = id => root.querySelector('#' + id);

  const s = {
    controlOn: true,
    q1Closed: true,
    fuseOkay: true,
    overloadTripped: false,
    coilOkay: true,
    km1: false,
    note: 'Ready. Press START to energize KM1.'
  };

  const canEnergize = () =>
    s.controlOn &&
    s.fuseOkay &&
    !s.overloadTripped &&
    s.coilOkay;

  function drop(note) {
    s.km1 = false;
    s.note = note;
  }

  function paint(id, energized) {
    const node = el(id);

    if (node) {
      node.classList.toggle(
        'scLive',
        Boolean(energized)
      );
    }
  }

  function update() {
    // STOP is shown in its released, NC state.

    if (!canEnergize() && s.km1) {
      s.km1 = false;
    }

    const source = s.controlOn;
    const afterFuse = source && s.fuseOkay;

    const afterOL =
      afterFuse && !s.overloadTripped;

    const coilOn =
      s.km1 && canEnergize();

    const motorOn =
      coilOn && s.q1Closed;

    paint('scCSource', source);
    paint('scCFuse', afterFuse);
    paint('scCAfterFuse', afterFuse);

    paint('scCStop', afterFuse);
    paint('scCAfterStop', afterFuse);

    paint('scCOL', afterOL);
    paint('scCAfterOL', afterOL);

    paint('scCStartLeft', afterOL);
    paint('scCStartRight', coilOn);

    paint('scCBranchLeft', afterOL);
    paint('scCAuxLeft', afterOL);

    paint('scCAuxContact', coilOn);
    paint('scCAuxRight', coilOn);
    paint('scCBranchRight', coilOn);

    paint('scCToCoil', coilOn);
    paint('scCCoil', coilOn);
    paint('scCReturn', coilOn);

    el('scCFuse').style.opacity =
      s.fuseOkay ? '1' : '0.15';

    el('scCAuxContact').style.opacity =
      coilOn ? '1' : '0.12';

    el('scCOL').style.opacity =
      s.overloadTripped ? '0.12' : '1';

    for (let i = 0; i < 3; i++) {
      paint(
        'scQ1Bridge' + i,
        s.q1Closed
      );

      paint(
        'scPowerBeforeKM' + i,
        s.q1Closed
      );

      paint(
        'scKMBridge' + i,
        motorOn
      );

      paint(
        'scPowerToMotor' + i,
        motorOn
      );

      el('scQ1Bridge' + i).style.opacity =
        s.q1Closed ? '1' : '0.12';

      el('scKMBridge' + i).style.opacity =
        coilOn ? '1' : '0.12';
    }

    el('scCoilStatus').textContent =
      coilOn ? 'ON' : 'OFF';

    el('scAuxStatus').textContent =
      coilOn ? 'CLOSED' : 'OPEN';

    el('scOLStatus').textContent =
      s.overloadTripped
        ? 'TRIPPED/OPEN'
        : 'CLOSED';

    el('scMotorStatus').textContent =
      motorOn ? 'ENERGIZED' : 'NOT FED';

    el('scMessage').textContent = s.note;

    el('scCtrlToggle').textContent =
      s.controlOn
        ? 'TURN CONTROL POWER OFF'
        : 'TURN CONTROL POWER ON';

    el('scQ1Toggle').textContent =
      s.q1Closed
        ? 'OPEN Q1 DISCONNECT'
        : 'CLOSE Q1 DISCONNECT';

    el('scFuseToggle').textContent =
      s.fuseOkay
        ? 'OPEN FU1 (FAULT)'
        : 'RESTORE FU1 (SIMULATED)';

    el('scOLToggle').textContent =
      s.overloadTripped
        ? 'RESET OVERLOAD'
        : 'TRIP OVERLOAD';

    el('scCoilToggle').textContent =
      s.coilOkay
        ? 'OPEN KM1 COIL (FAULT)'
        : 'RESTORE KM1 COIL (SIMULATED)';

    const locations = {
      source: [
        s.controlOn,
        'Control L supply'
      ],

      fuse: [
        afterFuse,
        'After control fuse FU1'
      ],

      stop: [
        afterFuse,
        'After released NC STOP'
      ],

      overload: [
        afterOL,
        'After overload auxiliary 95–96'
      ],

      coil: [
        coilOn,
        'KM1 coil A1 relative to N'
      ],

      q1: [
        s.q1Closed,
        'Three-phase feed after Q1'
      ],

      motor: [
        motorOn,
        'Motor terminals after KM1'
      ]
    };

    const [live, point] =
      locations[el('scProbe').value];

    el('scProbeResult').textContent =
      `${point}: ` +
      (live
        ? 'ENERGIZED in model.'
        : 'NOT ENERGIZED in model.') +
      ' Real equipment must be tested using ' +
      'approved electrical safety procedures.';
  }

  // START: momentary press, then seal-in through KM1.
  el('scStart').addEventListener('click', () => {
    if (canEnergize()) {
      s.km1 = true;

      s.note =
        'START was momentarily closed. ' +
        'KM1 energized; auxiliary 13–14 now ' +
        'provides the holding path.';
    } else {
      s.km1 = false;

      s.note =
        'START cannot energize KM1. Trace ' +
        'control power, FU1, OL 95–96 and coil.';
    }

    update();
  });

  // STOP: opens the momentary NC stop path.
  el('scStop').addEventListener('click', () => {
    drop(
      'STOP momentarily opened the NC circuit. ' +
      'KM1 dropped out and the seal-in opened. ' +
      'A new START is required.'
    );

    update();
  });

  // Simulated overload
  el('scOLToggle').addEventListener('click', () => {
    s.overloadTripped = !s.overloadTripped;

    if (s.overloadTripped) {
      drop(
        'Overload tripped: contact 95–96 opened, ' +
        'de-energizing KM1.'
      );
    } else {
      s.note =
        'Overload reset in simulation. ' +
        'KM1 remains OFF until START is pressed.';
    }

    update();
  });

  // Simulated control fuse
  el('scFuseToggle').addEventListener('click', () => {
    s.fuseOkay = !s.fuseOkay;

    if (!s.fuseOkay) {
      drop(
        'FU1 is open: downstream control voltage ' +
        'is lost, and KM1 drops out.'
      );
    } else {
      s.note =
        'FU1 restored in simulation. ' +
        'Press START again. Investigate real ' +
        'fuse failures under approved isolation.';
    }

    update();
  });

  // Independent control supply
  el('scCtrlToggle').addEventListener('click', () => {
    s.controlOn = !s.controlOn;

    if (!s.controlOn) {
      drop(
        'Control supply OFF. KM1 dropped out. ' +
        'Three-phase supply may still be live ' +
        'upstream of the contactor.'
      );
    } else {
      s.note =
        'Control supply restored. The starter ' +
        'will not restart until START is pressed.';
    }

    update();
  });

  // Motor disconnect, separate from control supply
  // Motor disconnect — independent control supply

  el('scQ1Toggle').addEventListener('click', () => {

    s.q1Closed = !s.q1Closed;

    if (!s.q1Closed) {

      s.note =
        'Q1 opened. Motor feed interrupted, but ' +
        'independent control power remains available. ' +
        (s.km1
          ? 'WARNING: KM1 remains closed. Closing Q1 ' +
          'will immediately restore motor power.'
          : 'KM1 is currently OFF.');

    } else {

      s.note = s.km1
        ? 'WARNING: Q1 closed while KM1 remained ' +
        'energized. Motor power restored without ' +
        'another START command.'
        : 'Q1 closed. Motor supply is available, ' +
        'but KM1 remains OFF until START is pressed.';

    }

    update();

  });

  // Simulated open coil fault
  el('scCoilToggle').addEventListener('click', () => {
    s.coilOkay = !s.coilOkay;

    if (!s.coilOkay) {
      drop(
        'KM1 coil circuit opened: contactor dropped out. ' +
        'An open coil may still have voltage across A1/A2 ' +
        'while START is held. Voltage alone does not prove ' +
        'coil continuity or operation.'
      );
    } else {
      s.note =
        'Coil restored in simulation. ' +
        'Press START to energize KM1.';
    }

    update();
  });

  // Restore initial simulation conditions
  el('scReset').addEventListener('click', () => {
    Object.assign(s, {
      controlOn: true,
      q1Closed: true,
      fuseOkay: true,
      overloadTripped: false,
      coilOkay: true,
      km1: false,
      note:
        'Trainer reset. Press START to ' +
        'trace the seal-in circuit.'
    });

    update();
  });

  el('scProbe').addEventListener('change', update);

  // Knowledge check
  const questions = [
    [
      'Which contact holds KM1 after START is released?',
      [
        'STOP NC',
        'KM1 auxiliary 13–14',
        'OL sensing elements'
      ],
      1
    ],
    [
      'What happens when OL 95–96 opens?',
      [
        'KM1 coil drops out',
        'KM1 latches on',
        'Q1 automatically opens'
      ],
      0
    ],
    [
      'Can control voltage remain with Q1 open in this example?',
      [
        'No',
        'Yes, the control supply is separate'
      ],
      1
    ],
    [
      'After loss and restoration of control power, with START released, will KM1 automatically re-energize in this circuit?',
      [
        'Yes',
        'No'
      ],
      1
    ]
  ];

  const quizRoot = el('scQuiz');

  questions.forEach(([question, choices], i) => {
    const row = document.createElement('div');
    row.className = 'scQuizItem';

    const prompt = document.createElement('p');
    prompt.textContent = `${i + 1}. ${question}`;

    const select = document.createElement('select');
    select.dataset.question = String(i);

    const placeholder = document.createElement('option');
    placeholder.value = '';
    placeholder.textContent = 'Choose an answer';
    select.appendChild(placeholder);

    choices.forEach((answer, j) => {
      const option = document.createElement('option');
      option.value = String(j);
      option.textContent = answer;
      select.appendChild(option);
    });

    row.append(prompt, select);
    quizRoot.appendChild(row);
  });

  el('scGrade').addEventListener('click', () => {
    const answers = [
      ...root.querySelectorAll('#scQuiz select')
    ];

    if (answers.some(a => a.value === '')) {
      el('scScore').textContent =
        'Complete all four questions first.';
      return;
    }

    const score = answers.filter(
      (a, i) =>
        Number(a.value) === questions[i][2]
    ).length;

    el('scScore').textContent =
      `${score} of ${questions.length} correct.`;
  });

  update();
}
