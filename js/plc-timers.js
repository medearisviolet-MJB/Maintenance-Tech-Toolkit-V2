
'use strict';

// Maintenance Tech Toolkit V2 — PLC Timer Training

function plcTimersHTML() {
  return `
      
<div id="plcTimerTrainer">
  <details id="plcTonTrainer" class="subpanel">
    <summary style="cursor:pointer;font-weight:bold;
                    padding:10px;color:#9bd3ff">
      TON — On-Delay Timer
    </summary>

      <p class="footNote">
        Simulated Allen-Bradley-style TON.
        START enables the timer. STOP clears its accumulator.
        The output rung energizes when TON.DN becomes true.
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
          Browser-based training simulation only.
        </p>
 
      </div>
    </details>
  </div>
  `;
}


function plcTimersInit() {
  const root = document.getElementById('plcTimerTrainer');
  if (!root) return;

  const get = id => root.querySelector('#' + id);

  const s = {
    enabled: false,
    acc: 0,
    last: performance.now()
  };

  const presetMs = () => {
    const seconds = Number(get('tonPreset').value);

    return Number.isFinite(seconds) &&
           seconds >= 0.1 && seconds <= 60
      ? Math.round(seconds * 1000)
      : 3000;
  };

  function render() {
    const pre = presetMs();

    s.acc = Math.min(s.acc, pre);

    const en = s.enabled;
    const dn = en && s.acc >= pre;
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

    get('tonPRE').textContent = `${pre} ms`;
    get('tonACC').textContent = `${Math.round(s.acc)} ms`;

    get('tonProgress').style.width =
      `${(s.acc / pre) * 100}%`;

    get('tonRung1').classList.toggle('live', en);
    get('tonRung2').classList.toggle('live', dn);

    get('tonStatus').textContent = dn
      ? 'TON.DN = 1 — Motor_Run OTE energized.'
      : tt
        ? 'Timer accumulating — TON.TT = 1.'
        : 'Ready. Press START.';
  }

  get('tonStart').addEventListener('click', () => {
    s.enabled = true;
    s.last = performance.now();
    render();
  });

  get('tonStop').addEventListener('click', () => {
    s.enabled = false;
    s.acc = 0; // Non-retentive timer
    render();
  });

  get('tonReset').addEventListener('click', () => {
    s.enabled = false;
    s.acc = 0;
    render();
  });

  get('tonPreset').addEventListener('input', render);

  const clock = setInterval(() => {
    // Stop this interval when leaving the simulator.
    if (!root.isConnected) {
      clearInterval(clock);
      return;
    }

    const now = performance.now();
    const delta = Math.min(now - s.last, 250);

    s.last = now;

    if (s.enabled) {
      s.acc += Math.max(0, delta);
    }

    render();
  }, 50);

  render();
}
