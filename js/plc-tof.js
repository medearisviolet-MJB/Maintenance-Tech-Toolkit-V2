'use strict';

// Maintenance Tech Toolkit V2
// TOF — Timer Off Delay Simulator

function plcTofInit() {

  const root = document.getElementById('plcTimerTrainer');

  if (!root || root.querySelector('#plcTofTrainer')) return;

  root.insertAdjacentHTML('beforeend', `

    <details id="plcTofTrainer" class="mttCalcDetails">

      <summary>TOF — Off-Delay Timer</summary>

      <p class="footNote">
        Simulated Allen-Bradley Logix TOF using the
        millisecond-based TIMER structure.

        START makes the rung true and sets DN immediately.
        STOP makes the rung false and begins the off-delay.
        DN stays true until the delay completes.

        START during timing cancels the off-delay and clears ACC.

        Change the preset only when the trainer is idle.
      </p>

      <div class="cards">

        <div class="stat">
          <small>Enable / EN</small>
          <strong id="tofEN">OFF</strong>
        </div>

        <div class="stat">
          <small>Timing / TT</small>
          <strong id="tofTT">OFF</strong>
        </div>

        <div class="stat">
          <small>Done / DN</small>
          <strong id="tofDN">OFF</strong>
        </div>

        <div class="stat">
          <small>Output OTE</small>
          <strong id="tofOTE">OFF</strong>
        </div>

      </div>

      <div class="subpanel">

        <h3>Operator Controls</h3>

        <label for="tofPreset" class="footNote">
          Timer Preset (seconds)
        </label>

        <input id="tofPreset" type="number"
               value="5" min="0.1" max="60" step="0.1"
               style="max-width:130px;padding:9px">

        <div style="display:flex;flex-wrap:wrap;
                    gap:8px;margin-top:12px">

          <button type="button" class="helpbtn"
                  id="tofStart">START</button>

          <button type="button" class="helpbtn"
                  id="tofStop">STOP</button>

          <button type="button" class="helpbtn"
                  id="tofReset">RESET SIMULATION</button>

        </div>

        <p id="tofStatus" class="footNote"
           aria-live="polite">
          Ready. Press START.
        </p>

      </div>

      <div class="subpanel">

        <h3>Live Timer Data</h3>

        <div class="taggrid">

          <div class="tag">
            <span class="tagName">TOF.PRE</span>
            <strong id="tofPRE">5000 ms</strong>
          </div>

          <div class="tag">
            <span class="tagName">TOF.ACC</span>
            <strong id="tofACC">5000 ms</strong>
          </div>

        </div>

        <div class="progress" style="margin-top:12px">
          <span id="tofProgress" style="width:100%"></span>
        </div>

      </div>

      <div class="subpanel">

        <h3>Live Ladder-Style Rungs</h3>

        <div class="rung" id="tofRung1">
          Rung 0: XIC Demo_Enable ───── TOF Demo_TOF
        </div>

        <div class="rung" id="tofRung2"
             style="margin-top:10px">
          Rung 1: XIC Demo_TOF.DN ───── OTE Fan_Run
        </div>

        <p class="footNote">
          Green indicates a true rung condition.
          Fan_Run stays energized during the off-delay.

          ACC equals PRE in the initial prescan-style state.

          RESET SIMULATION restores that state;
          it does not represent a PLC RES instruction.

          This browser model uses elapsed time,
          not PLC scan execution.

          External tag writes and controller faults
          are not simulated.
        </p>

      </div>

    </details>
  `);


  // TRAINER INITIALIZATION

  const panel = root.querySelector('#plcTofTrainer');

  const get = id => panel.querySelector('#' + id);

  const timer = {
    enabled: false,
    done: false,
    completed: false,
    pre: 5000,
    acc: 5000,
    last: performance.now()
  };


  // VALIDATE PRESET

  function readPreset() {

    const input = get('tofPreset');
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


  // UPDATE ELAPSED TIME

  function advance() {

    const now = performance.now();

    const dt = Math.max(0, now - timer.last);

    timer.last = now;

    if (!timer.enabled && timer.done) {

      timer.acc = Math.min(
        timer.pre,
        timer.acc + dt
      );

      if (timer.acc >= timer.pre) {

        timer.done = false;
        timer.completed = true;

      }
    }
  }


  // RENDER TIMER STATE

  function render() {

    const en = timer.enabled;

    const dn = timer.done;

    const tt = !en && dn;

    const busy = en || tt;

    const valid = busy || readPreset() !== null;

    const bits = {
      tofEN: en,
      tofTT: tt,
      tofDN: dn,
      tofOTE: dn
    };

    for (const [id, active] of Object.entries(bits)) {

      const element = get(id);

      element.textContent = active ? 'ON' : 'OFF';

      element.style.color =
        active ? '#55d693' : '#94a3b8';

    }


    // LIVE TIMER DATA

    get('tofPRE').textContent =
      `${timer.pre} ms`;

    get('tofACC').textContent =
      `${Math.floor(timer.acc)} ms`;

    get('tofProgress').style.width =
      `${timer.acc / timer.pre * 100}%`;


    // LADDER RUNG STATUS

    get('tofRung1').classList.toggle(
      'live',
      en
    );

    get('tofRung2').classList.toggle(
      'live',
      dn
    );


    // OPERATOR CONTROL RESTRICTIONS

    get('tofPreset').disabled = busy;

    get('tofStart').disabled =
      en || !valid;

    get('tofStop').disabled = !en;


    // STATUS MESSAGE

    get('tofStatus').textContent = !valid

      ? 'Enter a preset from 0.1 to 60 seconds. PRE shows the last valid value.'

      : en

        ? 'Input ON — DN immediately energized.'

        : tt

          ? 'Input OFF — TOF timing. Fan_Run remains ON.'

          : timer.completed

            ? 'Off-delay complete — DN and Fan_Run OFF.'

            : 'Ready. Press START.';
  }


  // START — INPUT RUNG TRUE

  get('tofStart').addEventListener('click', () => {

    if (timer.enabled) return;

    const pre = timer.done
      ? timer.pre
      : readPreset();

    if (pre === null) {

      render();

      return;
    }

    timer.pre = pre;

    timer.enabled = true;

    timer.done = true;

    timer.completed = false;

    timer.acc = 0;

    timer.last = performance.now();

    render();

  });


  // STOP — BEGIN OFF-DELAY

  get('tofStop').addEventListener('click', () => {

    if (!timer.enabled) return;

    timer.enabled = false;

    timer.last = performance.now();

    render();

  });


  // RESET SIMULATION
  // Restore prescan-style idle state.
  // This is not a PLC RES instruction.

  get('tofReset').addEventListener('click', () => {

    const pre = timer.done
      ? timer.pre
      : readPreset();

    if (pre !== null) {
      timer.pre = pre;
    }

    timer.enabled = false;

    timer.done = false;

    timer.completed = false;

    timer.acc = timer.pre;

    timer.last = performance.now();

    render();

  });


  // PRESET ADJUSTMENT

  get('tofPreset').addEventListener('input', () => {

    if (timer.enabled || timer.done) return;

    const pre = readPreset();

    if (pre !== null) {

      timer.pre = pre;

      timer.acc = pre;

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

  render();

}