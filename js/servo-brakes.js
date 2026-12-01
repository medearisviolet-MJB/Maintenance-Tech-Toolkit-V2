
'use strict';

// MTT V2 — Holding Brake Sequencing (training only)

function servoBrakesHTML() {
  return `
    <section id="servoBrakes" class="subpanel">
      <style>
        #servoBrakes details {
          background: #112b3e;
          border: 1px solid #496b84;
          border-radius: 9px;
          padding: 6px 14px 15px;
          margin: 12px 0;
        }
        #servoBrakes summary {
          cursor: pointer;
          color: #9bd3ff;
          font-weight: bold;
          padding: 12px 0;
        }
        #servoBrakes .brGrid {
          display: grid;
          grid-template-columns:
            repeat(auto-fit, minmax(min(100%, 150px), 1fr));
          gap: 10px;
          margin: 14px 0;
        }
        #servoBrakes .brRead {
          background: #0c2535;
          border: 1px solid #3f6076;
          border-radius: 7px;
          padding: 12px;
        }
        #servoBrakes .brRead small {
          display: block;
          color: #a9bfce;
          margin-bottom: 6px;
        }
        #servoBrakes .brRead strong {
          font: 700 17px Consolas, monospace;
          color: #d7eefa;
        }
        #servoBrakes .brButtons {
          display: flex;
          gap: 9px;
          flex-wrap: wrap;
          margin: 15px 0;
        }
        #servoBrakes button {
          padding: 11px;
          background: #28638e;
          color: #fff;
          border: 1px solid #86bce0;
          border-radius: 7px;
          cursor: pointer;
        }
        #servoBrakes button:disabled {
          opacity: .4;
          cursor: not-allowed;
        }
        #servoBrakes select {
          width: 100%;
          max-width: 390px;
          padding: 10px;
          background: #183a4f;
          color: #fff;
          border: 1px solid #7596ae;
          border-radius: 7px;
        }
        #servoBrakes .brNote {
          padding: 12px;
          background: #293b4b;
          border-left: 4px solid #e9ba59;
          border-radius: 5px;
          line-height: 1.5;
        }
        #servoBrakes li {
          margin: 9px 0;
          line-height: 1.5;
        }
      </style>

      <h3>Servo Holding Brake — Sequencing Trainer</h3>

      <p class="footNote">
        Model of torque, mechanical brake output,
        motion permission and stopping.
        All signals are simulated.
      </p>

      <details>
        <summary>Interactive Brake Sequence</summary>

        <div class="brGrid">
          <div class="brRead">
            <small>AXIS STATE</small>
            <strong id="brState">DISABLED</strong>
          </div>

          <div class="brRead">
            <small>MOTOR TORQUE</small>
            <strong id="brTorque">OFF</strong>
          </div>

          <div class="brRead">
            <small>MBRK OUTPUT</small>
            <strong id="brOutput">OFF</strong>
          </div>

          <div class="brRead">
            <small>MECHANICAL BRAKE*</small>
            <strong id="brMechanism">ENGAGED</strong>
          </div>

          <div class="brRead">
            <small>VIRTUAL SPEED</small>
            <strong id="brSpeed">0 RPM</strong>
          </div>

          <div class="brRead">
            <small>MOTION PERMITTED</small>
            <strong id="brReady">NO</strong>
          </div>
        </div>

        <label for="brFaultMode">
          Inject a mechanical brake fault
        </label>

        <select id="brFaultMode">
          <option value="none">Normal operation</option>
          <option value="stuckOn">Brake fails to release</option>
          <option value="stuckOff">Brake fails to engage</option>
        </select>

        <div class="brButtons">
          <button type="button" id="brEnable">
            ENABLE AXIS
          </button>

          <button type="button" id="brMove">
            SIMULATE MOTION
          </button>

          <button type="button" id="brStop">
            CONTROLLED STOP
          </button>

          <button type="button" id="brReset">
            RESET SIMULATION FAULT
          </button>
        </div>

        <p class="brNote" id="brMessage" aria-live="polite">
          Brake engaged. Axis disabled. Press ENABLE AXIS.
        </p>

        <p class="footNote">
          *Mechanical state is a virtual training value,
          not real brake feedback. Many motor holding
          brakes do not have direct engagement feedback.
          Timings are illustrative.
        </p>
      </details>

      <details>
        <summary>Holding Brake — Troubleshooting</summary>

        <h4>Brake will not release</h4>
        <ol>
          <li>Record drive or axis faults and symptoms.</li>
          <li>Confirm enable, STO and machine permissives
              using approved diagnostics.</li>
          <li>Compare the MBRK command with the configured
              brake-release timing.</li>
          <li>With power isolated and the load supported,
              inspect brake wiring and connectors.</li>
          <li>Investigate coil supply or mechanical binding
              through an authorized procedure.</li>
        </ol>

        <h4>Brake will not hold</h4>
        <ol>
          <li>Secure gravity-loaded or suspended equipment.</li>
          <li>Inspect mechanical slip, brake wear and sizing.</li>
          <li>Review engagement delay and whether motor
              torque is removed too early.</li>
          <li>Follow the specified brake test and
              replacement procedure.</li>
        </ol>
      </details>

      <details>
        <summary>Brake vs. STO — Important Difference</summary>

        <p>
          A standard holding brake holds a stationary shaft.
          It is not normally a dynamic stopping brake.
        </p>

        <p>
          Safe Torque Off removes torque-producing capability
          when properly implemented. STO does not physically
          support a suspended load.
        </p>

        <p>
          Safety-rated brake control and vertical-load
          management require machine-specific engineering,
          risk assessment and manufacturer instructions.
        </p>
      </details>
    </section>
  `;
}

function servoBrakesInit() {
  const root = document.getElementById('servoBrakes');

  if (!root || root.dataset.ready === '1') return;

  root.dataset.ready = '1';

  const el = id => root.querySelector('#' + id);

  const s = {
    phase: 'idle',
    elapsed: 0,
    torque: false,
    output: false,
    engaged: true,
    speed: 0,
    alarm: '',
    last: performance.now(),
    message: 'Brake engaged. Axis disabled. Press ENABLE AXIS.'
  };

  function setPhase(next) {
    s.phase = next;
    s.elapsed = 0;
  }

  function trip(message) {
    s.alarm = message;
    s.speed = 0;
    setPhase('fault');

    s.message =
      'SIMULATED FAULT: ' + message +
      ' Restore normal fault mode, then reset.';
  }

  function beginEngage() {
    s.output = false;
    setPhase('engaging');

    s.message =
      'Zero speed. Brake engaging; torque remains ' +
      'available during the modeled delay.';
  }

  function render() {
    const labels = {
      idle: 'DISABLED',
      torque: 'TORQUE ON',
      releasing: 'RELEASING',
      ready: 'READY',
      running: 'RUNNING',
      stopping: 'STOPPING',
      engaging: 'ENGAGING',
      fault: 'FAULT'
    };

    el('brState').textContent = labels[s.phase];

    el('brTorque').textContent =
      s.torque ? 'ON' : 'OFF';

    el('brOutput').textContent =
      s.output ? 'ON / RELEASE' : 'OFF / ENGAGE';

    el('brMechanism').textContent =
      s.engaged ? 'ENGAGED' : 'RELEASED';

    el('brSpeed').textContent =
      Math.round(s.speed) + ' RPM';

    el('brReady').textContent =
      ['ready', 'running'].includes(s.phase)
        ? 'YES' : 'NO';

    el('brState').style.color =
      s.alarm ? '#ff9a9a' : '#78ecc0';

    el('brEnable').disabled = s.phase !== 'idle';
    el('brMove').disabled = s.phase !== 'ready';

    el('brStop').disabled =
      !['torque', 'releasing', 'ready', 'running']
        .includes(s.phase);

    el('brReset').disabled = s.phase !== 'fault';

    el('brMessage').textContent = s.message;
  }

  // ENABLE: establish torque before brake release.
  el('brEnable').addEventListener('click', () => {
    if (s.phase !== 'idle') return;

    s.torque = true;
    setPhase('torque');

    s.message =
      'Torque available; brake still engaged. ' +
      'Preparing release.';

    render();
  });

  // Run virtual axis only after brake release.
  el('brMove').addEventListener('click', () => {
    if (s.phase !== 'ready') return;

    s.speed = 120;
    setPhase('running');

    s.message =
      'Virtual axis running. Press CONTROLLED STOP.';

    render();
  });

  // Stop motion before engaging the brake.
  el('brStop').addEventListener('click', () => {
    if (s.phase === 'running') {
      setPhase('stopping');

      s.message =
        'Decelerating with torque available ' +
        'before brake engagement.';

    } else if (
      ['torque', 'releasing', 'ready']
        .includes(s.phase)
    ) {
      beginEngage();
    }

    render();
  });

  // Restore normal fault mode before recovery.
  el('brReset').addEventListener('click', () => {
    if (s.phase !== 'fault') return;

    if (el('brFaultMode').value !== 'none') {
      s.message =
        'Remove the injected fault before resetting.';
      render();
      return;
    }

    s.alarm = '';
    s.torque = true;

    beginEngage();

    s.message =
      'Recovering: verify brake engagement ' +
      'before disabling torque.';

    render();
  });

  const clock = setInterval(() => {
    if (!root.isConnected) {
      clearInterval(clock);
      return;
    }

    const now = performance.now();

    const dt = Math.min(
      0.15,
      Math.max(0, (now - s.last) / 1000)
    );

    s.last = now;
    s.elapsed += dt;

    const fault = el('brFaultMode').value;

    if (s.phase === 'torque' && s.elapsed >= 0.35) {
      s.output = true;
      setPhase('releasing');

      s.message =
        'MBRK output energized; waiting for release delay.';

    } else if (s.phase === 'releasing') {

      if (
        s.elapsed >= 0.3 &&
        fault !== 'stuckOn'
      ) {
        s.engaged = false;
      }

      if (s.elapsed >= 0.8) {
        if (s.engaged) {
          trip('Brake failed to release. Motion inhibited.');
        } else {
          setPhase('ready');
          s.message =
            'Brake released. Axis ready for simulated motion.';
        }
      }

    } else if (s.phase === 'stopping') {

      s.speed = Math.max(
        0,
        s.speed - 300 * dt
      );

      if (s.speed <= 0) {
        beginEngage();
      }

    } else if (s.phase === 'engaging') {

      if (
        s.elapsed >= 0.3 &&
        fault !== 'stuckOff'
      ) {
        s.engaged = true;
      }

      if (s.elapsed >= 0.8) {
        if (!s.engaged) {
          trip(
            'Brake failed to engage. ' +
            'Torque remains on in this training model.'
          );
        } else {
          s.torque = false;
          s.speed = 0;
          setPhase('idle');

          s.message =
            'Brake engaged; motor torque disabled.';
        }
      }
    }

    render();
  }, 50);

  render();
}
