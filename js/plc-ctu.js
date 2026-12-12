
'use strict';

// Maintenance Tech Toolkit V2
// CTU — Count Up Simulator

function plcCtuInit() {
  const root = document.getElementById('plcTimerTrainer');

  if (!root || document.getElementById('plcCtuTrainer')) {
    return;
  }

  root.insertAdjacentHTML('beforeend', `
    <details id="plcCtuTrainer" class="subpanel"
             style="margin-top:18px">

      <summary style="cursor:pointer;font-weight:bold;
                      padding:10px;color:#9bd3ff">
        CTU — Count Up Counter
      </summary>

      <p class="footNote">
        The counter increments on each FALSE-to-TRUE
        transition of the input rung. DN turns ON when
        ACC reaches PRE.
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
          <span id="ctuProgress"
                style="width:0%"></span>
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
          The DN bit remains ON after the preset is reached.
          RESET clears the counter. This is a training
          simulation, not a real PLC connection.
        </p>
      </div>
    </details>
  `);

  const panel = document.getElementById('plcCtuTrainer');
  const el = id => panel.querySelector('#' + id);

  const s = {
    input: false,
    acc: 0,
    message: 'Ready. Pulse the sensor to begin counting.'
  };

  let pulseTimeout = null;

  function preset() {
    const value = Number(el('ctuPreset').value);

    return Number.isInteger(value) &&
           value >= 1 && value <= 9999
      ? value
      : 5;
  }

  function render() {
    const pre = preset();
    const cu = s.input;
    const dn = s.acc >= pre;

    const bits = {
      ctuCU: cu,
      ctuDN: dn,
      ctuOTE: dn
    };

    for (const [id, active] of Object.entries(bits)) {
      const node = el(id);

      node.textContent = active ? 'ON' : 'OFF';
      node.style.color = active ? '#55d693' : '#94a3b8';
    }

    el('ctuPRE').textContent = pre;
    el('ctuACC').textContent = s.acc;

    el('ctuProgress').style.width =
      `${Math.min(100, (s.acc / pre) * 100)}%`;

    el('ctuRung0').classList.toggle('live', cu);
    el('ctuRung1').classList.toggle('live', dn);

    el('ctuStatus').textContent = dn
      ? `Preset reached — Batch_Complete is ON. Count: ${s.acc}`
      : s.message;
  }

  function setInput(value) {
    const wasOn = s.input;
    s.input = value;

    // Increment only on FALSE-to-TRUE transition
    if (value && !wasOn) {
      s.acc += 1;
      s.message = `Rising edge detected. Count = ${s.acc}`;
    } else if (value && wasOn) {
      s.message = 'Input already ON. No new count.';
    } else {
      s.message = 'Input OFF. Ready for next rising edge.';
    }

    render();
  }

  // Simulate one complete photoeye pulse
  el('ctuPulse').addEventListener('click', () => {
    clearTimeout(pulseTimeout);

    setInput(false);
    setInput(true);

    pulseTimeout = setTimeout(() => {
      if (panel.isConnected) {
        setInput(false);
      }
    }, 200);
  });

  el('ctuOn').addEventListener('click', () => {
    clearTimeout(pulseTimeout);
    setInput(true);
  });

  el('ctuOff').addEventListener('click', () => {
    clearTimeout(pulseTimeout);
    setInput(false);
  });

  el('ctuReset').addEventListener('click', () => {
    clearTimeout(pulseTimeout);

    s.input = false;
    s.acc = 0;
    s.message = 'Counter reset. ACC = 0.';

    render();
  });

  el('ctuPreset').addEventListener('input', render);

  render();
}
