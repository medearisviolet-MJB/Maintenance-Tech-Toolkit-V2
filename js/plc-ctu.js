'use strict';

// Maintenance Tech Toolkit V2
// CTU — Count Up Simulator

function plcCtuInit() {
  const root = document.getElementById('plcTimerTrainer');
  if (!root || root.querySelector('#plcCtuTrainer')) return;
  root.insertAdjacentHTML('beforeend', `

    <details id="plcCtuTrainer" class="mttCalcDetails">

      <summary>CTU — Count Up Counter</summary>

      <p class="footNote">
        The counter increments once per FALSE-to-TRUE
        input transition. DN turns ON when ACC reaches PRE.

        Counting continues beyond PRE. INPUT OFF retains ACC.

        Reset the trainer before changing the preset.
      </p>

      <div class="cards">

        <div class="stat">
          <small>Count Enable / CU</small>
          <strong id="ctuCU">OFF</strong>
        </div>

        <div class="stat">
          <small>Done / DN</small>
          <strong id="ctuDN">OFF</strong>
        </div>

        <div class="stat">
          <small>Output OTE</small>
          <strong id="ctuOTE">OFF</strong>
        </div>

      </div>

      <div class="subpanel">

        <h3>Counter Controls</h3>

        <label for="ctuPreset" class="footNote">
          Counter Preset
        </label>

        <input id="ctuPreset" type="number"
               value="5" min="1" max="9999" step="1"
               style="max-width:140px;padding:9px">

        <div style="display:flex;gap:8px;
                    flex-wrap:wrap;margin-top:12px">

          <button type="button" class="helpbtn"
                  id="ctuPulse">PULSE SENSOR</button>

          <button type="button" class="helpbtn"
                  id="ctuOn">INPUT ON</button>

          <button type="button" class="helpbtn"
                  id="ctuOff">INPUT OFF</button>

          <button type="button" class="helpbtn"
                  id="ctuReset">RESET (RES)</button>

        </div>

        <p id="ctuStatus" class="footNote"
           aria-live="polite">
          Ready. Pulse the sensor to begin counting.
        </p>

      </div>

      <div class="subpanel">

        <h3>Live Counter Data</h3>

        <div class="taggrid">

          <div class="tag">
            <span class="tagName">CTU.PRE</span>
            <strong id="ctuPRE">5</strong>
          </div>

          <div class="tag">
            <span class="tagName">CTU.ACC</span>
            <strong id="ctuACC">0</strong>
          </div>

        </div>

        <div class="progress" style="margin-top:12px">
          <span id="ctuProgress" style="width:0%"></span>
        </div>

      </div>

      <div class="subpanel">

        <h3>Live Ladder-Style Rungs</h3>

        <div class="rung" id="ctuRung0">
          Rung 0: XIC Photoeye ───── CTU Product_Count
        </div>

        <div class="rung" id="ctuRung1"
             style="margin-top:10px">
          Rung 1: XIC Product_Count.DN
          ───── OTE Batch_Complete
        </div>

        <div class="rung" style="margin-top:10px">
          Rung 2: XIC Reset_PB
          ───── RES Product_Count
        </div>

        <p class="footNote">
          Green indicates a true modeled rung condition.

          The trainer starts with the input OFF, after
          a modeled false rung execution, not during prescan.

          RESET clears ACC and also turns the simulated input OFF.

          A real RES does not turn off the external sensor.

          The RES rung is shown for reference, not live scan execution.

          Preset editing requires a reset once counting begins.

          ACC stops at the signed DINT maximum (2147483647)
          in this trainer. Overflow, underflow, external tag writes,
          PLC scan timing and retention across page reloads
          are not simulated.
        </p>

      </div>

    </details>
  `);


  // TRAINER INITIALIZATION

  const panel = root.querySelector('#plcCtuTrainer');
  const el = id => panel.querySelector('#' + id);
  const MAX_ACC = 2147483647;
  const s = {
    input: false,
    pre: 5,
    acc: 0,
    limited: false,
    message: 'Ready. Pulse the sensor to begin counting.'
  };
  let pulseTimeout = null;


  // VALIDATE COUNTER PRESET

  function readPreset() {
    const input = el('ctuPreset');
    const value = Number(input.value);
    return input.value.trim() !== '' &&
      Number.isInteger(value) &&
      value >= 1 &&
      value <= 9999
      ? value
      : null;
  }


  // LOCK PRESET WHILE RETAINING COUNT

  const presetLocked = () =>
    s.input || s.acc > 0;


  // RENDER COUNTER STATE

  function render() {
    const locked = presetLocked();
    const valid =
      locked || readPreset() !== null;
    const cu = s.input;
    const dn = s.acc >= s.pre;


    // STATUS BITS

    for (const [id, active] of Object.entries({
      ctuCU: cu,
      ctuDN: dn,
      ctuOTE: dn
    })) {
      const node = el(id);
      node.textContent = active ? 'ON' : 'OFF';
      node.style.color =
        active ? '#55d693' : '#94a3b8';
    }


    // LIVE COUNTER DATA

    el('ctuPRE').textContent = s.pre;
    el('ctuACC').textContent = s.acc;
    el('ctuProgress').style.width =
      `${Math.min(100, s.acc / s.pre * 100)}%`;


    // LADDER RUNG STATUS

    el('ctuRung0').classList.toggle(
      'live',
      cu
    );

    el('ctuRung1').classList.toggle(
      'live',
      dn
    );


    // OPERATOR CONTROL RESTRICTIONS

    el('ctuPreset').disabled = locked;
    el('ctuPulse').disabled =
      cu || !valid || s.limited;
    el('ctuOn').disabled =
      cu || !valid || s.limited;
    el('ctuOff').disabled = !cu;


    // STATUS MESSAGE

    el('ctuStatus').textContent = !valid
      ? 'Enter a whole-number preset from 1 to 9999. PRE shows the last valid value.'
      : s.limited
        ? 'Training count limit reached. DINT overflow is not simulated. Reset to continue.'
        : dn
          ? `${s.message} Batch_Complete is ON.`
          : s.message;
  }


  // INPUT TRANSITION LOGIC

  function setInput(value) {
    if (value && !s.input) {
      if (s.limited) return;
      if (!presetLocked()) {
        const pre = readPreset();
        if (pre === null) {
          render();
          return;
        }
        s.pre = pre;
      }
      // Increment once per rising edge.
      if (s.acc < MAX_ACC) {
        s.acc += 1;
      }
      s.limited = s.acc >= MAX_ACC;
      s.message =
        `Rising edge detected. Count = ${s.acc}.`;
    } else if (value && s.input) {
      s.message =
        'Input already ON. No new count.';
    } else {
      s.message =
        'Input OFF. Ready for next rising edge.';
    }
    s.input = value;
    render();
  }


  // CANCEL PENDING SENSOR RELEASE

  function cancelPulse() {
    clearTimeout(pulseTimeout);
    pulseTimeout = null;
  }


  // PULSE — ONE RISING EDGE AND AUTOMATIC RELEASE

  el('ctuPulse').addEventListener('click', () => {
    if (
      s.input ||
      s.limited ||
      (!presetLocked() && readPreset() === null)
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

  el('ctuOn').addEventListener('click', () => {
    if (s.input || s.limited) return;
    cancelPulse();
    setInput(true);
  });


  // INPUT OFF — PREPARE FOR NEXT RISING EDGE

  el('ctuOff').addEventListener('click', () => {
    cancelPulse();
    setInput(false);
  });


  // RESET — MODELED RES PLUS INPUT OFF

  el('ctuReset').addEventListener('click', () => {
    cancelPulse();
    s.input = false;
    s.acc = 0;
    s.limited = false;
    const pre = readPreset();
    if (pre !== null) {
      s.pre = pre;
    }
    s.message = 'Counter reset. ACC = 0.';
    render();
  });


  // PRESET ADJUSTMENT

  el('ctuPreset').addEventListener('input', () => {
    if (presetLocked()) return;
    const pre = readPreset();
    if (pre !== null) {
      s.pre = pre;
    }
    render();
  });


  // INITIAL DISPLAY

  const initialPreset = readPreset();
  if (initialPreset !== null) {
    s.pre = initialPreset;
  }
  render();
}