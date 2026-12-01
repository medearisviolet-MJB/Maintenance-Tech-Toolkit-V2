
'use strict';

// MTT V2 — Feedback & Encoders

const servoFeedbackCases = [
  {
    name: 'Feedback signal missing',
    observed: 'Axis reports loss of feedback or actual position no longer updates.',
    steps: [
      'Record the drive fault, axis status, and feedback diagnostics before resetting.',
      'Identify the motor, drive, encoder type, and connector from machine drawings.',
      'Check feedback cable routing, connectors, and shielding with power isolated.',
      'Review encoder supply and link quality using manufacturer diagnostics.',
      'Compare feedback readings with actual motion only under an authorized safe test.'
    ]
  },
  {
    name: 'Excessive following error',
    observed: 'Commanded position moves ahead of actual feedback and the axis trips.',
    steps: [
      'Review commanded position, actual position, and following-error trend.',
      'Check machine load, obstruction, coupling condition, and brake release.',
      'Review acceleration, speed limits, tuning, and motor sizing.',
      'Check feedback errors and mechanical position discrepancies.',
      'Correct the cause before an approved reset and test move.'
    ]
  },
  {
    name: 'Position drift or lost home',
    observed: 'Axis position changes unexpectedly or the machine loses its calibrated home.',
    steps: [
      'Record current position, home status, and feedback faults.',
      'Check slipping couplings, backlash, and mechanical movement while stopped.',
      'Review absolute versus incremental feedback and homing logic.',
      'Check encoder mounting and configuration after replacement.',
      'Use the approved homing and position-validation procedure.'
    ]
  },
  {
    name: 'Intermittent encoder faults',
    observed: 'Feedback faults appear during certain moves, cable flexing, or vibration.',
    steps: [
      'Review fault timestamps and correlate them with motion and temperature.',
      'Inspect strain relief, bend radius, routing, and shielding after isolation.',
      'Review manufacturer link-quality or error counters if supported.',
      'Check connectors for corrosion, loose connections, or damage.',
      'Replace confirmed defective parts and validate operation.'
    ]
  }
];

function servoFeedbackHTML() {
  return `
    <section id="servoFeedbackPage" class="subpanel">
      <style>
        #servoFeedbackPage details {
          margin: 12px 0;
          padding: 5px 14px 15px;
          border: 1px solid #45677f;
          border-radius: 9px;
          background: #112b3e;
        }

        #servoFeedbackPage summary {
          padding: 13px 0;
          cursor: pointer;
          color: #9bd3ff;
          font-weight: 700;
        }

        #servoFeedbackPage .sfGrid {
          display: grid;
          grid-template-columns:
            repeat(auto-fit, minmax(min(100%, 170px), 1fr));
          gap: 12px;
          margin: 12px 0;
        }

        #servoFeedbackPage label {
          display: grid;
          gap: 6px;
          color: #c3d7e5;
          font-size: 13px;
        }

        #servoFeedbackPage input,
        #servoFeedbackPage select {
          width: 100%;
          min-width: 0;
          padding: 10px;
          color: white;
          border: 1px solid #718fa5;
          border-radius: 6px;
          background: #18384d;
        }

        #servoFeedbackPage .sfButtons {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin: 12px 0;
        }

        #servoFeedbackPage button {
          padding: 10px 13px;
          color: white;
          background: #28638e;
          border: 1px solid #8cbfe3;
          border-radius: 7px;
          cursor: pointer;
        }

        #servoFeedbackPage .sfValue {
          background: #0c2333;
          border: 1px solid #36576e;
          padding: 11px;
          border-radius: 6px;
        }

        #servoFeedbackPage .sfValue small {
          display: block;
          color: #a9bdce;
        }

        #servoFeedbackPage .sfValue strong {
          font: 700 17px Consolas, monospace;
          color: #d8edfa;
        }

        #servoFeedbackPage .sfWarning {
          padding: 12px;
          background: #293b49;
          border-left: 4px solid #f0bc5f;
          border-radius: 5px;
          line-height: 1.5;
        }

        #servoFeedbackPage li {
          margin: 9px 0;
          line-height: 1.5;
        }
      </style>

      <h3>Feedback & Encoders</h3>

      <p class="footNote">
        Encoder principles, interactive pulse-counting,
        and servo feedback troubleshooting.
      </p>

      <details>
        <summary>Encoder Types — Quick Reference</summary>

        <p>
          <b>Incremental A/B:</b> Quadrature pulse channels
          indicate movement and direction. A Z channel,
          if present, provides an index reference.
        </p>

        <p>
          <b>Absolute Encoder:</b> Reports an absolute
          position value. Multi-turn capability depends
          on the encoder and configuration.
        </p>

        <p>
          <b>Kinetix 5500:</b> Supports approved motor
          feedback through its DSL feedback interface.
        </p>

        <p>
          <b>Kinetix 5700:</b> Supports DSL motor feedback
          and a universal feedback interface for
          additional encoder types on applicable models.
        </p>

        <p class="footNote">
          The simulator below models incremental A/B
          counting, not actual DSL or EnDat protocols.
        </p>
      </details>

      <details>
        <summary>Interactive Incremental Encoder Simulator</summary>

        <div class="sfGrid">
          <label>Encoder PPR
            <input id="sfPpr" type="number"
                   min="1" max="100000" step="1"
                   value="1024">
          </label>

          <label>Quadrature Decoding
            <select id="sfDecode">
              <option value="1">x1</option>
              <option value="2">x2</option>
              <option value="4" selected>x4</option>
            </select>
          </label>

          <label>Travel per Motor Revolution (mm)
            <input id="sfTravel" type="number"
                   min="0.001" max="10000" step="any"
                   value="5">
          </label>

          <label>Inject Feedback Condition
            <select id="sfFault">
              <option value="none">Normal Feedback</option>
              <option value="missing">Feedback Lost</option>
              <option value="intermittent">
                Missed Pulses (50%)
              </option>
            </select>
          </label>
        </div>

        <div class="sfButtons">
          <button type="button" id="sfPlus">
            FORWARD +100 CYCLES
          </button>

          <button type="button" id="sfMinus">
            REVERSE -100 CYCLES
          </button>

          <button type="button" id="sfReset">
            RESET COUNTS
          </button>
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
            <small>Position Error</small>
            <strong id="sfError">0.000 mm</strong>
          </div>

          <div class="sfValue">
            <small>Feedback Position</small>
            <strong id="sfPosition">0.000 mm</strong>
          </div>

          <div class="sfValue">
            <small>Feedback Status</small>
            <strong id="sfStatus">IN SYNC</strong>
          </div>
        </div>

        <p id="sfInfo" class="footNote"
           aria-live="polite"></p>

        <p class="footNote">
          One cycle is one A-channel period.
          x4 decoding counts four edges per cycle.
          Changing PPR or decoding resets virtual counts.
        </p>
      </details>

      <details>
        <summary>Feedback Troubleshooting — Field Guide</summary>

        <label>Observed Symptom
          <select id="sfSymptom"></select>
        </label>

        <div class="sfWarning" id="sfObserved"></div>

        <h4>Diagnostic Steps</h4>
        <ol id="sfSteps"></ol>

        <p class="footNote">
          Follow plant LOTO, motion safety and
          manufacturer procedures. Never disconnect
          an encoder or release a holding brake
          on an unsecured axis.
        </p>
      </details>
    </section>
  `;
}

function servoFeedbackInit() {
  const root = document.getElementById('servoFeedbackPage');

  if (!root || root.dataset.ready === '1') return;

  root.dataset.ready = '1';

  const el = id => root.querySelector('#' + id);

  const s = {
    command: 0,
    feedback: 0
  };

  function settings() {
    const ppr = Number(el('sfPpr').value);
    const decode = Number(el('sfDecode').value);
    const travel = Number(el('sfTravel').value);

    if (
      !Number.isInteger(ppr) ||
      ppr < 1 || ppr > 100000 ||
      ![1, 2, 4].includes(decode) ||
      !Number.isFinite(travel) ||
      travel <= 0 || travel > 10000
    ) {
      return null;
    }

    return {
      decode,
      countsPerRev: ppr * decode,
      travel
    };
  }

  function render() {
    const cfg = settings();

    if (!cfg) {
      el('sfInfo').textContent =
        'Enter valid PPR and travel settings.';
      return;
    }

    const errorCounts = s.command - s.feedback;

    const position =
      s.feedback / cfg.countsPerRev * cfg.travel;

    const error =
      errorCounts / cfg.countsPerRev * cfg.travel;

    el('sfCpr').textContent =
      cfg.countsPerRev.toLocaleString();

    el('sfCommand').textContent =
      s.command.toLocaleString();

    el('sfActual').textContent =
      s.feedback.toLocaleString();

    el('sfError').textContent =
      error.toFixed(3) + ' mm';

    el('sfPosition').textContent =
      position.toFixed(3) + ' mm';

    const mismatch = errorCounts !== 0;

    el('sfStatus').textContent =
      mismatch ? 'MISMATCH' : 'IN SYNC';

    el('sfStatus').style.color =
      mismatch ? '#ffb16b' : '#67e8a4';

    el('sfInfo').textContent = mismatch
      ? 'Command and feedback differ. Investigate the simulated fault.'
      : 'Command and feedback agree. Inject a fault and move again.';
  }

  function move(direction) {
    const cfg = settings();

    if (!cfg) {
      render();
      return;
    }

    const delta = direction * 100 * cfg.decode;
    const mode = el('sfFault').value;

    const received =
      mode === 'missing'
        ? 0
        : mode === 'intermittent'
          ? delta / 2
          : delta;

    s.command += delta;
    s.feedback += received;

    render();
  }

  el('sfPlus').addEventListener('click', () => move(1));

  el('sfMinus').addEventListener('click', () => move(-1));

  el('sfReset').addEventListener('click', () => {
    s.command = 0;
    s.feedback = 0;
    el('sfFault').value = 'none';

    render();
  });

  ['sfPpr', 'sfDecode'].forEach(id => {
    el(id).addEventListener('change', () => {
      s.command = 0;
      s.feedback = 0;
      render();
    });
  });

  el('sfTravel').addEventListener('input', render);
  el('sfFault').addEventListener('change', render);

  const select = el('sfSymptom');

  servoFeedbackCases.forEach((item, i) => {
    const option = document.createElement('option');

    option.value = String(i);
    option.textContent = item.name;

    select.appendChild(option);
  });

  function renderGuide() {
    const item =
      servoFeedbackCases[Number(select.value)];

    el('sfObserved').textContent =
      'Observed problem: ' + item.observed;

    const steps = el('sfSteps');
    steps.replaceChildren();

    item.steps.forEach(text => {
      const li = document.createElement('li');
      li.textContent = text;
      steps.appendChild(li);
    });
  }

  select.addEventListener('change', renderGuide);

  select.value = '0';
  renderGuide();
  render();
}
