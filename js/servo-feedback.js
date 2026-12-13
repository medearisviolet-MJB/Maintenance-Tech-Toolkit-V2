'use strict';

// MTT V2 — Feedback & Encoders
const servoFeedbackCases = [
  {
    name: 'Feedback signal missing',
    observed: 'Axis reports loss of feedback or actual position no longer updates.',
    steps: [
      'Record the drive fault, axis status and feedback diagnostics before resetting.',
      'Identify the motor, drive, encoder type and connector from machine drawings.',
      'Check feedback cable routing, connectors and shielding after approved isolation.',
      'Review encoder supply and link quality using manufacturer diagnostics.',
      'Compare feedback readings with actual motion only under an authorized safe test.'
    ]
  },
  {
    name: 'Excessive following error',
    observed: 'Commanded and actual feedback positions differ beyond the configured tolerance.',
    steps: [
      'Review commanded position, actual position and following-error trends.',
      'Check machine load, obstruction, coupling condition and brake-release diagnostics.',
      'Review acceleration, speed limits, tuning and motor sizing.',
      'Check feedback errors and mechanical position discrepancies.',
      'Correct the cause before an approved reset and test move.'
    ]
  },
  {
    name: 'Position drift or lost home',
    observed: 'Axis position changes unexpectedly or the machine loses its calibrated home.',
    steps: [
      'Record current position, home status and feedback faults.',
      'Check slipping couplings, backlash and unintended mechanical movement after isolation.',
      'Review absolute versus incremental feedback and homing logic.',
      'Check encoder mounting and configuration after replacement.',
      'Use the approved homing and position-validation procedure.'
    ]
  },
  {
    name: 'Intermittent encoder faults',
    observed: 'Feedback faults appear during certain moves, cable flexing or vibration.',
    steps: [
      'Review fault timestamps and correlate them with motion and temperature.',
      'Inspect strain relief, bend radius, routing and shielding after isolation.',
      'Review manufacturer link-quality or error counters if supported.',
      'Check connectors for corrosion, loose connections or damage.',
      'Replace confirmed defective parts and validate operation.'
    ]
  }
];

function servoFeedbackHTML() {
  return `
    <section id="servoFeedbackPage" class="subpanel">
      <h3>Feedback & Encoders</h3>
      <p class="footNote">
        Encoder principles, interactive pulse-counting
        and servo feedback troubleshooting.
      </p>

      <details>
        <summary>Encoder Types — Quick Reference</summary>
        <p>
          <b>Incremental A/B:</b> Quadrature channels are
          nominally 90 electrical degrees apart and provide
          relative displacement and direction information.
          A Z channel, if present, provides an index reference.
        </p>
        <p>
          <b>Absolute Encoder:</b> Reports encoded position
          within its supported measurement range. Single-turn
          and multi-turn capabilities depend on the encoder.
          Machine position may still require calibration
          or homing.
        </p>
        <p>
          <b>Kinetix 5500:</b> Supports compatible motor
          feedback through its Hiperface DSL interface.
          Selected Hiperface motors require the approved
          2198-H2DCK feedback converter.
        </p>
        <p>
          <b>Kinetix 5700:</b> Supports DSL motor feedback
          and a universal feedback interface for compatible
          Hiperface, incremental and EnDat devices.
          Verify the drive, motor, firmware and feedback
          configuration before making connections.
        </p>
        <p class="footNote">
          This simulator models incremental A/B counting,
          not actual DSL or EnDat communication.
        </p>
      </details>

      <details>
        <summary>Interactive Incremental Encoder Simulator</summary>
        <div class="sfGrid">
          <label for="sfPpr">Encoder PPR
            <input id="sfPpr" type="number"
                   min="1" max="100000" step="1"
                   value="1024" required>
          </label>
          <label for="sfDecode">Quadrature Decoding
            <select id="sfDecode">
              <option value="1">x1</option>
              <option value="2">x2</option>
              <option value="4" selected>x4</option>
            </select>
          </label>
          <label for="sfTravel">Travel per Motor Revolution (mm)
            <input id="sfTravel" type="number"
                   min="0.001" max="10000" step="any"
                   value="5" required>
          </label>
          <label for="sfFault">Inject Feedback Condition
            <select id="sfFault">
              <option value="none">Normal Feedback</option>
              <option value="missing">Feedback Lost</option>
              <option value="intermittent">Missed Counts (50%)</option>
            </select>
          </label>
        </div>

        <div class="sfButtons">
          <button type="button" id="sfPlus">FORWARD +100 CYCLES</button>
          <button type="button" id="sfMinus">REVERSE -100 CYCLES</button>
          <button type="button" id="sfReset">RESET COUNTS</button>
        </div>

        <div class="sfGrid">
          <div class="sfValue">
            <small>Counts per Revolution</small>
            <strong id="sfCpr">4096</strong>
          </div>
          <div class="sfValue">
            <small>Command Counts</small>
            <strong id="sfCommand">0</strong>
          </div>
          <div class="sfValue">
            <small>Feedback Counts</small>
            <strong id="sfActual">0</strong>
          </div>
          <div class="sfValue">
            <small>Estimated Position Error</small>
            <strong id="sfError">0.000 mm</strong>
          </div>
          <div class="sfValue">
            <small>Count-Derived Position</small>
            <strong id="sfPosition">0.000 mm</strong>
          </div>
          <div class="sfValue">
            <small>Feedback Status</small>
            <strong id="sfStatus">IN SYNC</strong>
          </div>
        </div>

        <p id="sfInfo" class="footNote" aria-live="polite"></p>
        <p class="footNote">
          PPR means A-channel cycles per encoder revolution
          in this trainer. x1, x2 and x4 decoding produce
          one, two or four counts per cycle respectively.
          Manufacturer PPR and CPR terminology can vary.
        </p>
        <p class="footNote">
          Counts per revolution = PPR × decoding multiplier.
          Linear position = feedback counts ÷ counts per
          revolution × travel per motor revolution.
          Assumes one encoder revolution per motor revolution
          and constant effective travel, including any gearing.
        </p>
        <p class="footNote">
          Changing PPR, decoding or travel resets the virtual
          count history. The 50% loss condition is illustrative,
          not an electrical waveform simulation.
          Count-derived position is unreliable after feedback
          loss. RESET COUNTS establishes a new virtual zero,
          not a real machine homing or calibration procedure.
        </p>
      </details>

      <details>
        <summary>Feedback Troubleshooting — Field Guide</summary>
        <label for="sfSymptom">Observed Symptom
          <select id="sfSymptom"></select>
        </label>
        <div class="sfWarning" id="sfObserved"></div>
        <h4>Diagnostic Steps</h4>
        <ol id="sfSteps"></ol>
        <p class="footNote">
          Follow approved LOTO, stored-energy control,
          motion safety and manufacturer procedures.
          Secure vertical axes and suspended loads.
          Never disconnect feedback under power unless
          specifically permitted by the manufacturer and
          approved safety procedures.
          Never release a holding brake on an unsecured axis.
          STOP, STO and servo disable do not establish
          hazardous-energy isolation.
        </p>
      </details>
    </section>`;
}

function servoFeedbackInit() {
  const root = document.getElementById('servoFeedbackPage');
  if (!root || root.dataset.ready === '1') return;
  root.dataset.ready = '1';

  const el = id => root.querySelector('#' + id);
  const s = {
    command: 0,
    feedback: 0,
    unreliable: false
  };

  let appliedSettings = '';

  // Validate encoder configuration
  function settings() {
    const ppr = Number(el('sfPpr').value);
    const decode = Number(el('sfDecode').value);
    const travel = Number(el('sfTravel').value);

    if (!Number.isInteger(ppr) ||
        ppr < 1 || ppr > 100000 ||
        ![1, 2, 4].includes(decode) ||
        !Number.isFinite(travel) ||
        travel < 0.001 || travel > 10000) {
      return null;
    }

    return {
      ppr,
      decode,
      countsPerRev: ppr * decode,
      travel
    };
  }

  function resetCounts() {
    s.command = 0;
    s.feedback = 0;
    s.unreliable = false;
  }

  // Apply valid scaling changes
  function syncSettings(cfg) {
    const key = `${cfg.ppr}:${cfg.decode}:${cfg.travel}`;

    if (appliedSettings !== key) {
      resetCounts();
      appliedSettings = key;
    }
  }

  // Update simulator readouts
  function render() {
    const cfg = settings();
    el('sfPlus').disabled = !cfg;
    el('sfMinus').disabled = !cfg;

    if (!cfg) {
      el('sfCpr').textContent = '—';
      el('sfCommand').textContent = '—';
      el('sfActual').textContent = '—';
      el('sfError').textContent = '—';
      el('sfPosition').textContent = '—';
      el('sfStatus').textContent = 'INVALID SETTINGS';
      el('sfStatus').style.color = '#ffb16b';
      el('sfInfo').textContent =
        'Enter valid PPR, decoding and travel settings.';
      return;
    }

    syncSettings(cfg);

    const mode = el('sfFault').value;
    const errorCounts = s.command - s.feedback;
    const position = s.feedback / cfg.countsPerRev * cfg.travel;
    const error = errorCounts / cfg.countsPerRev * cfg.travel;

    el('sfCpr').textContent = cfg.countsPerRev.toLocaleString();
    el('sfCommand').textContent = s.command.toLocaleString();
    el('sfActual').textContent = s.feedback.toLocaleString();
    el('sfError').textContent = error.toFixed(3) + ' mm';
    el('sfPosition').textContent = position.toFixed(3) + ' mm';

    let status = 'IN SYNC';
    let color = '#67e8a4';
    let message = 'Command and feedback counts agree.';

    if (mode === 'missing') {
      status = 'FEEDBACK LOST';
      color = '#ff6b6b';
      message = 'Feedback unavailable. Displayed counts are last-known values, not verified actual position.';
    } else if (errorCounts !== 0) {
      status = 'MISMATCH';
      color = '#ffb16b';
      message = 'Command and feedback counts differ. Count-derived position is unreliable.';
    } else if (s.unreliable) {
      status = 'UNRELIABLE';
      color = '#ffb16b';
      message = 'Counts agree numerically, but previous feedback loss prevents position verification. Reset the virtual counts.';
    } else if (mode === 'intermittent') {
      status = 'FAULT INJECTED';
      color = '#ffb16b';
      message = 'Missed-count condition selected. Command movement to observe the count deficit.';
    }

    el('sfStatus').textContent = status;
    el('sfStatus').style.color = color;
    el('sfInfo').textContent = message;
  }

  // Simulate encoder movement
  function move(direction) {
    const cfg = settings();

    if (!cfg) {
      render();
      return;
    }

    syncSettings(cfg);

    const delta = direction * 100 * cfg.decode;
    const mode = el('sfFault').value;

    const received = mode === 'missing'
      ? 0
      : mode === 'intermittent'
        ? delta / 2
        : delta;

    s.command += delta;
    s.feedback += received;

    if (received !== delta) {
      s.unreliable = true;
    }

    render();
  }

  // Encoder movement controls
  el('sfPlus').addEventListener('click', () => move(1));
  el('sfMinus').addEventListener('click', () => move(-1));

  el('sfReset').addEventListener('click', () => {
    resetCounts();
    el('sfFault').value = 'none';
    render();
  });

  // Encoder configuration controls
  el('sfPpr').addEventListener('input', render);
  el('sfDecode').addEventListener('change', render);
  el('sfTravel').addEventListener('input', render);

  el('sfFault').addEventListener('change', () => {
    if (el('sfFault').value === 'missing') {
      s.unreliable = true;
    }

    render();
  });

  // Populate troubleshooting symptoms
  const select = el('sfSymptom');
  select.replaceChildren();

  servoFeedbackCases.forEach((item, i) => {
    const option = document.createElement('option');
    option.value = String(i);
    option.textContent = item.name;
    select.appendChild(option);
  });

  // Display troubleshooting guide
  function renderGuide() {
    const item = servoFeedbackCases[Number(select.value)];
    const steps = el('sfSteps');
    steps.replaceChildren();

    if (!item) {
      el('sfObserved').textContent = 'Select an observed symptom.';
      return;
    }

    el('sfObserved').textContent =
      'Observed problem: ' + item.observed;

    item.steps.forEach(text => {
      const li = document.createElement('li');
      li.textContent = text;
      steps.appendChild(li);
    });
  }

  select.addEventListener('change', renderGuide);
  select.value = '0';

  // Initial render
  renderGuide();
  render();
}