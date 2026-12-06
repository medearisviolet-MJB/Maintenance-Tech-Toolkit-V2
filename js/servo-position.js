
'use strict';

// MTT V2 — Virtual Servo Position Simulator

function servoPositionHTML() {
  return `
    <section id="servoPositionSim" class="subpanel">

    <h3>Servo Position Simulator — Linear Axis</h3>

      <p class="footNote">
        Virtual commanded position versus feedback position.
        Training model only, not an actual Kinetix drive.
      </p>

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
          <label>Target Position (mm)
            <input id="svTargetInput" type="number"
                   min="0" max="1000"
                   value="700">
          </label>

          <label>Max Speed (mm/s)
            <input id="svSpeedInput" type="number"
                   min="10" max="500"
                   value="250">
          </label>

          <label>Inject Fault
            <select id="svFaultMode">
              <option value="none">
                No injected fault
              </option>
              <option value="binding">
                Mechanical binding
              </option>
              <option value="encoder">
                Encoder feedback lost
              </option>
            </select>
          </label>
        </div>

        <div class="svButtons">
          <button id="svEnable" type="button">
            DISABLE AXIS
          </button>

          <button id="svMove" type="button">
            MOVE TO TARGET
          </button>

          <button id="svHome" type="button">
            RETURN HOME
          </button>

          <button id="svStop" type="button">
            STOP
          </button>

          <button id="svReset" type="button">
            RESET FAULT
          </button>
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
          <strong id="svStatus">READY</strong>
        </div>
      </div>

      <div class="svCard">
        <div class="svGrid">
          <div class="svReadout">
            <small>Axis Enabled</small>
            <strong id="svEnabled">YES</strong>
          </div>

          <div class="svReadout">
            <small>Motion Active</small>
            <strong id="svMoving">NO</strong>
          </div>

          <div class="svReadout">
            <small>In Position</small>
            <strong id="svInPosition">YES</strong>
          </div>

          <div class="svReadout">
            <small>Current Velocity</small>
            <strong id="svVelocity">0.0 mm/s</strong>
          </div>
        </div>

        <p id="svMessage" class="footNote"
           aria-live="polite">
          Axis ready. Set a target and press MOVE.
        </p>
      </div>

      <p class="svWarn">
        Illustrative following-error limit: 35 mm.
        Fault injection freezes feedback while
        commanded motion continues. STOP is not
        a safety function. This virtual axis is
        not connected to real equipment.
      </p>
    </section>
  `;
}

function servoPositionInit() {
  const root = document.getElementById(
    'servoPositionSim'
  );

  if (!root || root.dataset.ready === '1') {
    return;
  }

  root.dataset.ready = '1';

  const el = id => root.querySelector('#' + id);

  const s = {
    enabled: true,
    moving: false,
    cmd: 0,
    actual: 0,
    goal: 0,
    velocity: 0,
    fault: '',
    last: performance.now()
  };

  const toward = (current, target, step) =>
    current +
    Math.sign(target - current) *
    Math.min(Math.abs(target - current), step);

  function valid(id, min, max) {
    const node = el(id);
    const value = Number(node.value);

    if (
      !node.value.trim() ||
      !Number.isFinite(value) ||
      value < min ||
      value > max
    ) {
      node.reportValidity();

      el('svMessage').textContent =
        `Enter a value between ${min} and ${max}.`;

      return null;
    }

    return value;
  }

  function start(goal) {
    if (!s.enabled || s.fault) return;

    const speed = valid('svSpeedInput', 10, 500);

    if (speed === null) return;

    s.goal = goal;
    s.moving = Math.abs(s.cmd - goal) > 0.25;
    s.last = performance.now();

    el('svMessage').textContent = s.moving
      ? `Moving to ${goal} mm.`
      : 'Already at requested position.';

    render();
  }

  function render() {
    const percent = x =>
      `${Math.max(0, Math.min(100, x / 10))}%`;

    const travel = Math.max(
      0, Math.min(100, s.actual / 10)
    );

    el('svCarriage').style.left =
      percent(s.actual);

    el('svCarriage').style.transform =
      `translateX(-${travel}%)`;

    el('svTargetMarker').style.left =
      percent(s.goal);

    el('svCommand').textContent =
      s.cmd.toFixed(1) + ' mm';

    el('svActual').textContent =
      s.actual.toFixed(1) + ' mm';

    el('svError').textContent =
      Math.abs(s.cmd - s.actual).toFixed(1) + ' mm';

    el('svVelocity').textContent =
      Math.abs(s.velocity).toFixed(1) + ' mm/s';

    el('svEnabled').textContent =
      s.enabled ? 'YES' : 'NO';

    el('svMoving').textContent =
      s.moving ? 'YES' : 'NO';

    const inPosition =
      s.enabled &&
      !s.fault &&
      !s.moving &&
      Math.abs(s.actual - s.goal) < 0.5;

    el('svInPosition').textContent =
      inPosition ? 'YES' : 'NO';

    const status = s.fault
      ? 'FAULT'
      : !s.enabled
        ? 'DISABLED'
        : s.moving
          ? 'MOVING'
          : 'READY';

    el('svStatus').textContent = status;

    el('svStatus').classList.toggle(
      'svFault', Boolean(s.fault)
    );

    el('svEnable').textContent = s.enabled
      ? 'DISABLE AXIS'
      : 'ENABLE AXIS';

    el('svMove').disabled =
      !s.enabled || Boolean(s.fault);

    el('svHome').disabled =
      !s.enabled || Boolean(s.fault);
  }

  // Enable or disable virtual axis
  el('svEnable').addEventListener('click', () => {
    s.enabled = !s.enabled;

    if (!s.enabled) {
      s.moving = false;
      s.velocity = 0;
      s.goal = s.cmd;
    }

    el('svMessage').textContent = s.enabled
      ? 'Axis enabled.'
      : 'Axis disabled. No motion permitted.';

    render();
  });

  // Command a new position
  el('svMove').addEventListener('click', () => {
    const target = valid(
      'svTargetInput', 0, 1000
    );

    if (target !== null) {
      start(target);
    }
  });

  // Return to 0 mm
  el('svHome').addEventListener('click', () => {
    start(0);
  });

  // Simulated stop
  el('svStop').addEventListener('click', () => {
    s.moving = false;
    s.velocity = 0;
    s.goal = s.cmd;

    el('svMessage').textContent =
      'Simulated stop: motion halted.';

    render();
  });

  // Reset fault and align virtual command to feedback
  el('svReset').addEventListener('click', () => {
    s.moving = false;
    s.velocity = 0;
    s.cmd = s.actual;
    s.goal = s.actual;
    s.fault = '';

    el('svFaultMode').value = 'none';

    el('svMessage').textContent =
      'Fault cleared. Verify conditions before moving.';

    render();
  });

  function animate(now) {
    if (!root.isConnected) return;

    const dt = Math.max(
      0,
      Math.min(0.05, (now - s.last) / 1000)
    );

    s.last = now;

    if (s.moving && s.enabled && !s.fault) {
      const speed = Math.max(
        10,
        Math.min(
          500,
          Number(el('svSpeedInput').value) || 250
        )
      );

      // Illustrative axis acceleration (mm/s²)
      const acceleration = 600;

      const distance = s.goal - s.cmd;

      const desiredVelocity =
        Math.sign(distance) *
        Math.min(
          speed,
          Math.sqrt(
            2 * acceleration * Math.abs(distance)
          )
        );

      s.velocity = toward(
        s.velocity,
        desiredVelocity,
        acceleration * dt
      );

      const delta = s.velocity * dt;

      if (
        Math.abs(delta) >= Math.abs(distance) &&
        Math.sign(delta) === Math.sign(distance)
      ) {
        s.cmd = s.goal;
        s.velocity = 0;
      } else {
        s.cmd = Math.max(
          0,
          Math.min(1000, s.cmd + delta)
        );
      }

      // Normal feedback follows the command.
      // Injected faults freeze actual feedback.
      if (el('svFaultMode').value === 'none') {
        s.actual = toward(
          s.actual,
          s.cmd,
          speed * 2 * dt
        );
      }

      const error = Math.abs(
        s.cmd - s.actual
      );

      // Simulated following-error trip
      if (error > 35) {
        s.fault =
          el('svFaultMode').value === 'encoder'
            ? 'Encoder feedback loss / following error'
            : 'Axis following error: check load or feedback';

        s.moving = false;
        s.velocity = 0;

        el('svMessage').textContent =
          `FAULT: ${s.fault}. Press RESET FAULT ` +
          'after correcting the condition.';

      } else if (
        Math.abs(s.goal - s.cmd) < 0.15 &&
        Math.abs(s.goal - s.actual) < 0.5
      ) {
        s.cmd = s.goal;
        s.actual = s.goal;
        s.velocity = 0;
        s.moving = false;

        el('svMessage').textContent =
          `Move complete — In Position at ${s.goal} mm.`;
      }
    }

    render();

    requestAnimationFrame(animate);
  }

  render();
  requestAnimationFrame(animate);
}
