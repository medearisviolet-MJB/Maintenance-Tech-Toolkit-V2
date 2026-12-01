
'use strict';

// MTT V2 — Motor & VFD Calculators

function vfdCalculatorsHTML() {
  return `
    <section id="vfdCalcPage" class="subpanel">
      <style>
        #vfdCalcPage .vfdCalcCard {
          background: #102a3b;
          border: 1px solid #496b84;
          border-radius: 9px;
          padding: 4px 14px 15px;
          margin-top: 12px;
        }

        #vfdCalcPage summary {
          cursor: pointer;
          padding: 13px 0;
          color: #9bd3ff;
          font-weight: 700;
        }

        #vfdCalcPage form {
          display: grid;
          grid-template-columns:
            repeat(auto-fit, minmax(min(100%, 180px), 1fr));
          gap: 12px;
          align-items: end;
        }

        #vfdCalcPage label {
          display: grid;
          gap: 6px;
          color: #c4d6e4;
          font-size: 13px;
        }

        #vfdCalcPage input {
          width: 100%;
          min-width: 0;
          padding: 10px;
          border: 1px solid #7795aa;
          border-radius: 6px;
          color: white;
          background: #18394f;
        }

        #vfdCalcPage button {
          padding: 11px;
          color: white;
          background: #28638e;
          border: 1px solid #7bb3da;
          border-radius: 6px;
          cursor: pointer;
        }

        #vfdCalcPage output {
          grid-column: 1 / -1;
          display: block;
          padding: 12px;
          min-height: 44px;
          background: #0c2534;
          border-left: 4px solid #4bd58d;
          border-radius: 5px;
          color: #b3ffd5;
          line-height: 1.5;
          font-family: Consolas, monospace;
        }
      </style>

      <h3>Motor & VFD Calculators</h3>

      <p class="footNote">
        Practical motor-speed and conveyor calculations.
        Open each calculator independently.
      </p>

      <details class="vfdCalcCard">
        <summary>Motor RPM at VFD Frequency</summary>

        <form id="vfdCalcRpm">
          <label>Motor Nameplate RPM
            <input name="ratedRpm" type="number"
                   min="1" step="any"
                   value="1750" required>
          </label>

          <label>Motor Rated Frequency (Hz)
            <input name="ratedHz" type="number"
                   min="0.01" step="any"
                   value="60" required>
          </label>

          <label>VFD Output Frequency (Hz)
            <input name="outputHz" type="number"
                   min="0" step="any"
                   value="45" required>
          </label>

          <button type="submit">CALCULATE</button>

          <output id="vfdRpmResult"
                  aria-live="polite"></output>
        </form>

        <p class="footNote">
          Nameplate-speed estimate. Actual RPM varies
          with slip, load and motor-control mode.
        </p>
      </details>

      <details class="vfdCalcCard">
        <summary>Conveyor Belt Speed</summary>

        <form id="vfdCalcConveyor">
          <label>Motor Shaft Speed (RPM)
            <input name="motorRpm" type="number"
                   min="0" step="any"
                   value="1750" required>
          </label>

          <label>Gear Ratio (motor : roller)
            <input name="ratio" type="number"
                   min="0.01" step="any"
                   value="20" required>
          </label>

          <label>Drive Roller Diameter (in)
            <input name="diameter" type="number"
                   min="0.01" step="any"
                   value="4" required>
          </label>

          <button type="submit">CALCULATE</button>

          <output id="vfdConveyorResult"
                  aria-live="polite"></output>
        </form>

        <p class="footNote">
          Theoretical belt speed without slip.
          A 20:1 ratio means the motor makes 20
          revolutions per roller revolution.
        </p>
      </details>

      <details class="vfdCalcCard">
        <summary>4–20 mA to VFD Speed Reference</summary>

        <form id="vfdCalcSignal">
          <label>Analog Signal (mA)
            <input name="ma" type="number"
                   min="4" max="20" step="any"
                   value="12" required>
          </label>

          <label>Frequency at 4 mA (Hz)
            <input name="minHz" type="number"
                   min="0" step="any"
                   value="0" required>
          </label>

          <label>Frequency at 20 mA (Hz)
            <input name="maxHz" type="number"
                   min="0" step="any"
                   value="60" required>
          </label>

          <button type="submit">CALCULATE</button>

          <output id="vfdSignalResult"
                  aria-live="polite"></output>
        </form>

        <p class="footNote">
          Assumes linear analog scaling.
          Actual drive reference selection,
          scaling and speed limits may differ.
        </p>
      </details>
    </section>
  `;
}

function vfdCalculatorsInit() {
  const root = document.getElementById('vfdCalcPage');

  if (!root || root.dataset.initialized === 'true') {
    return;
  }

  root.dataset.initialized = 'true';

  const fmt = n => Number(n).toLocaleString('en-US', {
    maximumFractionDigits: 2
  });

  function bind(formId, outputId, calculate) {
    const form = root.querySelector('#' + formId);
    const output = root.querySelector('#' + outputId);

    form.addEventListener('submit', event => {
      event.preventDefault();

      if (!form.reportValidity()) return;

      const values = Object.fromEntries(
        new FormData(form)
      );

      output.textContent = calculate(values);
    });

    form.requestSubmit();
  }

  // MOTOR RPM ESTIMATE

  bind('vfdCalcRpm', 'vfdRpmResult', v => {
    const ratedRpm = Number(v.ratedRpm);
    const ratedHz = Number(v.ratedHz);
    const outputHz = Number(v.outputHz);

    if (
      ratedRpm <= 0 ||
      ratedHz <= 0 ||
      outputHz < 0
    ) {
      return 'Check motor ratings and frequency.';
    }

    const rpm = ratedRpm * outputHz / ratedHz;

    return `Estimated motor speed: ${fmt(rpm)} RPM`;
  });

  // CONVEYOR BELT SPEED

  bind('vfdCalcConveyor', 'vfdConveyorResult', v => {
    const motorRpm = Number(v.motorRpm);
    const ratio = Number(v.ratio);
    const diameter = Number(v.diameter);

    if (
      motorRpm < 0 ||
      ratio <= 0 ||
      diameter <= 0
    ) {
      return 'Check RPM, ratio and roller diameter.';
    }

    const rollerRpm = motorRpm / ratio;

    const feetPerMinute =
      Math.PI * diameter * rollerRpm / 12;

    const metersPerMinute =
      feetPerMinute * 0.3048;

    return `Roller: ${fmt(rollerRpm)} RPM | ` +
      `Belt: ${fmt(feetPerMinute)} ft/min ` +
      `(${fmt(metersPerMinute)} m/min)`;
  });

  // 4–20 mA SPEED REFERENCE SCALING

  bind('vfdCalcSignal', 'vfdSignalResult', v => {
    const ma = Number(v.ma);
    const minHz = Number(v.minHz);
    const maxHz = Number(v.maxHz);

    if (
      ma < 4 ||
      ma > 20 ||
      minHz < 0 ||
      maxHz <= minHz
    ) {
      return 'Check signal and frequency range.';
    }

    const percent = (ma - 4) / 16;

    const hz = minHz +
      percent * (maxHz - minHz);

    return `Speed reference: ${fmt(hz)} Hz | ` +
      `${fmt(percent * 100)}% of span`;
  });
}
