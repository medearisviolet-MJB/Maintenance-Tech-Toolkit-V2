
'use strict';

// MTT V2 — Maintenance / Pneumatics
// Educational virtual system; not actual pneumatic control.

function maintenancePneumaticsHTML() {
  return `
    <section id="mtPneumatics" class="subpanel">
      <style>
        #mtPneumatics details {
          margin: 12px 0;
          padding: 5px 14px 15px;
          border: 1px solid #486b83;
          border-radius: 10px;
          background: #112b3e;
        }

        #mtPneumatics summary {
          padding: 13px 0;
          cursor: pointer;
          color: #9bd3ff;
          font-weight: 700;
        }

        #mtPneumatics .pnGrid {
          display: grid;
          grid-template-columns:
            repeat(auto-fit, minmax(min(100%,160px),1fr));
          gap: 10px;
          margin: 12px 0;
        }

        #mtPneumatics label {
          display: grid;
          gap: 6px;
          color: #c6dae9;
          font-size: 13px;
        }

        #mtPneumatics input,
        #mtPneumatics select {
          width: 100%;
          min-width: 0;
          padding: 10px;
          color: #fff;
          background: #19394e;
          border: 1px solid #7799b0;
          border-radius: 6px;
        }

        #mtPneumatics button {
          padding: 10px 13px;
          border: 1px solid #8dbfe2;
          border-radius: 7px;
          background: #28638e;
          color: #fff;
          cursor: pointer;
        }

        #mtPneumatics .pnButtons {
          display: flex;
          flex-wrap: wrap;
          gap: 9px;
          margin: 13px 0;
        }

        #mtPneumatics .pnRead {
          background: #0a2535;
          border: 1px solid #38576d;
          border-radius: 7px;
          padding: 11px;
        }

        #mtPneumatics .pnRead small {
          display: block;
          color: #a7bdce;
          margin-bottom: 5px;
        }

        #mtPneumatics .pnRead strong {
          font: 700 16px Consolas, monospace;
          color: #dbf1ff;
        }

        #mtPneumatics .pnStage {
          position: relative;
          height: 115px;
          background: #142e42;
          border: 1px solid #58778c;
          border-radius: 8px;
          margin: 12px 0;
          overflow: hidden;
        }

        #mtPneumatics .pnBarrel {
          position: absolute;
          left: 6%;
          top: 28px;
          width: 57%;
          height: 59px;
          border: 3px solid #9bb7c8;
          background: #34546a;
          border-radius: 7px;
          z-index: 1;
        }

        #mtPneumatics .pnRod {
          position: absolute;
          top: 52px;
          left: 13%;
          height: 12px;
          width: 43%;
          background: #c3d4dd;
          border: 1px solid #fff;
          z-index: 2;
        }

        #mtPneumatics .pnPiston {
          position: absolute;
          top: 34px;
          left: 13%;
          height: 47px;
          width: 11px;
          background: #68b8ef;
          border: 2px solid #d5f0ff;
          border-radius: 3px;
          z-index: 3;
        }

        #mtPneumatics .pnRodEnd {
          position: absolute;
          top: 37px;
          left: 56%;
          height: 42px;
          width: 9px;
          background: #eabf69;
          border-radius: 3px;
          z-index: 3;
        }

        #mtPneumatics .pnMark {
          position: absolute;
          top: 8px;
          font: 700 11px Consolas, monospace;
          color: #d2e5f1;
        }

        #mtPneumatics .pnValve {
          background: #0c2737;
          border: 1px solid #40647e;
          border-radius: 8px;
          padding: 12px;
          margin: 12px 0;
          line-height: 1.6;
        }

        #mtPneumatics .pnWarn {
          padding: 12px;
          background: #293b49;
          border-left: 4px solid #efba61;
          border-radius: 5px;
          line-height: 1.5;
        }

        #mtPneumatics output {
          display: block;
          padding: 12px;
          background: #0a2535;
          color: #aaf0c8;
          border-left: 4px solid #54d892;
          border-radius: 5px;
          line-height: 1.5;
          margin-top: 10px;
        }

        #mtPneumatics li {
          margin: 8px 0;
          line-height: 1.5;
        }
      </style>

      <h3>Pneumatics — Maintenance Trainer</h3>

      <p class="footNote">
        Explore valve commands, cylinder travel,
        sensor feedback and pneumatic force.
      </p>

      <details>
        <summary>
          Interactive Double-Acting Cylinder & 5/2 Valve
        </summary>

        <p class="footNote">
          Y1 ON = extend. Y1 OFF = spring-return valve
          selects retract. The cylinder still needs
          adequate air pressure to move.
        </p>

        <div class="pnStage"
             aria-label="Animated pneumatic cylinder">

          <span class="pnMark" style="left:6%">
            RETRACTED
          </span>

          <span class="pnMark" style="right:3%">
            EXTENDED
          </span>

          <div class="pnBarrel"></div>
          <div class="pnRod" id="pnRod"></div>
          <div class="pnPiston" id="pnPiston"></div>
          <div class="pnRodEnd" id="pnRodEnd"></div>
        </div>

        <div class="pnGrid">
          <label>Supply pressure (PSI)
            <input id="pnPsi"
                   type="number"
                   min="0"
                   max="150"
                   step="1"
                   value="80">
          </label>

          <label>Speed setting (% stroke/sec)
            <input id="pnRate"
                   type="number"
                   min="10"
                   max="100"
                   step="5"
                   value="45">
          </label>

          <label>Injected Fault
            <select id="pnFault">
              <option value="none">
                Normal operation
              </option>
              <option value="stuck">
                Valve spool stuck
              </option>
              <option value="leak">
                Air leak / weak extension
              </option>
              <option value="sensor">
                Extended sensor failed
              </option>
            </select>
          </label>
        </div>

        <div class="pnButtons">
          <button id="pnExtend" type="button">
            EXTEND (Y1 ON)
          </button>

          <button id="pnRetract" type="button">
            RETRACT (Y1 OFF)
          </button>

          <button id="pnReset" type="button">
            RESET SIMULATION
          </button>
        </div>

        <div class="pnGrid">
          <div class="pnRead">
            <small>Y1 Coil Command</small>
            <strong id="pnCoil">OFF</strong>
          </div>

          <div class="pnRead">
            <small>Valve Position</small>
            <strong id="pnSpool">RETRACT</strong>
          </div>

          <div class="pnRead">
            <small>Cylinder Travel</small>
            <strong id="pnPosition">0%</strong>
          </div>

          <div class="pnRead">
            <small>Retract Sensor B0</small>
            <strong id="pnB0">ON</strong>
          </div>

          <div class="pnRead">
            <small>Extend Sensor B1</small>
            <strong id="pnB1">OFF</strong>
          </div>

          <div class="pnRead">
            <small>Machine Status</small>
            <strong id="pnState">RETRACTED</strong>
          </div>
        </div>

        <div class="pnValve">
          <strong>5/2 Valve — Port Flow</strong>

          <div id="pnPortFlow">
            Rest: 1(P) → 2(B), 4(A) → 5(R)
          </div>

          <p class="footNote">
            Illustrative port assignment:
            P = supply, A/B = cylinder ports,
            R/S = exhaust. Verify the valve schematic.
          </p>
        </div>

        <p id="pnMessage"
           class="pnWarn"
           aria-live="polite">
          Cylinder retracted. Select EXTEND to start.
        </p>
      </details>

      <details>
        <summary>Pneumatic Cylinder Force Calculator</summary>

        <form id="pnForceForm">
          <div class="pnGrid">

            <label>Bore diameter (in)
              <input name="bore"
                     type="number"
                     min="0.001"
                     step="any"
                     value="2"
                     required>
            </label>

            <label>Rod diameter (in)
              <input name="rod"
                     type="number"
                     min="0"
                     step="any"
                     value="0.75"
                     required>
            </label>

            <label>Pressure differential (PSI)
              <input name="psi"
                     type="number"
                     min="0"
                     step="any"
                     value="80"
                     required>
            </label>
          </div>

          <button type="submit">
            CALCULATE FORCE
          </button>

          <output id="pnForceResult"
                  aria-live="polite"></output>
        </form>

        <p class="footNote">
          Ideal force = pressure difference × effective
          piston area. Ignores friction, backpressure,
          dynamic effects and machine loading.
          Not a safety or sizing calculation.
        </p>
      </details>

      <details>
        <summary>Pneumatic Troubleshooting — Field Guide</summary>

        <label>Observed Machine Problem
          <select id="pnSymptom"></select>
        </label>

        <p id="pnObserved" class="pnValve"></p>

        <h4>Diagnostic Steps</h4>
        <ol id="pnSteps"></ol>
      </details>

      <p class="pnWarn">
        Training simulation only. Pneumatic cylinders
        can move unexpectedly. For maintenance, isolate
        and lock out energy sources, exhaust trapped air,
        secure gravity loads and verify a zero-energy
        state. Solenoid OFF is not pneumatic isolation.
      </p>
    </section>
  `;
}

function maintenancePneumaticsInit() {
  const root = document.getElementById('mtPneumatics');

  if (!root || root.dataset.ready === '1') return;

  root.dataset.ready = '1';

  const el = id => root.querySelector('#' + id);

  const state = {
    pos: 0,
    coil: false,
    spool: false,
    last: performance.now()
  };

  const clamp = (v, a, b) =>
    Math.max(a, Math.min(b, v));

  function draw() {
    const p = state.pos;

    el('pnPiston').style.left =
      `${13 + 42 * p / 100}%`;

    el('pnRod').style.left =
      `${13 + 42 * p / 100}%`;

    el('pnRodEnd').style.left =
      `${56 + 42 * p / 100}%`;

    el('pnCoil').textContent =
      state.coil ? 'ON' : 'OFF';

    el('pnSpool').textContent =
      state.spool ? 'EXTEND' : 'RETRACT';

    el('pnPosition').textContent =
      `${p.toFixed(1)}%`;

    el('pnB0').textContent =
      p <= 1 ? 'ON' : 'OFF';

    el('pnB1').textContent =
      p >= 99 && el('pnFault').value !== 'sensor'
        ? 'ON'
        : 'OFF';

    el('pnPortFlow').textContent = state.spool
      ? 'Y1 ON position: 1(P) → 4(A), 2(B) → 3(S)'
      : 'Spring-return position: 1(P) → 2(B), 4(A) → 5(R)';

    const psi = Number(el('pnPsi').value);
    const fault = el('pnFault').value;

    const atTarget = state.spool
      ? p >= 99
      : p <= 1;

    let message = state.spool
      ? 'Cylinder extending.'
      : 'Cylinder retracting.';

    let status = 'MOVING';

    if (psi < 40) {
      status = 'LOW AIR';

      message =
        'Insufficient air for movement in this training ' +
        'model. Check regulator/supply.';

    } else if (
      fault === 'stuck' &&
      state.spool !== state.coil
    ) {
      status = 'VALVE FAULT';

      message =
        'Y1 command changed, but simulated valve ' +
        'spool did not shift.';

    } else if (
      fault === 'leak' &&
      state.spool &&
      p >= 69.9
    ) {
      status = 'STALLED';

      message =
        'Illustrative leak/load fault: cylinder stalls ' +
        'before extended sensor B1.';

    } else if (
      fault === 'sensor' &&
      p >= 99
    ) {
      status = 'SENSOR FAULT';

      message =
        'Cylinder reached end of stroke, ' +
        'but extended sensor B1 remains OFF.';

    } else if (atTarget) {
      status = state.spool
        ? 'EXTENDED'
        : 'RETRACTED';

      message =
        `${status}. ${state.spool ? 'B1' : 'B0'} ` +
        'limit confirmed.';
    }

    el('pnState').textContent = status;
    el('pnMessage').textContent = message;
  }

  function selectCoil(value) {
    state.coil = value;

    if (el('pnFault').value !== 'stuck') {
      state.spool = value;
    }

    draw();
  }

  el('pnExtend').addEventListener('click', () => {
    selectCoil(true);
  });

  el('pnRetract').addEventListener('click', () => {
    selectCoil(false);
  });

  el('pnFault').addEventListener('change', () => {
    if (el('pnFault').value !== 'stuck') {
      state.spool = state.coil;
    }

    draw();
  });

  el('pnPsi').addEventListener('input', draw);
  el('pnRate').addEventListener('input', draw);

  el('pnReset').addEventListener('click', () => {
    state.pos = 0;
    state.coil = false;
    state.spool = false;

    el('pnFault').value = 'none';
    el('pnPsi').value = '80';
    el('pnRate').value = '45';

    draw();
  });

  function tick(now) {
    if (!root.isConnected) return;

    const dt = clamp(
      (now - state.last) / 1000,
      0,
      0.06
    );

    state.last = now;

    const psi = Number(el('pnPsi').value);
    const rate = Number(el('pnRate').value);

    if (
      Number.isFinite(psi) &&
      Number.isFinite(rate) &&
      psi >= 40 &&
      rate > 0
    ) {
      const target = state.spool
        ? (
            el('pnFault').value === 'leak'
              ? 70
              : 100
          )
        : 0;

      const speed =
        rate * clamp(psi / 80, 0.1, 1.4);

      const difference = target - state.pos;

      const delta =
        Math.sign(difference) *
        Math.min(
          Math.abs(difference),
          speed * dt
        );

      state.pos = clamp(
        state.pos + delta,
        0,
        100
      );
    }

    draw();
    requestAnimationFrame(tick);
  }

  // CYLINDER FORCE CALCULATOR

  const form = el('pnForceForm');

  form.addEventListener('submit', event => {
    event.preventDefault();

    if (!form.reportValidity()) return;

    const data = Object.fromEntries(
      new FormData(form)
    );

    const bore = Number(data.bore);
    const rod = Number(data.rod);
    const psi = Number(data.psi);

    const output = el('pnForceResult');

    if (
      ![bore, rod, psi].every(Number.isFinite) ||
      bore <= 0 ||
      rod < 0 ||
      rod >= bore ||
      psi < 0
    ) {
      output.textContent =
        'Check values: bore must exceed rod diameter.';

      return;
    }

    const extend =
      Math.PI * bore * bore / 4 * psi;

    const retract =
      Math.PI *
      (bore * bore - rod * rod) /
      4 * psi;

    const fmt = n =>
      n.toLocaleString('en-US', {
        maximumFractionDigits: 2
      });

    output.textContent =
      `Extend: ${fmt(extend)} lbf | ` +
      `Retract: ${fmt(retract)} lbf (ideal)`;
  });

  form.requestSubmit();

  // TROUBLESHOOTING GUIDE

  const guides = [
    {
      title: 'Cylinder will not extend',
      observed:
        'PLC commands extension, but the rod does ' +
        'not move or reach B1.',
      steps: [
        'Record output Y1, B0/B1 inputs and machine fault messages.',
        'Verify interlocks, regulator pressure and air-supply status.',
        'Compare coil command with valve indicator and approved diagnostic data.',
        'After LOTO and air exhaust, inspect valve, tubing, cylinder and mechanical binding.',
        'Restore service and confirm full travel and B1 feedback safely.'
      ]
    },
    {
      title: 'Cylinder will not retract',
      observed:
        'Retract command occurs, but the rod remains extended.',
      steps: [
        'Verify Y1 command de-energizes as intended.',
        'Check regulator/supply status and valve type: spring-return vs bistable.',
        'Check for machine interlocks or opposing actuators preventing motion.',
        'After isolation and depressurization, inspect spool, hoses and binding.',
        'Verify B0 indication after approved test cycling.'
      ]
    },
    {
      title: 'Cylinder reaches end, sensor stays OFF',
      observed:
        'Rod reaches the expected endpoint, but the PLC ' +
        'never sees the limit input.',
      steps: [
        'Inspect sensor LED and PLC input diagnostics without entering hazard zones.',
        'Confirm sensor position, actuator magnet and correct sensor type.',
        'Under approved electrical procedures, verify sensor supply and signal at the input.',
        'Check wiring and connector damage after isolation.',
        'Correct the cause and verify the input changes reliably.'
      ]
    },
    {
      title: 'Cylinder moves slowly or stalls',
      observed:
        'Cycle time is longer than expected or travel stops partway.',
      steps: [
        'Record air pressure under motion, not only at standstill.',
        'Check regulator, restrictions, filter condition and flow-control settings.',
        'Listen for leaks from a safe distance and compare exhaust/valve function.',
        'After isolation, inspect seals, mechanical loading and binding.',
        'Recheck cycle time against the machine baseline.'
      ]
    },
    {
      title: 'Valve coil energizes, no movement',
      observed:
        'Y1 indicator lights, but the pneumatic ' +
        'circuit does not respond.',
      steps: [
        'Confirm the coil command is not being confused with actual valve position.',
        'Check coil type, rated voltage and drive electronics using approved tests.',
        'Confirm pilot-pressure requirements if the valve is pilot-operated.',
        'After isolation and air exhaust, inspect spool sticking or contamination.',
        'Check actuator loading and verify operation after repair.'
      ]
    }
  ];

  const choice = el('pnSymptom');

  guides.forEach((guide, index) => {
    const option = document.createElement('option');

    option.value = String(index);
    option.textContent = guide.title;

    choice.appendChild(option);
  });

  function drawGuide() {
    const guide = guides[Number(choice.value)];

    el('pnObserved').textContent =
      'Observed: ' + guide.observed;

    const steps = el('pnSteps');
    steps.replaceChildren();

    guide.steps.forEach(step => {
      const item = document.createElement('li');

      item.textContent = step;
      steps.appendChild(item);
    });
  }

  choice.addEventListener('change', drawGuide);

  drawGuide();
  draw();
  requestAnimationFrame(tick);
}
