
'use strict';

// MTT V2 - Studio 5000 Motion Programming Trainer
// Virtual, simplified single-axis simulation only.

function servoMotionHTML() {
  return `
    <section id="servoMotionTrainer" class="subpanel">
      <style>
        #servoMotionTrainer details {
          margin: 12px 0;
          padding: 5px 14px 14px;
          border: 1px solid #496b84;
          border-radius: 9px;
          background: #112b3e;
        }

        #servoMotionTrainer summary {
          cursor: pointer;
          padding: 13px 0;
          color: #9bd3ff;
          font-weight: 700;
        }

        #servoMotionTrainer .smGrid {
          display: grid;
          gap: 10px;
          grid-template-columns:
            repeat(auto-fit, minmax(min(100%, 145px), 1fr));
          margin: 12px 0;
        }

        #servoMotionTrainer label {
          display: grid;
          gap: 5px;
          color: #c7d9e6;
          font-size: 13px;
        }

        #servoMotionTrainer input,
        #servoMotionTrainer select {
          width: 100%;
          min-width: 0;
          padding: 10px;
          background: #17394d;
          color: white;
          border: 1px solid #7799b1;
          border-radius: 6px;
        }

        #servoMotionTrainer button {
          padding: 10px 12px;
          border: 1px solid #89bfe4;
          border-radius: 7px;
          background: #28638e;
          color: white;
          cursor: pointer;
        }

        #servoMotionTrainer .smButtons {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
          margin: 14px 0;
        }

        #servoMotionTrainer .smStat {
          padding: 10px;
          background: #0b2333;
          border: 1px solid #38576c;
          border-radius: 7px;
        }

        #servoMotionTrainer .smStat small {
          display: block;
          color: #aabfd1;
          margin-bottom: 5px;
        }

        #servoMotionTrainer .smStat strong {
          font: 700 16px Consolas, monospace;
          color: #e2f4ff;
        }

        #servoMotionTrainer .smTrack {
          position: relative;
          height: 78px;
          margin: 20px 12px 8px;
          background: #1a3548;
          border: 1px solid #7998ab;
          border-radius: 8px;
          overflow: hidden;
        }

        #servoMotionTrainer .smRail {
          position: absolute;
          top: 42px;
          left: 10px;
          right: 10px;
          height: 7px;
          border-radius: 4px;
          background: #91a9bb;
        }

        #servoMotionTrainer .smTarget {
          position: absolute;
          top: 11px;
          bottom: 9px;
          border-left: 2px dashed #f5c451;
          left: 0;
        }

        #servoMotionTrainer .smCarriage {
          position: absolute;
          top: 21px;
          left: 0;
          width: 37px;
          height: 38px;
          background: #59addd;
          border: 2px solid #c8edff;
          border-radius: 5px;
          transform: translateX(-50%);
          box-shadow: 0 2px 8px #0008;
        }

        #servoMotionTrainer .smBits {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 8px;
        }

        #servoMotionTrainer .smBit {
          text-align: center;
          background: #122f42;
          border: 1px solid #496c81;
          border-radius: 6px;
          padding: 9px 5px;
        }

        #servoMotionTrainer .smBit strong {
          display: block;
          margin-top: 4px;
          color: #aab9c6;
        }

        #servoMotionTrainer .smBit strong.on {
          color: #65efa2;
        }

        #servoMotionTrainer .smMessage {
          padding: 12px;
          background: #233d50;
          border-left: 4px solid #f3bd5d;
          border-radius: 5px;
          line-height: 1.5;
        }

        #servoMotionTrainer li {
          margin: 8px 0;
          line-height: 1.5;
        }
      </style>

      <h3>Motion Programming — Studio 5000</h3>

      <p class="footNote">
        Practice axis enable, commanded motion,
        instruction bits, and stopping.
        Browser-only training model.
      </p>

      <details>
        <summary>Motion Instruction Reference</summary>

        <ul>
          <li>
            <b>MSO</b> — Motion Servo On:
            enables closed-loop servo control.
          </li>
          <li>
            <b>MAM</b> — Motion Axis Move:
            starts an absolute or incremental move.
          </li>
          <li>
            <b>MAS</b> — Motion Axis Stop:
            initiates a programmed stop.
          </li>
          <li>
            <b>MSF</b> — Motion Servo Off:
            disables servo control.
          </li>
          <li>
            <b>MAFR</b> — Motion Axis Fault Reset:
            clears resettable motion faults.
          </li>
        </ul>

        <p class="footNote">
          Real Logix motion instructions normally use
          their own MOTION_INSTRUCTION control tags.
        </p>
      </details>

      <details>
        <summary>
          Interactive MSO / MAM / MAS / MSF Trainer
        </summary>

        <h4>Virtual Axis 01</h4>

        <div class="smTrack" id="smTrack">
          <div class="smRail"></div>
          <div class="smTarget" id="smTargetMark"></div>
          <div class="smCarriage" id="smCarriage"></div>
        </div>

        <p class="footNote">
          0 mm to 1000 mm.
          Gold marker = target position.
          Blue carriage = actual position.
        </p>

        <div class="smGrid">
          <label>Move Type
            <select id="smMoveType">
              <option value="absolute">Absolute</option>
              <option value="incremental">Incremental</option>
            </select>
          </label>

          <label>Position / Distance (mm)
            <input id="smTarget"
                   type="number"
                   value="700"
                   step="any"
                   required>
          </label>

          <label>Speed (mm/s)
            <input id="smSpeed"
                   type="number"
                   value="200"
                   min="10"
                   max="500"
                   step="any"
                   required>
          </label>
        </div>

        <div class="smButtons">
          <button id="smMSO" type="button">
            MSO — ENABLE
          </button>

          <button id="smMAM" type="button">
            MAM — MOVE
          </button>

          <button id="smMAS" type="button">
            MAS — STOP
          </button>

          <button id="smMSF" type="button">
            MSF — DISABLE
          </button>

          <button id="smFault" type="button">
            INJECT AXIS FAULT
          </button>

          <button id="smMAFR" type="button">
            MAFR — RESET FAULT
          </button>
        </div>

        <div class="smGrid">
          <div class="smStat">
            <small>Axis State</small>
            <strong id="smState">DISABLED</strong>
          </div>

          <div class="smStat">
            <small>Actual Position</small>
            <strong id="smActual">0.0 mm</strong>
          </div>

          <div class="smStat">
            <small>Target Position</small>
            <strong id="smGoal">0.0 mm</strong>
          </div>

          <div class="smStat">
            <small>Velocity</small>
            <strong id="smVelocity">0.0 mm/s</strong>
          </div>
        </div>

        <h4>MAM Instruction Status</h4>

        <div class="smBits">
          <div class="smBit">
            DN
            <strong id="smDN">OFF</strong>
          </div>

          <div class="smBit">
            IP
            <strong id="smIP">OFF</strong>
          </div>

          <div class="smBit">
            PC
            <strong id="smPC">OFF</strong>
          </div>

          <div class="smBit">
            ER
            <strong id="smER">OFF</strong>
          </div>
        </div>

        <p class="footNote">
          DN = instruction successfully initiated.
          IP = move in process.
          PC = commanded endpoint reached.
          ER = instruction error.
        </p>

        <p class="smMessage"
           id="smMessage"
           aria-live="polite">
          Press MSO to enable the virtual axis.
        </p>
      </details>

      <details>
        <summary>Motion Programming — Field Checklist</summary>

        <ol>
          <li>
            Confirm controller and Kinetix drive models,
            firmware, and supported motion axis type.
          </li>
          <li>
            Check axis configuration, motor feedback,
            and engineering units.
          </li>
          <li>
            Verify drive-ready, safety and power conditions
            before enabling torque.
          </li>
          <li>
            Use MSO to enable the servo.
          </li>
          <li>
            Issue a valid MAM motion command.
          </li>
          <li>
            Monitor axis position, velocity,
            and DN/IP/PC/ER instruction status.
          </li>
          <li>
            Use MAS for controlled stopping.
          </li>
          <li>
            Verify the axis has stopped before MSF.
          </li>
          <li>
            Correct motion faults before resetting
            and restarting the equipment.
          </li>
        </ol>

        <p class="footNote">
          Training reference only. Real machine movement
          requires approved safety procedures.
          MSF is not a safety-rated stop.
        </p>
      </details>
    </section>
  `;
}

function servoMotionInit() {
  const root = document.getElementById(
    'servoMotionTrainer'
  );

  if (!root || root.dataset.ready === '1') return;

  root.dataset.ready = '1';

  const el = id => root.querySelector('#' + id);

  const s = {
    servo: false,
    pos: 0,
    goal: 0,
    velocity: 0,
    mode: 'idle',
    fault: '',
    last: performance.now(),

    bits: {
      DN: false,
      IP: false,
      PC: false,
      ER: false
    },

    message: 'Press MSO to enable the virtual axis.'
  };

  const clamp = (v, lo, hi) =>
    Math.max(lo, Math.min(hi, v));

  const near = (a, b) =>
    Math.abs(a - b) < 0.15;

  function render() {
    const displayState = s.fault
      ? 'FAULT'
      : !s.servo
        ? 'DISABLED'
        : s.mode === 'move'
          ? 'MOVING'
          : s.mode === 'stop'
            ? 'STOPPING'
            : 'READY';

    el('smState').textContent = displayState;

    el('smActual').textContent =
      s.pos.toFixed(1) + ' mm';

    el('smGoal').textContent =
      s.goal.toFixed(1) + ' mm';

    el('smVelocity').textContent =
      s.velocity.toFixed(1) + ' mm/s';

    // Position the carriage within the track.
    const track = el('smTrack');

    const available = Math.max(
      0,
      track.clientWidth - 44
    );

    const left =
      22 + available * s.pos / 1000;

    const targetLeft =
      22 + available * s.goal / 1000;

    el('smCarriage').style.left =
      left + 'px';

    el('smTargetMark').style.left =
      targetLeft + 'px';

    // Update MAM status bits.
    for (const name of ['DN', 'IP', 'PC', 'ER']) {
      const bit = el('sm' + name);

      bit.textContent =
        s.bits[name] ? 'ON' : 'OFF';

      bit.classList.toggle(
        'on',
        s.bits[name]
      );
    }

    el('smMessage').textContent = s.message;
  }

  // MSO — Servo Enable
  el('smMSO').addEventListener('click', () => {
    if (s.fault) {
      s.message =
        'Clear the fault before enabling.';

      render();
      return;
    }

    s.servo = true;

    s.message =
      'MSO accepted — servo enabled. Ready for MAM.';

    render();
  });

  // MAM — Motion Axis Move
  el('smMAM').addEventListener('click', () => {
    const amount = Number(
      el('smTarget').value
    );

    const speed = Number(
      el('smSpeed').value
    );

    const target =
      el('smMoveType').value === 'absolute'
        ? amount
        : s.pos + amount;

    if (
      !s.servo ||
      s.fault ||
      s.mode !== 'idle' ||
      !el('smTarget').value.trim() ||
      !Number.isFinite(amount) ||
      !el('smSpeed').value.trim() ||
      !Number.isFinite(speed) ||
      speed < 10 ||
      speed > 500 ||
      target < 0 ||
      target > 1000
    ) {
      if (s.mode === 'idle') {
        s.bits.ER = true;
      }

      s.message =
        'MAM rejected: check servo enable, ' +
        'fault, idle state, speed, and travel limits.';

      render();
      return;
    }

    s.goal = target;

    s.bits = {
      DN: false,
      IP: false,
      PC: false,
      ER: false
    };

    // DN indicates accepted/initiated.
    s.bits.DN = true;

    s.bits.IP = !near(s.pos, target);
    s.bits.PC = near(s.pos, target);

    s.mode = s.bits.IP
      ? 'move'
      : 'idle';

    s.velocity = 0;

    s.message = s.bits.IP
      ? 'MAM accepted. DN is ON while the move is in process.'
      : 'Already at target. MAM.PC = 1.';

    render();
  });

  // MAS — Controlled Motion Stop
  el('smMAS').addEventListener('click', () => {
    if (!s.servo || s.fault) {
      s.message =
        'MAS unavailable: axis disabled or faulted.';

      render();
      return;
    }

    if (s.mode === 'move') {
      s.mode = 'stop';

      s.bits.IP = false;
      s.bits.PC = false;

      s.message =
        'MAS initiated. Decelerating with servo enabled.';

    } else if (s.mode === 'idle') {
      s.message =
        'Axis already stationary. Servo stays enabled.';
    }

    render();
  });

  // MSF — Servo Disable
  el('smMSF').addEventListener('click', () => {
    if (
      s.mode !== 'idle' ||
      Math.abs(s.velocity) > 0.1
    ) {
      s.message =
        'Training interlock: use MAS and ' +
        'verify zero speed before MSF.';

      render();
      return;
    }

    s.servo = false;

    s.message =
      'MSF accepted — servo disabled at standstill.';

    render();
  });

  // Inject a virtual axis fault.
  el('smFault').addEventListener('click', () => {
    s.fault = 'Simulated axis feedback fault';

    s.mode = 'idle';
    s.velocity = 0;
    s.servo = false;

    s.bits.IP = false;
    s.bits.PC = false;

    s.message =
      'FAULT: simulated feedback loss. ' +
      'Investigate cause, then press MAFR.';

    render();
  });

  // MAFR — Motion Axis Fault Reset
  el('smMAFR').addEventListener('click', () => {
    if (!s.fault) {
      s.message =
        'No axis fault to reset.';

      render();
      return;
    }

    s.fault = '';

    s.bits = {
      DN: false,
      IP: false,
      PC: false,
      ER: false
    };

    s.goal = s.pos;

    s.message =
      'MAFR demonstration complete. ' +
      'Axis remains disabled; use MSO to enable.';

    render();
  });

  function animate(now) {
    if (!root.isConnected) return;

    const dt = clamp(
      (now - s.last) / 1000,
      0,
      0.05
    );

    s.last = now;

    const acceleration = 350;

    if (s.mode === 'move') {
      const distance = s.goal - s.pos;

      const maxSpeed = clamp(
        Number(el('smSpeed').value) || 200,
        10,
        500
      );

      const desired =
        Math.sign(distance) *
        Math.min(
          maxSpeed,
          Math.sqrt(
            2 * acceleration * Math.abs(distance)
          )
        );

      const step = acceleration * dt;

      s.velocity += clamp(
        desired - s.velocity,
        -step,
        step
      );

      const delta = s.velocity * dt;

      if (
        near(s.pos, s.goal) ||
        (
          Math.sign(delta) === Math.sign(distance) &&
          Math.abs(delta) >= Math.abs(distance)
        )
      ) {
        s.pos = s.goal;
        s.velocity = 0;
        s.mode = 'idle';

        s.bits.IP = false;
        s.bits.PC = true;

        s.message =
          'MAM complete: endpoint reached. PC = 1.';

      } else {
        s.pos = clamp(
          s.pos + delta,
          0,
          1000
        );
      }

    } else if (s.mode === 'stop') {
      const step = acceleration * dt;

      s.velocity -=
        Math.sign(s.velocity) *
        Math.min(
          Math.abs(s.velocity),
          step
        );

      s.pos = clamp(
        s.pos + s.velocity * dt,
        0,
        1000
      );

      if (Math.abs(s.velocity) < 0.1) {
        s.velocity = 0;
        s.mode = 'idle';
        s.goal = s.pos;

        s.message =
          'MAS complete. Axis stopped; ' +
          'servo remains enabled.';
      }
    }

    render();
    requestAnimationFrame(animate);
  }

  render();
  requestAnimationFrame(animate);
}
