
'use strict';

// V2 — Retentive On-Delay Timer Simulator

function plcRtoInit() {
  const root = document.getElementById('plcTimerTrainer');

  if (!root || document.getElementById('plcRtoTrainer')) {
    return;
  }

  root.insertAdjacentHTML('beforeend', `
    <details id="plcRtoTrainer" class="subpanel"
             style="margin-top:18px">

      <summary style="cursor:pointer;font-weight:bold;
                      padding:10px;color:#9bd3ff">
        RTO — Retentive On-Delay Timer
      </summary>

      <p class="footNote">
        START accumulates time. STOP pauses without clearing ACC.
        START again to continue. DN stays ON after completion
        until RESET (RES).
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
          Training simulation only. RESET also returns
          the demo input to OFF.
        </p>
      </div>
    </details>
  `);

  const panel = document.getElementById('plcRtoTrainer');
  const el = id => panel.querySelector('#' + id);

  const s = {
    enabled: false,
    done: false,
    acc: 0,
    last: performance.now()
  };

  function preset() {
    const value = Number(el('rtoPreset').value);

    return Number.isFinite(value) &&
           value >= 0.1 && value <= 60
      ? Math.round(value * 1000)
      : 5000;
  }

  function render() {
    const pre = preset();

    if (s.enabled && s.acc >= pre) {
      s.done = true;
    }

    const en = s.enabled;
    const tt = en && !s.done;
    const dn = s.done;

    const bits = {
      rtoEN: en,
      rtoTT: tt,
      rtoDN: dn,
      rtoOTE: dn
    };

    for (const [id, active] of Object.entries(bits)) {
      const node = el(id);

      node.textContent = active ? 'ON' : 'OFF';
      node.style.color = active ? '#55d693' : '#94a3b8';
    }

    el('rtoPRE').textContent = `${pre} ms`;
    el('rtoACC').textContent = `${Math.round(s.acc)} ms`;

    el('rtoProgress').style.width =
      `${Math.min(100, (s.acc / pre) * 100)}%`;

    el('rtoRung0').classList.toggle('live', en);
    el('rtoRung1').classList.toggle('live', dn);

    el('rtoStatus').textContent = dn
      ? 'RTO.DN = 1 — output stays ON until RESET.'
      : tt
        ? 'Timing — ACC is accumulating.'
        : s.acc > 0
          ? 'Paused — ACC retained. Press START to resume.'
          : 'Ready. Press START.';
  }

  // START — enable timer
  el('rtoStart').addEventListener('click', () => {
    s.enabled = true;
    s.last = performance.now();
    render();
  });

  // STOP — retain accumulated time
  el('rtoStop').addEventListener('click', () => {
    s.enabled = false;
    s.last = performance.now();
    render();
  });

  // RESET — clear accumulated time and status
  el('rtoReset').addEventListener('click', () => {
    s.enabled = false;
    s.acc = 0;
    s.done = false;
    s.last = performance.now();
    render();
  });

  el('rtoPreset').addEventListener('input', render);

  const clock = setInterval(() => {
    if (!panel.isConnected) {
      clearInterval(clock);
      return;
    }

    const now = performance.now();
    const dt = Math.max(0, Math.min(now - s.last, 250));

    s.last = now;

    if (s.enabled && !s.done) {
      s.acc = Math.min(preset(), s.acc + dt);
    }

    render();
  }, 50);

  render();
}
