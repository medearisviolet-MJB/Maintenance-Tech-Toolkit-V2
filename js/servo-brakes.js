'use strict';

// MTT V2 — Holding Brake Sequencing (training only)
function servoBrakesHTML() {
  return `
    <section id="servoBrakes" class="subpanel">
      <h3>Servo Holding Brake — Sequencing Trainer</h3>
      <p class="footNote">
        Model of motor torque availability, mechanical brake output,
        motion permission and stop-and-disable sequencing.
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
            <strong id="brOutput">OFF / ENGAGE CMD</strong>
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
          <button type="button" id="brEnable">ENABLE AXIS</button>
          <button type="button" id="brMove">SIMULATE MOTION</button>
          <button type="button" id="brStop">STOP & DISABLE</button>
          <button type="button" id="brReset">RESET SIMULATION FAULT</button>
        </div>

        <p class="brNote" id="brMessage" aria-live="polite">
          Brake engaged. Axis disabled. Press ENABLE AXIS.
        </p>
        <p class="footNote">
          *Mechanical brake state is a virtual training value,
          not real brake feedback. Many motor holding brakes
          do not provide direct engagement feedback.
          MBRK output indicates the electrical command,
          not verified mechanical engagement or holding capacity.
        </p>
        <p class="footNote">
          This trainer assumes a spring-applied,
          electrically released holding brake.
          Faults affect the next applicable release or engagement
          operation. Timing values are illustrative.
          Torque availability is not a torque measurement.
        </p>
        <p class="footNote">
          The simulated stop-and-disable sequence engages the
          brake after zero speed. Not every real programmed
          stop engages the holding brake. Actual behavior
          depends on drive configuration and stopping action.
        </p>
      </details>

      <details>
        <summary>Holding Brake — Troubleshooting</summary>
        <h4>Brake will not release</h4>
        <ol>
          <li>Record drive or axis faults and symptoms.</li>
          <li>Confirm enable, STO and machine permissives using approved diagnostics.</li>
          <li>Review torque availability and torque-proving status where supported.</li>
          <li>Compare the MBRK command with configured brake-release timing.</li>
          <li>Verify brake supply requirements using the motor and drive documentation.</li>
          <li>After approved isolation and securing the load, inspect brake wiring and connectors.</li>
          <li>Investigate coil condition or mechanical binding using manufacturer procedures.</li>
        </ol>

        <h4>Brake will not hold</h4>
        <ol>
          <li>Secure gravity-loaded or suspended equipment before servicing.</li>
          <li>Record brake-slip or position-drift diagnostics.</li>
          <li>Inspect mechanical slip, brake wear and rated holding capacity after isolation.</li>
          <li>Review engagement delay and whether motor torque is removed prematurely.</li>
          <li>Review brake-proving diagnostics where supported.</li>
          <li>Follow the specified brake test and replacement procedure.</li>
        </ol>

        <p class="footNote">
          A brake command or engagement indication does not
          establish adequate holding torque. Do not repeatedly
          reset brake faults or resume operation until the
          cause has been corrected and holding performance
          has been validated using approved procedures.
        </p>
      </details>

      <details>
        <summary>Brake vs. STO — Important Difference</summary>
        <p>
          A standard motor holding brake is primarily designed
          to hold a stationary shaft within its rated capacity.
          It is not normally intended for routine dynamic stopping.
        </p>
        <p>
          Safe Torque Off prevents motor torque production when
          properly implemented. STO does not physically support
          suspended loads or guarantee immediate standstill.
        </p>
        <p>
          Safety-rated brake control and vertical-load management
          require machine-specific engineering, risk assessment,
          appropriate hardware and manufacturer instructions.
          A standard MBRK output is not automatically
          a safety-rated brake control function.
        </p>
        <p class="footNote">
          This trainer retains virtual torque during brake faults.
          Real drives may lose torque because of faults,
          power loss or safety-system operation.
          Never rely on motor torque alone to secure a load.
          STOP, STO and servo disable do not establish
          hazardous-energy isolation. Follow approved LOTO,
          load-support and stored-energy procedures.
        </p>
      </details>
    </section>`;
}

function servoBrakesInit() {
  const root = document.getElementById('servoBrakes');
  if (!root || root.dataset.ready === '1') return;
  root.dataset.ready = '1';
  const el = id => root.querySelector('#' + id);
  const timed = ['torque', 'releasing', 'stopping', 'engaging'];
  let clock = null;
  const s = {
    phase: 'idle', elapsed: 0, torque: false, output: false,
    engaged: true, speed: 0, alarm: '', last: 0,
    message: 'Brake engaged. Axis disabled. Press ENABLE AXIS.'
  };

  function endClock() {
    if (clock !== null) clearInterval(clock);
    clock = null;
  }

  function setPhase(next) {
    s.phase = next;
    s.elapsed = 0;
    s.last = performance.now();
    if (timed.includes(next)) {
      if (clock === null) clock = setInterval(tick, 50);
    } else {
      endClock();
    }
  }

  function render() {
    const labels = {
      idle: 'DISABLED', torque: 'TORQUE ON', releasing: 'RELEASING',
      ready: 'READY', running: 'RUNNING', stopping: 'STOPPING',
      engaging: 'ENGAGING', fault: 'FAULT'
    };
    const permitted = ['ready', 'running'].includes(s.phase) &&
      s.torque && s.output && !s.engaged && !s.alarm;
    el('brState').textContent = labels[s.phase];
    el('brTorque').textContent = s.torque ? 'AVAILABLE' : 'OFF';
    el('brOutput').textContent = s.output ? 'ON / RELEASE CMD' : 'OFF / ENGAGE CMD';
    el('brMechanism').textContent = s.engaged ? 'ENGAGED' : 'RELEASED';
    el('brSpeed').textContent = Math.round(s.speed) + ' RPM';
    el('brReady').textContent = permitted ? 'YES' : 'NO';
    el('brState').style.color = s.alarm ? '#ff9a9a' : '#78ecc0';
    el('brEnable').disabled = s.phase !== 'idle';
    el('brMove').disabled = s.phase !== 'ready' || !permitted;
    el('brStop').disabled = !['torque', 'releasing', 'ready', 'running'].includes(s.phase);
    el('brReset').disabled = s.phase !== 'fault';
    if (el('brMessage').textContent !== s.message) el('brMessage').textContent = s.message;
  }

  function message(text) {
    s.message = text;
    render();
  }

  function trip(text) {
    s.alarm = text;
    s.speed = 0;
    s.output = false;
    setPhase('fault');
    message('SIMULATED FAULT: ' + text + ' Restore normal fault mode, then reset.');
  }

  function beginEngage() {
    s.output = false;
    setPhase('engaging');
    message('Virtual zero speed. Brake engagement commanded; torque remains available during the delay.');
  }

  // Establish torque before commanding brake release.
  el('brEnable').addEventListener('click', () => {
    if (s.phase !== 'idle') return;
    s.torque = true;
    setPhase('torque');
    message('Torque available; brake engaged. Preparing release.');
  });

  // Motion is permitted only after virtual brake release.
  el('brMove').addEventListener('click', () => {
    if (s.phase !== 'ready' || !s.torque || !s.output || s.engaged || s.alarm) return;
    s.speed = 120;
    setPhase('running');
    message('Virtual axis running. Press STOP & DISABLE.');
  });

  // Decelerate before commanding brake engagement.
  el('brStop').addEventListener('click', () => {
    if (s.phase === 'running') {
      setPhase('stopping');
      message('Decelerating with torque available and brake released.');
    } else if (['torque', 'releasing', 'ready'].includes(s.phase)) {
      beginEngage();
    }
  });

  // Reset only after correcting the simulated fault.
  el('brReset').addEventListener('click', () => {
    if (s.phase !== 'fault') return;
    if (el('brFaultMode').value !== 'none') {
      return message('Remove the injected fault before resetting.');
    }
    s.alarm = '';
    beginEngage();
    message('Virtual recovery: engagement commanded before torque is disabled.');
  });

  function tick() {
    if (!root.isConnected) return endClock();
    const now = performance.now();
    const dt = Math.min(0.15, Math.max(0, (now - s.last) / 1000));
    s.last = now;
    s.elapsed += dt;
    const fault = el('brFaultMode').value;

    if (s.phase === 'torque' && s.elapsed >= 0.35) {
      s.output = true;
      setPhase('releasing');
      s.message = 'Brake release commanded. Waiting for release delay.';
    } else if (s.phase === 'releasing') {
      if (s.elapsed >= 0.3 && fault !== 'stuckOn') s.engaged = false;
      if (s.elapsed >= 0.8) {
        if (s.engaged) return trip('Brake failed to release. Motion inhibited; virtual torque retained.');
        setPhase('ready');
        s.message = 'Virtual brake released. Motion permitted.';
      }
    } else if (s.phase === 'stopping') {
      s.speed = Math.max(0, s.speed - 300 * dt);
      if (s.speed === 0) return beginEngage();
    } else if (s.phase === 'engaging') {
      if (s.elapsed >= 0.3 && fault !== 'stuckOff') s.engaged = true;
      if (s.elapsed >= 0.8) {
        if (!s.engaged) return trip('Brake failed to engage. Load support is not verified; virtual torque retained.');
        s.torque = false;
        setPhase('idle');
        s.message = 'Virtual brake engaged; motor torque disabled.';
      }
    }
    render();
  }

  render();
}