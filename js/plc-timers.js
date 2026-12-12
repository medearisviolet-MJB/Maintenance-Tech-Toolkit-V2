
'use strict';

// Maintenance Tech Toolkit V2 — PLC Timer Training

function plcTimersHTML() {
  return `
      
<div id="plcTimerTrainer">
  <details id="plcTonTrainer" class="mttCalcDetails">
    <summary>TON — On-Delay Timer</summary>

      <p class="footNote">
          Simulated Allen-Bradley Logix TON using
          the standard millisecond-based TIMER structure.

          START makes the enabling rung true.
          STOP and RESET make the enabling rung false,
          clearing EN, TT, DN and ACC.

          The output rung energizes when TON.DN
          becomes true.

          Stop the trainer before changing the preset.
          The preset range is limited to 0.1–60 seconds
          for this training exercise.
      </p>

      <div class="cards">
        <div class="stat">
          <small>Enable / EN</small>
          <strong id="tonEN">OFF</strong>
        </div>
        <div class="stat">
          <small>Timing / TT</small>
          <strong id="tonTT">OFF</strong>
        </div>
        <div class="stat">
          <small>Done / DN</small>
          <strong id="tonDN">OFF</strong>
        </div>
        <div class="stat">
          <small>Output OTE</small>
          <strong id="tonOTE">OFF</strong>
        </div>
      </div>

      <div class="subpanel">
        <h3>Operator Controls</h3>
        <label for="tonPreset" class="footNote">
          Timer Preset (seconds)
        </label>
        <input id="tonPreset" type="number"
               value="3" min="0.1" max="60" step="0.1"
               style="max-width:130px;padding:9px">

        <div style="display:flex;flex-wrap:wrap;
                    gap:8px;margin-top:12px">
          <button type="button" class="helpbtn"
                  id="tonStart">START</button>
          <button type="button" class="helpbtn"
                  id="tonStop">STOP</button>
          <button type="button" class="helpbtn"
                  id="tonReset">RESET</button>
        </div>

        <p id="tonStatus" class="footNote"
           aria-live="polite">Ready. Press START.</p>
      </div>

      <div class="subpanel">
        <h3>Live Timer Data</h3>

        <div class="taggrid">
          <div class="tag">
            <span class="tagName">TON.PRE</span>
            <strong id="tonPRE">3000 ms</strong>
          </div>
          <div class="tag">
            <span class="tagName">TON.ACC</span>
            <strong id="tonACC">0 ms</strong>
          </div>
        </div>

        <div class="progress" style="margin-top:12px">
          <span id="tonProgress" style="width:0%"></span>
        </div>
      </div>

      <div class="subpanel">
        <h3>Live Ladder-Style Rungs</h3>

        <div class="rung" id="tonRung1">
          Rung 0: XIC Demo_Enable ───── TON Demo_TON
        </div>

        <div class="rung" id="tonRung2"
             style="margin-top:10px">
          Rung 1: XIC Demo_TON.DN ───── OTE Motor_Run
        </div>

       <p class="footNote">
         Green rung = condition true.

        Browser-based training simulation using
        elapsed time and periodic display updates.

        Actual PLC scan timing, external timer tag
        writes, controller faults and physical I/O
        behavior are not simulated.

        The accumulator is capped at the preset
        for this demonstration.

        RESET disables the simulated enabling rung;
        it does not represent a separate RES instruction.
       </p>
 
      </div>
    </details>
  </div>
  `;
}

function plcTimersInit() {
  const root = document.getElementById('plcTimerTrainer');
  if (!root || root.dataset.ready === '1') return;
  root.dataset.ready = '1';
  const get = id => root.querySelector('#' + id);
  const s = {
    enabled: false,
    pre: 3000,
    acc: 0,
    last: performance.now()
  };


  // VALIDATE TIMER PRESET

  function readPreset() {
    const input = get('tonPreset');
    const seconds = Number(input.value);
    if (
      input.value.trim() === '' ||
      !Number.isFinite(seconds) ||
      seconds < 0.1 ||
      seconds > 60
    ) {
      return null;
    }
    return Math.round(seconds * 1000);
  }


  // UPDATE ELAPSED TIME

  function advance() {
    const now = performance.now();
    const delta = Math.max(0, now - s.last);
    s.last = now;
    if (s.enabled) {
      s.acc = Math.min(
        s.pre,
        s.acc + delta
      );
    }
  }


  // RENDER TIMER STATE

  function render() {
    const valid =
      s.enabled || readPreset() !== null;
    const en = s.enabled;
    const dn = en && s.acc >= s.pre;
    const tt = en && !dn;
    for (const [id, active] of [
      ['tonEN', en],
      ['tonTT', tt],
      ['tonDN', dn],
      ['tonOTE', dn]
    ]) {
      const el = get(id);
      el.textContent = active ? 'ON' : 'OFF';
      el.classList.toggle('green', active);
    }


    // LIVE TIMER DATA

    get('tonPRE').textContent =
      `${s.pre} ms`;
    get('tonACC').textContent =
      `${Math.floor(s.acc)} ms`;
    get('tonProgress').style.width =
      `${(s.acc / s.pre) * 100}%`;


    // LADDER RUNG STATUS

    get('tonRung1').classList.toggle(
      'live',
      en
    );
    get('tonRung2').classList.toggle(
      'live',
      dn
    );


    // OPERATOR CONTROL RESTRICTIONS

    get('tonPreset').disabled = en;
    get('tonStart').disabled =
      en || !valid;


    // TIMER STATUS MESSAGE

    get('tonStatus').textContent = !valid
      ? 'Enter a preset from 0.1 to 60 seconds. PRE shows the last valid value.'
      : dn
        ? 'TON.DN = 1 — Motor_Run OTE energized.'
        : tt
          ? 'Timer accumulating — TON.TT = 1.'
          : 'Ready. Press START.';
  }


  // START TIMER

  get('tonStart').addEventListener('click', () => {
    if (s.enabled) return;
    const pre = readPreset();
    if (pre === null) {
      render();
      return;
    }
    s.pre = pre;
    s.acc = 0;
    s.last = performance.now();
    s.enabled = true;
    render();
  });


  // STOP / RESET NON-RETENTIVE TIMER

  function stop() {
    s.enabled = false;
    s.acc = 0;
    s.last = performance.now();
    render();
  }
  get('tonStop').addEventListener(
    'click',
    stop
  );
  get('tonReset').addEventListener(
    'click',
    stop
  );


  // PRESET ADJUSTMENT

  get('tonPreset').addEventListener('input', () => {
    if (s.enabled) return;
    const pre = readPreset();
    if (pre !== null) {
      s.pre = pre;
    }
    render();
  });


  // SIMULATED TIMER EXECUTION

  const clock = setInterval(() => {

    // Stop the interval when the trainer is removed.

    if (!root.isConnected) {
      clearInterval(clock);
      return;
    }
    advance();
    render();
  }, 50);


  // INITIALIZE TRAINER

  const initialPreset = readPreset();
  if (initialPreset !== null) {
    s.pre = initialPreset;
  }
  render();
}
