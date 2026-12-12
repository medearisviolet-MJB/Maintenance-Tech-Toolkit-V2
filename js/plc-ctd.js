
'use strict';

// Maintenance Tech Toolkit V2
// CTD — Count Down Training Simulator

function plcCtdInit() {
  const root = document.getElementById('plcTimerTrainer');

  if (!root || document.getElementById('plcCtdTrainer')) {
    return;
  }

  root.insertAdjacentHTML('beforeend', `
    <details id="plcCtdTrainer" class="subpanel"
             style="margin-top:18px">

      <summary style="cursor:pointer;font-weight:bold;
                      padding:10px;color:#9bd3ff">
        CTD — Count Down Counter
      </summary>

      <p class="footNote">
        Load a batch count, then pulse the sensor to
        decrement ACC. Each FALSE-to-TRUE transition
        subtracts one.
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
               value="5" min="1" max="9999"
               step="1"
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
          ───── OTE At_Preset
        </div>

        <div class="rung" style="margin-top:10px">
          Rung 3: XIC Load_Batch
          ───── MOV Batch_Size Parts_Remaining.ACC
        </div>

        <div class="rung" style="margin-top:10px">
          Rung 4: XIC Reset_PB
          ───── RES Parts_Remaining
        </div>

        <p class="footNote">
          Important: CTD.DN is true when ACC is at
          or above PRE. It is not the zero-count flag.
          LEQ ACC 0 controls Batch_Empty.
          This is a browser training simulation.
        </p>
      </div>
    </details>
  `);

  const panel = document.getElementById('plcCtdTrainer');
  const el = id => panel.querySelector('#' + id);

  const s = {
    input: false,
    acc: 0,
    message: 'Ready. Load a batch to begin.'
  };

  function preset() {
    const value = Number(el('ctdPreset').value);

    return Number.isInteger(value) &&
           value >= 1 && value <= 9999
      ? value
      : 5;
  }

  function render() {
    const pre = preset();

    const cd = s.input;
    const dn = s.acc >= pre;
    const empty = s.acc <= 0;

    const bits = {
      ctdCD: cd,
      ctdDN: dn,
      ctdEmpty: empty
    };

    for (const [id, active] of Object.entries(bits)) {
      const node = el(id);

      node.textContent = active ? 'ON' : 'OFF';
      node.style.color =
        active ? '#55d693' : '#94a3b8';
    }

    el('ctdPRE').textContent = pre;
    el('ctdACC').textContent = s.acc;

    const percent = Math.max(
      0,
      Math.min(100, (s.acc / pre) * 100)
    );

    el('ctdProgress').style.width = percent + '%';

    el('ctdRung0').classList.toggle('live', cd);
    el('ctdRung1').classList.toggle('live', empty);
    el('ctdRung2').classList.toggle('live', dn);

    el('ctdStatus').textContent = s.message;
  }

  // Simulate a photoeye input changing state.
  function setInput(value) {
    const wasOn = s.input;
    s.input = value;

    if (value && !wasOn) {
      s.acc -= 1;

      s.message =
        `Falling count: ACC = ${s.acc}`;

      if (s.acc === 0) {
        s.message =
          'Batch empty! ACC = 0. Empty output ON.';
      } else if (s.acc < 0) {
        s.message =
          `ACC = ${s.acc}. Counter continued below zero.`;
      }

    } else if (value && wasOn) {
      s.message =
        'Input already ON. No new count.';

    } else {
      s.message =
        'Input OFF. Ready for another rising edge.';
    }

    render();
  }

  // Load a starting count into ACC.
  // Models a MOV instruction, not a RES.
  el('ctdLoad').addEventListener('click', () => {
    s.input = false;
    s.acc = preset();

    s.message =
      `Batch loaded: ${s.acc} products remaining.`;

    render();
  });

  // One complete sensor pulse.
  el('ctdPulse').addEventListener('click', () => {
    setInput(false);
    setInput(true);
    setInput(false);
  });

  el('ctdOn').addEventListener('click', () => {
    setInput(true);
  });

  el('ctdOff').addEventListener('click', () => {
    setInput(false);
  });

  // RES clears the counter rather than loading PRE.
  el('ctdReset').addEventListener('click', () => {
    s.input = false;
    s.acc = 0;
    s.message = 'Counter reset. ACC = 0.';

    render();
  });

  el('ctdPreset').addEventListener('input', render);

  render();
}
