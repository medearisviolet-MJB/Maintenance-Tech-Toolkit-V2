
'use strict';

// Electrical Calculators — V2

function electricalHTML() {
  return `
  <div id="electricalCalculators">
    <style>
      #electricalCalculators .calcGrid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(min(100%, 290px), 1fr));
        gap: 12px;
      }
      #electricalCalculators form {
        display: grid;
        gap: 11px;
      }
      #electricalCalculators label {
        display: grid;
        gap: 5px;
        color: #bdcfe0;
        font-size: 13px;
      }
      #electricalCalculators input,
      #electricalCalculators select {
        background: #172d41;
        color: white;
        border: 1px solid #607e99;
        border-radius: 6px;
        padding: 10px;
        width: 100%;
        min-width: 0;
      }
      #electricalCalculators button {
        background: #28608a;
        color: white;
        border: 1px solid #72a9d9;
        border-radius: 7px;
        padding: 11px;
        font-weight: 750;
      }
      #electricalCalculators output {
        display: block;
        background: #0c2433;
        border-left: 4px solid #55d693;
        padding: 12px;
        color: #b3ffd5;
        border-radius: 5px;
        min-height: 45px;
        font-family: Consolas, monospace;
        line-height: 1.5;
      }
    </style>

    <div class="subpanel">
      <h3>Electrical Calculators</h3>
      <p class="footNote">
        Training and estimating tools. Verify real equipment
        ratings and applicable electrical code requirements.
      </p>
    </div>

    <div class="calcGrid">

      <form id="calcOhm" class="subpanel">
        <h3>Ohm's Law</h3>
        <label>Voltage (V)
          <input name="volts" type="number" step="any"
                 value="24" required>
        </label>
        <label>Resistance (Ω)
          <input name="ohms" type="number" step="any"
                 min="0.000001" value="12" required>
        </label>
        <button type="submit">CALCULATE</button>
        <output id="ohmResult" aria-live="polite"></output>
      </form>

      <form id="calcMotor" class="subpanel">
        <h3>3-Phase Motor Current</h3>
        <label>Motor horsepower (HP)
          <input name="hp" type="number" step="any"
                 min="0.01" value="10" required>
        </label>
        <label>Line voltage (V)
          <input name="volts" type="number" step="any"
                 min="0.01" value="480" required>
        </label>
        <label>Efficiency (%)
          <input name="eff" type="number" step="any"
                 min="0.1" max="100" value="90" required>
        </label>
        <label>Power factor
          <input name="pf" type="number" step="any"
                 min="0.01" max="1" value="0.85" required>
        </label>
        <button type="submit">CALCULATE</button>
        <output id="motorResult" aria-live="polite"></output>
      </form>

      <form id="calc420" class="subpanel">
        <h3>4–20 mA Scaling</h3>
        <label>Signal (mA)
          <input name="ma" type="number" step="any"
                 min="4" max="20" value="12" required>
        </label>
        <label>Engineering minimum
          <input name="min" type="number" step="any"
                 value="0" required>
        </label>
        <label>Engineering maximum
          <input name="max" type="number" step="any"
                 value="100" required>
        </label>
        <label>Units
          <select name="units">
            <option value="%">%</option>
            <option value="PSI">PSI</option>
            <option value="°F">°F</option>
            <option value="°C">°C</option>
            <option value="GPM">GPM</option>
            <option value="in">in</option>
          </select>
        </label>
        <button type="submit">CALCULATE</button>
        <output id="maResult" aria-live="polite"></output>
      </form>

      <form id="calcRpm" class="subpanel">
        <h3>VFD / Motor Synchronous RPM</h3>
        <label>Frequency (Hz)
          <input name="hz" type="number" step="any"
                 min="0" value="60" required>
        </label>
        <label>Motor poles
          <select name="poles">
            <option>2</option>
            <option selected>4</option>
            <option>6</option>
            <option>8</option>
          </select>
        </label>
        <button type="submit">CALCULATE</button>
        <output id="rpmResult" aria-live="polite"></output>
      </form>

    </div>
  </div>`;
}

function electricalInit() {
  const fmt = number =>
    Number(number).toLocaleString('en-US', {
      maximumFractionDigits: 3
    });

  const wire = (id, calculate) => {
    const form = document.getElementById(id);
    if (!form) return;

    form.addEventListener('submit', event => {
      event.preventDefault();
      if (!form.reportValidity()) return;

      const values = Object.fromEntries(new FormData(form));
      calculate(values);
    });

    form.requestSubmit();
  };

  wire('calcOhm', v => {
    const volts = Number(v.volts);
    const ohms = Number(v.ohms);

    document.getElementById('ohmResult').textContent =
      ohms > 0
        ? `${fmt(volts / ohms)} A | ${fmt(volts * volts / ohms)} W`
        : 'Resistance must be greater than zero.';
  });

  wire('calcMotor', v => {
    const hp = Number(v.hp);
    const volts = Number(v.volts);
    const eff = Number(v.eff);
    const pf = Number(v.pf);

    const valid = hp > 0 && volts > 0 &&
      eff > 0 && eff <= 100 && pf > 0 && pf <= 1;

    const amps = valid
      ? hp * 746 / (Math.sqrt(3) * volts * (eff / 100) * pf)
      : 0;

    document.getElementById('motorResult').textContent =
      valid
        ? `${fmt(amps)} A estimated current. Not NEC table FLC.`
        : 'Enter valid positive motor values.';
  });

  wire('calc420', v => {
    const ma = Number(v.ma);
    const lo = Number(v.min);
    const hi = Number(v.max);

    const valid = ma >= 4 && ma <= 20 && hi > lo;

    document.getElementById('maResult').textContent =
      valid
        ? `${fmt(lo + ((ma - 4) / 16) * (hi - lo))} ${v.units} | ${fmt(((ma - 4) / 16) * 100)}% of span`
        : 'Check signal and engineering range.';
  });

  wire('calcRpm', v => {
    const hz = Number(v.hz);
    const poles = Number(v.poles);

    document.getElementById('rpmResult').textContent =
      hz >= 0
        ? `${fmt(120 * hz / poles)} synchronous RPM. Actual induction-motor RPM is lower due to slip.`
        : 'Frequency cannot be negative.';
  });
}
