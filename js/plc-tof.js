
'use strict';

// Maintenance Tech Toolkit V2
// TOF — Timer Off Delay Simulator

function plcTofInit() {
  const root = document.getElementById('plcTimerTrainer');

  if (!root || document.getElementById('plcTofTrainer')) {
    return;
  }

  root.insertAdjacentHTML('beforeend', `
    <details id="plcTofTrainer" class="subpanel"
             style="margin-top:18px">

      <summary style="cursor:pointer;font-weight:bold;
                      padding:10px;color:#9bd3ff">
        TOF — Off-Delay Timer
      </summary>

      <p class="footNote">
        START makes the input rung true and energizes DN.
        STOP makes the rung false and begins the off-delay.
        DN stays true until the timer finishes.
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
            <strong id="tofACC">0 ms</strong>
          </div>
        </div>

        <div class="progress" style="margin-top:12px">
          <span id="tofProgress" style="width:0%"></span>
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
        </p>
      </div>
    </details>
  `);

  const panel = document.getElementById('plcTofTrainer');
  const get = id => panel.querySelector('#' + id);

  const timer = {
    enabled: false,
    done: false,
    acc: 0,
    last: performance.now()
  };

  function presetMs() {
    const value = Number(get('tofPreset').value);

    return Number.isFinite(value) &&
           value >= 0.1 &&
           value <= 60
      ? Math.round(value * 1000)
      : 5000;
  }

  function render() {
    const pre = presetMs();

    timer.acc = Math.min(timer.acc, pre);

    if (!timer.enabled && timer.acc >= pre) {
      timer.done = false;
    }

    const en = timer.enabled;
    const dn = timer.done;
    const tt = !en && dn && timer.acc < pre;

    const bits = {
      tofEN: en,
      tofTT: tt,
      tofDN: dn,
      tofOTE: dn
    };

    for (const [id, active] of Object.entries(bits)) {
      const element = get(id);

      element.textContent = active ? 'ON' : 'OFF';
      element.style.color = active ? '#55d693' : '#94a3b8';
    }

    get('tofPRE').textContent = `${pre} ms`;
    get('tofACC').textContent =
      `${Math.round(timer.acc)} ms`;

    get('tofProgress').style.width =
      `${(timer.acc / pre) * 100}%`;

    get('tofRung1').classList.toggle('live', en);
    get('tofRung2').classList.toggle('live', dn);

    get('tofStatus').textContent = en
      ? 'Input ON — DN immediately energized.'
      : tt
        ? 'Input OFF — TOF timing. Fan_Run remains ON.'
        : timer.acc >= pre
          ? 'Off-delay complete — DN and Fan_Run OFF.'
          : 'Ready. Press START.';
  }

  // START — input rung becomes TRUE
  get('tofStart').addEventListener('click', () => {
    timer.enabled = true;
    timer.done = true;
    timer.acc = 0;
    timer.last = performance.now();

    render();
  });

  // STOP — input rung becomes FALSE
  get('tofStop').addEventListener('click', () => {
    timer.enabled = false;
    timer.last = performance.now();

    render();
  });

  // Training reset — return demonstration to idle.
  // This is not a PLC RES instruction.
  get('tofReset').addEventListener('click', () => {
    timer.enabled = false;
    timer.done = false;
    timer.acc = 0;
    timer.last = performance.now();

    render();
  });

  get('tofPreset').addEventListener('input', render);

  const clock = setInterval(() => {
    if (!panel.isConnected) {
      clearInterval(clock);
      return;
    }

    const now = performance.now();
    const dt = Math.max(0, now - timer.last);
    timer.last = now;

    if (!timer.enabled && timer.done) {
      timer.acc = Math.min(
        presetMs(),
        timer.acc + dt
      );
    }

    render();
  }, 50);

  render();
}
