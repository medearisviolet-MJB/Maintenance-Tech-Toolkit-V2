'use strict';

// MTT V2 - Studio 5000 Motion Programming Trainer
// Simplified browser-only single-axis simulation.
function servoMotionHTML() {
  return `
    <section id="servoMotionTrainer" class="subpanel">
      <h3>Motion Programming — Studio 5000</h3>
      <p class="footNote">Practice axis enable, commanded motion, instruction bits and stopping. Browser-only training model; no hardware connection.</p>
      <details>
        <summary>Motion Instruction Reference</summary>
        <ul>
          <li><b>MSO</b> — Motion Servo On: enables closed-loop servo control.</li>
          <li><b>MAM</b> — Motion Axis Move: commands an absolute or incremental move.</li>
          <li><b>MAS</b> — Motion Axis Stop: initiates a programmed stop.</li>
          <li><b>MSF</b> — Motion Servo Off: disables servo control and drive output.</li>
          <li><b>MAFR</b> — Motion Axis Fault Reset: clears eligible axis faults without automatically enabling the axis.</li>
        </ul>
        <p class="footNote">Use separate MOTION_INSTRUCTION control tags for motion instructions. Actual execution, rung transitions and status depend on the instruction and axis configuration.</p>
      </details>
      <details>
        <summary>Interactive MSO / MAM / MAS / MSF Trainer</summary>
        <h4>Virtual Axis 01</h4>
        <div class="smTrack" id="smTrack">
          <div class="smRail"></div>
          <div class="smTarget" id="smTargetMark"></div>
          <div class="smCarriage" id="smCarriage"></div>
        </div>
        <p class="footNote">Travel: 0–1000 mm. Gold marker = target position. Blue carriage = actual position.</p>
        <div class="smGrid">
          <label for="smMoveType">Move Type
            <select id="smMoveType">
              <option value="absolute">Absolute</option>
              <option value="incremental">Incremental</option>
            </select>
          </label>
          <label for="smTarget">Position / Distance (mm)
            <input id="smTarget" type="number" value="700" step="any" required>
          </label>
          <label for="smSpeed">Speed (mm/s)
            <input id="smSpeed" type="number" value="200" min="10" max="500" step="any" required>
          </label>
        </div>
        <div class="smButtons">
          <button id="smMSO" type="button">MSO — ENABLE</button>
          <button id="smMAM" type="button">MAM — MOVE</button>
          <button id="smMAS" type="button">MAS — STOP</button>
          <button id="smMSF" type="button">MSF — DISABLE</button>
          <button id="smFault" type="button">INJECT AXIS FAULT</button>
          <button id="smMAFR" type="button">MAFR — RESET FAULT</button>
        </div>
        <div class="smGrid">
          <div class="smStat"><small>Axis State</small><strong id="smState">DISABLED</strong></div>
          <div class="smStat"><small>Actual Position</small><strong id="smActual">0.0 mm</strong></div>
          <div class="smStat"><small>Target Position</small><strong id="smGoal">0.0 mm</strong></div>
          <div class="smStat"><small>Velocity</small><strong id="smVelocity">0.0 mm/s</strong></div>
        </div>
        <h4>MAM Instruction Status</h4>
        <div class="smBits">
          <div class="smBit">DN<strong id="smDN">OFF</strong></div>
          <div class="smBit">IP<strong id="smIP">OFF</strong></div>
          <div class="smBit">PC<strong id="smPC">OFF</strong></div>
          <div class="smBit">ER<strong id="smER">OFF</strong></div>
        </div>
        <p class="footNote">DN = move accepted; IP = move in process; PC = commanded move completed; ER = instruction error. PC is not independent proof of actual load position or safe standstill.</p>
        <p class="footNote">Trainer assumptions: one move at a time, ideal feedback, speed captured at execution and fixed acceleration/deceleration of 350 mm/s². New moves use the retained position. No merging, homing, rung scans, inertia or real drive fault actions are modeled.</p>
        <p class="smMessage" id="smMessage" aria-live="polite">Press MSO to enable the virtual axis.</p>
      </details>
      <details>
        <summary>Motion Programming — Field Checklist</summary>
        <ol>
          <li>Confirm controller and drive models, firmware and supported axis type.</li>
          <li>Verify motor feedback, scaling, engineering units, position reference and travel limits.</li>
          <li>Check approved safety, drive-ready and power conditions before enabling torque.</li>
          <li>Use MSO only under the approved motion sequence.</li>
          <li>Validate MAM target, speed, acceleration, deceleration and path before execution.</li>
          <li>Monitor actual position, velocity and instruction status independently.</li>
          <li>Use the appropriate MAS stop configuration for programmed stopping.</li>
          <li>Verify standstill and load support before disabling servo control.</li>
          <li>Correct the fault cause and follow the approved recovery sequence before restarting.</li>
        </ol>
        <p class="footNote">Virtual training only. MSF during motion may cause uncontrolled stopping. The standstill interlock here is a trainer rule. MAS, MSF, STO and zero speed do not establish electrical or mechanical isolation. Follow approved LOTO, stored-energy control and load-support procedures before servicing.</p>
      </details>
    </section>`;
}

function servoMotionInit() {
  const root = document.getElementById('servoMotionTrainer');
  if (!root || root.dataset.ready === '1') return;
  root.dataset.ready = '1';
  const el = id => root.querySelector('#' + id);
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const bits = (DN = false, IP = false, PC = false, ER = false) => ({ DN, IP, PC, ER });
  const acceleration = 350;
  let frame = null;
  const s = {
    servo: false, pos: 0, goal: 0, velocity: 0, speed: 200,
    mode: 'idle', fault: '', last: 0, bits: bits(),
    message: 'Press MSO to enable the virtual axis.'
  };

  function render() {
    el('smState').textContent = s.fault ? 'FAULT' : !s.servo ? 'DISABLED' :
      s.mode === 'move' ? 'MOVING' : s.mode === 'stop' ? 'STOPPING' : 'READY';
    el('smActual').textContent = s.pos.toFixed(1) + ' mm';
    el('smGoal').textContent = s.goal.toFixed(1) + ' mm';
    el('smVelocity').textContent = s.velocity.toFixed(1) + ' mm/s';
    const left = p => `calc(${p / 10}% + ${22 - 44 * p / 1000}px)`;
    el('smCarriage').style.left = left(s.pos);
    el('smTargetMark').style.left = left(s.goal);
    for (const name of ['DN', 'IP', 'PC', 'ER']) {
      const bit = el('sm' + name);
      bit.textContent = s.bits[name] ? 'ON' : 'OFF';
      bit.classList.toggle('on', s.bits[name]);
    }
    if (el('smMessage').textContent !== s.message) el('smMessage').textContent = s.message;
  }

  function message(text) {
    s.message = text;
    render();
  }

  function endFrame() {
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
  }

  function startFrame() {
    if (frame !== null) return;
    s.last = performance.now();
    frame = requestAnimationFrame(animate);
  }

  // MSO — Servo Enable
  el('smMSO').addEventListener('click', () => {
    if (s.fault) return message('Clear the fault before enabling.');
    if (s.servo) return message('Servo already enabled.');
    s.servo = true;
    message('MSO accepted — servo enabled. Ready for MAM.');
  });

  // MAM — Motion Axis Move
  el('smMAM').addEventListener('click', () => {
    if (s.mode !== 'idle') return message('Training interlock: wait for motion to finish or use MAS.');
    const rawAmount = el('smTarget').value.trim();
    const rawSpeed = el('smSpeed').value.trim();
    const amount = Number(rawAmount), speed = Number(rawSpeed);
    const target = el('smMoveType').value === 'absolute' ? amount : s.pos + amount;
    s.bits = bits();
    if (!s.servo || s.fault || !rawAmount || !rawSpeed ||
      !Number.isFinite(target) || !Number.isFinite(speed) ||
      speed < 10 || speed > 500 || target < 0 || target > 1000) {
      s.bits.ER = true;
      return message('MAM rejected: check enable, fault, speed and travel limits.');
    }
    s.goal = target;
    s.speed = speed;
    s.velocity = 0;
    const moving = s.pos !== target;
    s.bits = bits(true, moving, !moving);
    s.mode = moving ? 'move' : 'idle';
    message(moving ? 'MAM accepted. DN and IP are ON.' : 'Already at target. MAM.PC = 1.');
    if (moving) startFrame();
  });

  // MAS — Controlled Motion Stop
  el('smMAS').addEventListener('click', () => {
    if (!s.servo || s.fault) return message('MAS unavailable: axis disabled or faulted.');
    if (s.mode === 'stop') return message('MAS already active.');
    if (s.mode === 'idle') return message('Axis already stationary. Servo stays enabled.');
    s.mode = 'stop';
    s.bits.IP = false;
    s.bits.PC = false;
    message('MAS initiated. Decelerating with servo enabled.');
    startFrame();
  });

  // MSF — Servo Disable (trainer standstill interlock)
  el('smMSF').addEventListener('click', () => {
    if (s.mode !== 'idle' || s.velocity !== 0) return message('Training interlock: use MAS and verify zero speed before MSF.');
    s.servo = false;
    message(s.fault ? 'Servo remains disabled; axis fault active.' : 'MSF accepted — servo disabled at standstill.');
  });

  // Inject a virtual axis fault
  el('smFault').addEventListener('click', () => {
    endFrame();
    s.fault = 'Simulated axis feedback fault';
    if (s.mode !== 'idle') {
      s.bits.IP = false;
      s.bits.PC = false;
    }
    s.mode = 'idle';
    s.velocity = 0;
    s.servo = false;
    s.goal = s.pos;
    message('FAULT: simulated feedback loss. Virtual motion frozen; actual machine stopping is not modeled.');
  });

  // MAFR — Motion Axis Fault Reset
  el('smMAFR').addEventListener('click', () => {
    if (!s.fault) return message('No axis fault to reset.');
    s.fault = '';
    s.bits = bits(); // Training reset, not a real instruction-tag reset.
    s.goal = s.pos;
    message('MAFR demonstration: fault and trainer bits cleared. Axis disabled; use MSO to enable.');
  });

  function animate(now) {
    frame = null;
    if (!root.isConnected || s.mode === 'idle') return;
    const dt = clamp((now - s.last) / 1000, 0, 0.05);
    s.last = now;
    const step = acceleration * dt;
    if (s.mode === 'move') {
      const distance = s.goal - s.pos;
      const desired = Math.sign(distance) * Math.min(s.speed, Math.sqrt(2 * acceleration * Math.abs(distance)));
      s.velocity += clamp(desired - s.velocity, -step, step);
      const delta = s.velocity * dt;
      if (Math.abs(delta) >= Math.abs(distance) && Math.sign(delta) === Math.sign(distance)) {
        s.pos = s.goal;
        s.velocity = 0;
        s.mode = 'idle';
        s.bits.IP = false;
        s.bits.PC = true;
        s.message = 'MAM complete: virtual endpoint reached. PC = 1.';
      } else {
        s.pos = clamp(s.pos + delta, 0, 1000);
      }
    } else if (s.mode === 'stop') {
      const oldVelocity = s.velocity;
      s.velocity -= Math.sign(s.velocity) * Math.min(Math.abs(s.velocity), step);
      const stopTime = Math.min(dt, Math.abs(oldVelocity) / acceleration);
      s.pos = clamp(s.pos + (oldVelocity + s.velocity) * stopTime / 2, 0, 1000);
      if (s.velocity === 0 || s.pos === 0 || s.pos === 1000) {
        s.velocity = 0;
        s.mode = 'idle';
        s.goal = s.pos;
        s.message = 'MAS complete. Axis stopped; servo remains enabled.';
      }
    }
    render();
    if (s.mode !== 'idle') frame = requestAnimationFrame(animate);
  }

  render();
}