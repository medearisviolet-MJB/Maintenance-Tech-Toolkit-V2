
'use strict';

// V2 — Retentive On-Delay Timer Simulator

function plcRtoInit() {
  const root = document.getElementById('plcTimerTrainer');
  if (!root || root.querySelector('#plcRtoTrainer')) return;
  root.insertAdjacentHTML('beforeend', `

    <details id="plcRtoTrainer" class="mttCalcDetails">

      <summary>RTO — Retentive On-Delay Timer</summary>

      <p class="footNote">
        Simulated Allen-Bradley Logix RTO using the
        millisecond-based TIMER structure.

        START accumulates time. STOP retains ACC and DN.
        START again to resume timing.

        RESET clears the retained state and disables
        the demo input.

        Reset the trainer before changing a retained preset.
      </p>

      <div class="cards">

        <div class="stat">
          <small>Enable / EN</small>
          <strong id="rtoEN">OFF</strong>
        </div>

        <div class="stat">
          <small>Timing / TT</small>
          <strong id="rtoTT">OFF</strong>
        </div>

        <div class="stat">
          <small>Done / DN</small>
          <strong id="rtoDN">OFF</strong>
        </div>

        <div class="stat">
          <small>Output OTE</small>
          <strong id="rtoOTE">OFF</strong>
        </div>

      </div>

      <div class="subpanel">

        <h3>Timer Controls</h3>

        <label class="footNote" for="rtoPreset">
          Preset (seconds)
        </label>

        <input id="rtoPreset" type="number"
               value="5" min="0.1" max="60" step="0.1"
               style="max-width:135px;padding:9px">

        <div style="display:flex;gap:8px;flex-wrap:wrap;
                    margin-top:12px">

          <button type="button" class="helpbtn"
                  id="rtoStart">START</button>

          <button type="button" class="helpbtn"
                  id="rtoStop">STOP</button>

          <button type="button" class="helpbtn"
                  id="rtoReset">RESET (RES)</button>

        </div>

        <p id="rtoStatus" class="footNote"
           aria-live="polite">
          Ready. Press START.
        </p>

      </div>

      <div class="subpanel">

        <h3>Live Timer Data</h3>

        <div class="taggrid">

          <div class="tag">
            <span class="tagName">RTO.PRE</span>
            <strong id="rtoPRE">5000 ms</strong>
          </div>

          <div class="tag">
            <span class="tagName">RTO.ACC</span>
            <strong id="rtoACC">0 ms</strong>
          </div>

        </div>

        <div class="progress" style="margin-top:12px">
          <span id="rtoProgress" style="width:0%"></span>
        </div>

      </div>

      <div class="subpanel">

        <h3>Live Ladder-Style Rungs</h3>

        <div class="rung" id="rtoRung0">
          Rung 0: XIC Demo_Enable ───── RTO Demo_RTO
        </div>

        <div class="rung" id="rtoRung1"
             style="margin-top:10px">
          Rung 1: XIC Demo_RTO.DN ───── OTE Process_Complete
        </div>

        <div class="rung" style="margin-top:10px">
          Rung 2: XIC Reset_PB ───── RES Demo_RTO
        </div>

        <p class="footNote">
          Green indicates a true modeled rung condition.

          RESET represents a momentary RES action and also
          turns the demo enable OFF. The RES rung is shown
          for reference, not live scan execution.

          A real RES does not clear the external enable signal;
          an enabled RTO can begin timing again after reset.

          Preset editing is locked while enabled or retaining time.

          ACC is capped at PRE in this demonstration.

          PLC scan order, external tag writes, faults and
          retention across page reloads are not simulated.
        </p>

      </div>

    </details>
  `);


  // TRAINER INITIALIZATION

  const panel = root.querySelector('#plcRtoTrainer');
  const el = id => panel.querySelector('#' + id);
  const s = {
    enabled: false,
    done: false,
    pre: 5000,
    acc: 0,
    last: performance.now()
  };


  // VALIDATE PRESET

  function readPreset() {
    const input = el('rtoPreset');
    const value = Number(input.value);
    if (
      input.value.trim() === '' ||
      !Number.isFinite(value) ||
      value < 0.1 ||
      value > 60
    ) {
      return null;
    }
    return Math.round(value * 1000);
  }


  // LOCK PRESET DURING RETAINED TIMING

  const presetLocked = () =>
    s.enabled || s.acc > 0 || s.done;


  // UPDATE ELAPSED TIME

  function advance() {
    const now = performance.now();
    const dt = Math.max(0, now - s.last);
    s.last = now;
    if (s.enabled && !s.done) {
      s.acc = Math.min(
        s.pre,
        s.acc + dt
      );
      if (s.acc >= s.pre) {
        s.done = true;
      }
    }
  }


  // RENDER TIMER STATE

  function render() {
    const en = s.enabled;
    const dn = s.done;
    const tt = en && !dn;
    const locked = presetLocked();
    const valid =
      locked || readPreset() !== null;


    // TIMER STATUS BITS

    for (const [id, active] of Object.entries({
      rtoEN: en,
      rtoTT: tt,
      rtoDN: dn,
      rtoOTE: dn
    })) {
      const node = el(id);
      node.textContent = active ? 'ON' : 'OFF';
      node.style.color =
        active ? '#55d693' : '#94a3b8';
    }


    // LIVE TIMER DATA

    el('rtoPRE').textContent =
      `${s.pre} ms`;
    el('rtoACC').textContent =
      `${Math.floor(s.acc)} ms`;
    el('rtoProgress').style.width =
      `${s.acc / s.pre * 100}%`;


    // LADDER RUNG STATUS

    el('rtoRung0').classList.toggle(
      'live',
      en
    );
    el('rtoRung1').classList.toggle(
      'live',
      dn
    );


    // OPERATOR CONTROL RESTRICTIONS

    el('rtoPreset').disabled = locked;
    el('rtoStart').disabled =
      en || !valid;
    el('rtoStop').disabled = !en;


    // STATUS MESSAGE

    el('rtoStatus').textContent = !valid
      ? 'Enter a preset from 0.1 to 60 seconds. PRE shows the last valid value.'
      : dn
        ? 'RTO.DN = 1 — output stays ON until RESET.'
        : tt
          ? 'Timing — ACC is accumulating.'
          : s.acc > 0
            ? 'Paused — ACC retained. Press START to resume.'
            : 'Ready. Press START.';
  }


  // START — RESUME WITHOUT CLEARING ACC OR DN

  el('rtoStart').addEventListener('click', () => {
    if (s.enabled) return;
    if (!presetLocked()) {
      const pre = readPreset();
      if (pre === null) {
        render();
        return;
      }
      s.pre = pre;
    }
    s.last = performance.now();
    s.enabled = true;
    render();
  });


  // STOP — RETAIN ACCUMULATED TIME

  el('rtoStop').addEventListener('click', () => {
    if (!s.enabled) return;

    // Capture elapsed time before disabling.

    advance();
    s.enabled = false;
    render();
  });


  // RESET — MODELED RES PLUS DISABLING DEMO INPUT

  el('rtoReset').addEventListener('click', () => {
    s.enabled = false;
    s.done = false;
    s.acc = 0;
    s.last = performance.now();
    const pre = readPreset();
    if (pre !== null) {
      s.pre = pre;
    }
    render();
  });


  // PRESET ADJUSTMENT

  el('rtoPreset').addEventListener('input', () => {
    if (presetLocked()) return;
    const pre = readPreset();
    if (pre !== null) {
      s.pre = pre;
    }
    render();
  });


  // SIMULATED TIMER EXECUTION

  const clock = setInterval(() => {
    if (!panel.isConnected) {
      clearInterval(clock);
      return;
    }
    advance();
    render();
  }, 50);


  // INITIAL DISPLAY

  const initialPreset = readPreset();
  if (initialPreset !== null) {
    s.pre = initialPreset;
  }
  render();
}