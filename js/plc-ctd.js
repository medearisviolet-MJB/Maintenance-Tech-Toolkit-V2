'use strict';

// Maintenance Tech Toolkit V2
// CTD — Count Down Training Simulator

function plcCtdInit() {
  const root = document.getElementById('plcTimerTrainer');
  if (!root || root.querySelector('#plcCtdTrainer')) return;
  root.insertAdjacentHTML('beforeend', `

    <details id="plcCtdTrainer" class="mttCalcDetails">

      <summary>CTD — Count Down Counter</summary>

      <p class="footNote">
        Load a batch count, then pulse the sensor to decrement ACC.

        Each FALSE-to-TRUE transition subtracts one.

        Counting continues below zero. Reset before changing PRE.
      </p>

      <div class="cards">

        <div class="stat">
          <small>Count Down / CD</small>
          <strong id="ctdCD">OFF</strong>
        </div>

        <div class="stat">
          <small>Counter / DN</small>
          <strong id="ctdDN">OFF</strong>
        </div>

        <div class="stat">
          <small>Batch Empty</small>
          <strong id="ctdEmpty">ON</strong>
        </div>

      </div>

      <div class="subpanel">

        <h3>Counter Controls</h3>

        <label for="ctdPreset" class="footNote">
          Batch Size / Preset
        </label>

        <input id="ctdPreset" type="number"
               value="5" min="1" max="9999" step="1"
               style="max-width:140px;padding:9px">

        <div style="display:flex;gap:8px;
                    flex-wrap:wrap;margin-top:12px">

          <button type="button" class="helpbtn"
                  id="ctdLoad">LOAD BATCH</button>

          <button type="button" class="helpbtn"
                  id="ctdPulse">PULSE SENSOR</button>

          <button type="button" class="helpbtn"
                  id="ctdOn">INPUT ON</button>

          <button type="button" class="helpbtn"
                  id="ctdOff">INPUT OFF</button>

          <button type="button" class="helpbtn"
                  id="ctdReset">RESET (RES)</button>

        </div>

        <p id="ctdStatus" class="footNote"
           aria-live="polite">
          Ready. Load a batch to begin.
        </p>

      </div>

      <div class="subpanel">

        <h3>Live Counter Data</h3>

        <div class="taggrid">

          <div class="tag">
            <span class="tagName">CTD.PRE</span>
            <strong id="ctdPRE">5</strong>
          </div>

          <div class="tag">
            <span class="tagName">CTD.ACC</span>
            <strong id="ctdACC">0</strong>
          </div>

        </div>

        <div class="progress" style="margin-top:12px">
          <span id="ctdProgress"
                style="width:0%"></span>
        </div>

        <p class="footNote">
          Bar indicates remaining count relative to PRE.
        </p>

      </div>

      <div class="subpanel">

        <h3>Live Ladder-Style Rungs</h3>

        <div class="rung" id="ctdRung0">
          Rung 0: XIC Exit_Photoeye
          ───── CTD Parts_Remaining
        </div>

        <div class="rung" id="ctdRung1"
             style="margin-top:10px">
          Rung 1: LEQ Parts_Remaining.ACC 0
          ───── OTE Batch_Empty
        </div>

        <div class="rung" id="ctdRung2"
             style="margin-top:10px">
          Rung 2: XIC Parts_Remaining.DN
          ───── OTE At_Or_Above_Preset
        </div>

        <div class="rung" style="margin-top:10px">
          Rung 3: XIC Load_Batch
          ───── MOV Parts_Remaining.PRE Parts_Remaining.ACC
        </div>

        <div class="rung" style="margin-top:10px">
          Rung 4: XIC Reset_PB
          ───── RES Parts_Remaining
        </div>

        <p class="footNote">
          With no overflow or underflow, CTD.DN
          indicates ACC is at or above PRE.

          Batch_Empty is a separate ACC &lt;= 0
          comparison, not proof of an empty machine.

          The trainer starts after a modeled false
          rung execution, not during prescan.

          LOAD BATCH models MOV with the input OFF.

          RESET models RES and also turns the
          simulated sensor OFF. A real RES does
          not turn off a sensor.

          The MOV and RES rungs are illustrative;
          full PLC scan order is not simulated.

          Preset editing is locked after loading
          or counting until RESET.

          ACC is capped at the signed DINT
          minimum (-2147483648).

          Overflow, underflow, external tag writes
          and page-reload retention are not simulated.
        </p>

      </div>

    </details>
  `);


  // TRAINER INITIALIZATION

  const panel = root.querySelector('#plcCtdTrainer');
  const el = id => panel.querySelector('#' + id);
  const MIN_ACC = -2147483648;
  const s = {
    input: false,
    pre: 5,
    acc: 0,
    started: false,
    limited: false,
    message: 'Ready. Load a batch to begin.'
  };
  let pulseTimeout = null;

  // VALIDATE COUNTER PRESET

  function readPreset() {
    const input = el('ctdPreset');
    const value = Number(input.value);
    return input.value.trim() !== '' &&
      Number.isInteger(value) &&
      value >= 1 &&
      value <= 9999
      ? value
      : null;
  }

  // PRESET EDITING RESTRICTION

  function presetLocked() {
    return s.started || s.input;
  }

  // RENDER COUNTER STATE

  function render() {
    const locked = presetLocked();
    const valid =
      locked || readPreset() !== null;
    const cd = s.input;
    const dn = s.acc >= s.pre;
    const empty = s.acc <= 0;

    // STATUS BITS

    for (const [id, active] of Object.entries({
      ctdCD: cd,
      ctdDN: dn,
      ctdEmpty: empty
    })) {
      const node = el(id);
      node.textContent = active ? 'ON' : 'OFF';
      node.style.color =
        active ? '#55d693' : '#94a3b8';
    }

    // LIVE COUNTER DATA

    el('ctdPRE').textContent = s.pre;
    el('ctdACC').textContent = s.acc;
    el('ctdProgress').style.width =
      `${Math.max(
        0,
        Math.min(100, s.acc / s.pre * 100)
      )}%`;


    // LADDER RUNG STATUS

    el('ctdRung0').classList.toggle(
      'live',
      cd
    );
    el('ctdRung1').classList.toggle(
      'live',
      empty
    );
    el('ctdRung2').classList.toggle(
      'live',
      dn
    );


    // OPERATOR CONTROL RESTRICTIONS

    el('ctdPreset').disabled = locked;
    el('ctdLoad').disabled =
      cd || !valid || s.limited;
    el('ctdPulse').disabled =
      cd || !valid || s.limited;
    el('ctdOn').disabled =
      cd || !valid || s.limited;
    el('ctdOff').disabled = !cd;

    // STATUS MESSAGE

    el('ctdStatus').textContent = !valid
      ? 'Enter a whole-number preset from 1 to 9999. PRE shows the last valid value.'
      : s.limited
        ? 'DINT minimum reached. Underflow is not simulated. Reset to continue.'
        : s.message;
  }

  // ACCEPT VALID PRESET

  function acceptPreset() {
    if (presetLocked()) return true;
    const pre = readPreset();
    if (pre === null) {
      render();
      return false;
    }
    s.pre = pre;
    return true;
  }

  // INPUT TRANSITION LOGIC

  function setInput(value) {
    if (value && !s.input) {
      if (s.limited || !acceptPreset()) return;
      s.started = true;

      // Decrement once per rising edge.

      if (s.acc > MIN_ACC) {
        s.acc -= 1;
      }
      s.limited = s.acc === MIN_ACC;

      // COUNTER STATUS MESSAGE

      s.message = s.acc === 0
        ? 'Batch empty comparison true. ACC = 0.'
        : s.acc < 0
          ? `ACC = ${s.acc}. Counter continued below zero.`
          : `Rising edge detected. ACC = ${s.acc}.`;
    } else if (value && s.input) {
      s.message =
        'Input already ON. No new count.';
    } else {
      s.message =
        `Input OFF. ACC retained at ${s.acc}.`;
    }
    s.input = value;
    render();
  }

  // CANCEL PENDING SENSOR RELEASE

  function cancelPulse() {
    clearTimeout(pulseTimeout);
    pulseTimeout = null;
  }

  // LOAD BATCH — MODELED MOV INSTRUCTION

  el('ctdLoad').addEventListener('click', () => {
    if (
      s.input ||
      s.limited ||
      !acceptPreset()
    ) return;
    cancelPulse();
    s.started = true;
    s.acc = s.pre;
    s.message =
      `Batch loaded: ${s.acc} products remaining.`;
    render();
  });

  // PULSE — ONE RISING EDGE AND AUTOMATIC RELEASE

  el('ctdPulse').addEventListener('click', () => {
    if (
      s.input ||
      s.limited ||
      !acceptPreset()
    ) return;
    cancelPulse();
    setInput(true);
    pulseTimeout = setTimeout(() => {
      pulseTimeout = null;
      if (panel.isConnected) {
        setInput(false);
      }
    }, 200);
  });

  // INPUT ON — MAINTAINED SENSOR STATE

  el('ctdOn').addEventListener('click', () => {
    if (
      s.input ||
      s.limited ||
      !acceptPreset()
    ) return;
    cancelPulse();
    setInput(true);
  });

  // INPUT OFF — PREPARE FOR NEXT RISING EDGE

  el('ctdOff').addEventListener('click', () => {
    cancelPulse();
    setInput(false);
  });

  // RESET — MODELED RES PLUS INPUT OFF

  el('ctdReset').addEventListener('click', () => {
    cancelPulse();
    s.input = false;
    s.acc = 0;
    s.started = false;
    s.limited = false;
    const pre = readPreset();
    if (pre !== null) {
      s.pre = pre;
    }
    s.message = 'Counter reset. ACC = 0.';
    render();
  });


  // PRESET ADJUSTMENT

  el('ctdPreset').addEventListener('input', () => {
    if (presetLocked()) return;
    acceptPreset();
    render();
  });


  // INITIAL DISPLAY

  acceptPreset();
  render();
}