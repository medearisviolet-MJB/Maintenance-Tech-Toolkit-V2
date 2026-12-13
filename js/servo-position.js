'use strict';

// MTT V2 — Virtual Servo Position Simulator
function servoPositionHTML() {
  return `
    <section id="servoPositionSim" class="subpanel">
      <h3>Servo Position Simulator — Linear Axis</h3>
      <p class="footNote">Virtual commanded position versus feedback position. Generic training model, not an actual Kinetix drive.</p>

      <div class="svCard">
        <h4>Axis Travel — 0 to 1000 mm</h4>
        <div class="svTrack">
          <div class="svRail"></div>
          <div class="svTarget" id="svTargetMarker"></div>
          <div class="svCarriage" id="svCarriage"></div>
        </div>
        <div class="svEnds">
          <span>HOME / 0 mm</span>
          <span>1000 mm / END</span>
        </div>
      </div>

      <div class="svCard">
        <h4>Motion Controls</h4>
        <div class="svGrid">
          <label for="svTargetInput">Target Position (mm)
            <input id="svTargetInput" type="number"
                   min="0" max="1000" value="700"
                   step="any" required>
          </label>
          <label for="svSpeedInput">Max Speed (mm/s)
            <input id="svSpeedInput" type="number"
                   min="10" max="500" value="250"
                   step="any" required>
          </label>
          <label for="svFaultMode">Inject Fault
            <select id="svFaultMode">
              <option value="none">No injected fault</option>
              <option value="binding">Mechanical binding</option>
              <option value="encoder">Encoder feedback lost</option>
            </select>
          </label>
        </div>
        <div class="svButtons">
          <button id="svEnable" type="button">ENABLE AXIS</button>
          <button id="svMove" type="button">MOVE TO TARGET</button>
          <button id="svHome" type="button">RETURN HOME</button>
          <button id="svStop" type="button">STOP</button>
          <button id="svReset" type="button">RESET FAULT</button>
        </div>
      </div>

      <div class="svGrid">
        <div class="svReadout">
          <small>Command Position</small>
          <strong id="svCommand">0.0 mm</strong>
        </div>
        <div class="svReadout">
          <small>Actual Feedback</small>
          <strong id="svActual">0.0 mm</strong>
        </div>
        <div class="svReadout">
          <small>Following Error</small>
          <strong id="svError">0.0 mm</strong>
        </div>
        <div class="svReadout">
          <small>Axis State</small>
          <strong id="svStatus">DISABLED</strong>
        </div>
      </div>

      <div class="svCard">
        <div class="svGrid">
          <div class="svReadout">
            <small>Axis Enabled</small>
            <strong id="svEnabled">NO</strong>
          </div>
          <div class="svReadout">
            <small>Motion Active</small>
            <strong id="svMoving">NO</strong>
          </div>
          <div class="svReadout">
            <small>In Position</small>
            <strong id="svInPosition">NO</strong>
          </div>
          <div class="svReadout">
            <small>Feedback Velocity</small>
            <strong id="svVelocity">0.0 mm/s</strong>
          </div>
        </div>
        <p id="svMessage" class="footNote" aria-live="polite">
          Enable the virtual axis before commanding motion.
        </p>
      </div>

      <p class="svWarn">
        Binding freezes the virtual carriage while the command advances.
        The illustrative following-error trip is 35 mm, with a 0.5 s
        endpoint timeout for smaller unresolved moves. Encoder loss
        invalidates feedback immediately; the graphic retains its last
        known position. RESET assumes the simulated fault has been
        corrected and leaves the axis disabled. RETURN HOME is a move
        to virtual zero, not a homing routine. STOP and disable freeze
        this model instantly, not a real axis. Neither establishes safe
        standstill or energy isolation. Follow approved LOTO and
        stored-energy procedures before servicing real equipment.
      </p>
    </section>`;
}

function servoPositionInit() {
  const root = document.getElementById('servoPositionSim');
  if (!root || root.dataset.ready === '1') return;
  root.dataset.ready = '1';

  const el = id => root.querySelector('#' + id);
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const toward = (current, target, step) =>
    current + Math.sign(target - current) *
    Math.min(Math.abs(target - current), step);

  const acceleration = 600;
  let frame = null;

  const s = {
    enabled: false,
    moving: false,
    cmd: 0,
    actual: 0,
    goal: 0,
    velocity: 0,
    feedbackVelocity: 0,
    speed: 250,
    feedbackOK: true,
    fault: '',
    wait: 0,
    last: 0
  };

  function render() {
    const travel = clamp(s.actual / 10, 0, 100);
    el('svCarriage').style.left = travel + '%';
    el('svCarriage').style.transform = `translateX(-${travel}%)`;
    el('svTargetMarker').style.left =
      clamp(s.goal / 10, 0, 100) + '%';

    el('svCommand').textContent = s.cmd.toFixed(1) + ' mm';
    el('svActual').textContent = s.feedbackOK
      ? s.actual.toFixed(1) + ' mm'
      : 'INVALID';
    el('svError').textContent = s.feedbackOK
      ? Math.abs(s.cmd - s.actual).toFixed(1) + ' mm'
      : 'INVALID';
    el('svVelocity').textContent = s.feedbackOK
      ? s.feedbackVelocity.toFixed(1) + ' mm/s'
      : 'UNKNOWN';

    el('svEnabled').textContent = s.enabled ? 'YES' : 'NO';
    el('svMoving').textContent = s.moving ? 'YES' : 'NO';

    const inPosition =
      s.enabled && s.feedbackOK && !s.fault &&
      !s.moving && Math.abs(s.actual - s.goal) < 0.5;

    el('svInPosition').textContent = inPosition ? 'YES' : 'NO';

    el('svStatus').textContent = s.fault
      ? 'FAULT'
      : !s.enabled
        ? 'DISABLED'
        : s.moving ? 'MOVING' : 'READY';

    el('svStatus').classList.toggle('svFault', Boolean(s.fault));
    el('svEnable').textContent = s.enabled
      ? 'DISABLE AXIS' : 'ENABLE AXIS';

    el('svEnable').disabled = Boolean(s.fault);
    el('svMove').disabled =
      !s.enabled || s.moving || Boolean(s.fault);
    el('svHome').disabled = el('svMove').disabled;
  }

  function message(text) {
    el('svMessage').textContent = text;
    render();
  }

  function halt() {
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
    s.moving = false;
    s.velocity = 0;
    s.feedbackVelocity = 0;
  }

  function trip(text) {
    halt();
    s.enabled = false;
    s.fault = text;
    message('FAULT: ' + text +
      '. Correct the simulated condition and reset.');
  }

  function valid(id, min, max) {
    const raw = el(id).value.trim();
    const value = Number(raw);

    if (!raw || !Number.isFinite(value) ||
        value < min || value > max) {
      message(`Enter a value between ${min} and ${max}.`);
      return null;
    }
    return value;
  }

  function start(goal) {
    if (!s.enabled || s.fault || s.moving) return;
    const speed = valid('svSpeedInput', 10, 500);
    if (speed === null) return;

    s.goal = goal;
    s.speed = speed;
    s.wait = 0;
    s.moving = s.actual !== goal;

    if (!s.moving) {
      s.cmd = goal;
      return message('Already at requested position.');
    }

    s.last = performance.now();
    frame = requestAnimationFrame(animate);
    message(`Moving to ${goal} mm.`);
  }

  // Enable or disable virtual axis
  el('svEnable').addEventListener('click', () => {
    if (s.fault) return;
    s.enabled = !s.enabled;

    if (!s.enabled) {
      halt();
      s.cmd = s.goal = s.actual;
    }

    message(s.enabled
      ? 'Axis enabled.'
      : 'Virtual axis disabled. Position retained.');
  });

  // Command a new position
  el('svMove').addEventListener('click', () => {
    const target = valid('svTargetInput', 0, 1000);
    if (target !== null) start(target);
  });

  // Return to virtual zero
  el('svHome').addEventListener('click', () => start(0));

  // Simulated stop
  el('svStop').addEventListener('click', () => {
    halt();
    if (s.fault) {
      return message('Motion inhibited; fault remains active.');
    }
    s.cmd = s.goal = s.actual;
    message('Simulated stop: position retained.');
  });

  // Fault injection
  el('svFaultMode').addEventListener('change', () => {
    if (s.fault) return;

    if (el('svFaultMode').value === 'encoder') {
      s.feedbackOK = false;
      trip('Encoder feedback lost');
    } else {
      message(el('svFaultMode').value === 'binding'
        ? 'Mechanical binding injected.'
        : 'No injected fault.');
    }
  });

  // Reset simulated fault
  el('svReset').addEventListener('click', () => {
    if (!s.fault) {
      return message('No active axis fault to reset.');
    }

    halt();
    s.enabled = false;
    s.feedbackOK = true;
    s.cmd = s.goal = s.actual;
    s.fault = '';
    s.wait = 0;
    el('svFaultMode').value = 'none';

    message('Simulated fault cleared; feedback restored. Enable axis before moving.');
  });

  // Virtual motion engine
  function animate(now) {
    frame = null;
    if (!root.isConnected || !s.moving ||
        !s.enabled || s.fault) return;

    const dt = clamp((now - s.last) / 1000, 0, 0.05);
    s.last = now;

    const distance = s.goal - s.cmd;
    const desired = Math.sign(distance) * Math.min(
      s.speed,
      Math.sqrt(2 * acceleration * Math.abs(distance))
    );

    s.velocity = toward(
      s.velocity,
      desired,
      acceleration * dt
    );

    const delta = s.velocity * dt;

    if (Math.abs(delta) >= Math.abs(distance) &&
        Math.sign(delta) === Math.sign(distance)) {
      s.cmd = s.goal;
      s.velocity = 0;
    } else {
      s.cmd = clamp(s.cmd + delta, 0, 1000);
    }

    // Simulated position feedback
    const previous = s.actual;

    if (el('svFaultMode').value === 'none') {
      s.actual = toward(s.actual, s.cmd, s.speed * 2 * dt);
    }

    s.feedbackVelocity = dt > 0
      ? (s.actual - previous) / dt
      : 0;

    const error = Math.abs(s.cmd - s.actual);

    // Following-error protection
    if (error > 35) {
      return trip('Following error exceeded 35 mm');
    }

    // Endpoint verification
    if (s.cmd === s.goal) {
      if (error < 0.000001) {
        halt();
        return message(`Move complete — In Position at ${s.goal} mm.`);
      }

      s.wait += dt;

      if (s.wait >= 0.5) {
        return trip('Endpoint feedback timeout');
      }
    }

    render();
    frame = requestAnimationFrame(animate);
  }

  render();
}