
'use strict';

// V2 Electrical — Motor HP and 3-Phase Heater

function electricalPowerInit() {
  const grid = document.querySelector(
    '#electricalCalculators .calcGrid'
  );

  if (!grid || document.getElementById('calcMotorHP')) return;

  grid.insertAdjacentHTML('beforeend', `
    <form id="calcMotorHP" class="subpanel">
      <h3>Motor Horsepower</h3>

      <label>Motor Phase
        <select name="phase">
          <option value="3">Three-Phase</option>
          <option value="1">Single-Phase</option>
        </select>
      </label>

      <label>Voltage (V)
        <input name="volts" type="number"
               value="480" min="0.01" step="any" required>
      </label>

      <label>Motor Current (A)
        <input name="amps" type="number"
               value="10" min="0" step="any" required>
      </label>

      <label>Efficiency (%)
        <input name="eff" type="number"
               value="90" min="0.01" max="100"
               step="any" required>
      </label>

      <label>Power Factor
        <input name="pf" type="number"
               value="0.85" min="0.01" max="1"
               step="any" required>
      </label>

      <button type="submit">CALCULATE</button>
      <output id="motorHPResult"
              aria-live="polite"></output>

      <p class="footNote">
        Estimated mechanical output HP using electrical
        input, efficiency, and power factor.
        Not a motor nameplate rating.
      </p>
    </form>

    <form id="calcHeater" class="subpanel">
      <h3>Three-Phase Heater</h3>

      <label>Heating Element Connection
        <select name="connection">
          <option value="delta">Delta</option>
          <option value="wye">Wye</option>
        </select>
      </label>

      <label>Line Voltage (V)
        <input name="volts" type="number"
               value="480" min="0.01" step="any" required>
      </label>

      <label>Resistance Per Element (Ω)
        <input name="ohms" type="number"
               value="24" min="0.000001"
               step="any" required>
      </label>

      <button type="submit">CALCULATE</button>
      <output id="heaterResult"
              aria-live="polite"></output>

      <p class="footNote">
        Assumes three identical resistive heating
        elements in a balanced circuit.
        Confirm actual element ratings and resistance.
      </p>
    </form>
  `);

  const fmt = n => Number(n).toLocaleString('en-US', {
    maximumFractionDigits: 2
  });

  // MOTOR HORSEPOWER
  const motorForm = document.getElementById('calcMotorHP');

  motorForm.addEventListener('submit', event => {
    event.preventDefault();

    if (!motorForm.reportValidity()) return;

    const v = Object.fromEntries(new FormData(motorForm));

    const volts = Number(v.volts);
    const amps = Number(v.amps);
    const efficiency = Number(v.eff) / 100;
    const pf = Number(v.pf);

    const multiplier = v.phase === '3'
      ? Math.sqrt(3)
      : 1;

    const inputWatts = multiplier * volts * amps * pf;
    const outputWatts = inputWatts * efficiency;
    const hp = outputWatts / 746;

    document.getElementById('motorHPResult').textContent =
      `${fmt(hp)} HP | ` +
      `${fmt(outputWatts / 1000)} kW mechanical output`;
  });

  // THREE-PHASE HEATER
  const heaterForm = document.getElementById('calcHeater');

  heaterForm.addEventListener('submit', event => {
    event.preventDefault();

    if (!heaterForm.reportValidity()) return;

    const v = Object.fromEntries(new FormData(heaterForm));

    const lineVoltage = Number(v.volts);
    const resistance = Number(v.ohms);
    const isDelta = v.connection === 'delta';

    const elementVoltage = isDelta
      ? lineVoltage
      : lineVoltage / Math.sqrt(3);

    const elementCurrent = elementVoltage / resistance;

    const lineCurrent = isDelta
      ? elementCurrent * Math.sqrt(3)
      : elementCurrent;

    const totalWatts =
      3 * elementVoltage * elementCurrent;

    document.getElementById('heaterResult').textContent =
      `${isDelta ? 'DELTA' : 'WYE'} | ` +
      `Line Current: ${fmt(lineCurrent)} A | ` +
      `Element Voltage: ${fmt(elementVoltage)} V | ` +
      `Total Power: ${fmt(totalWatts / 1000)} kW`;
  });

  motorForm.requestSubmit();
  heaterForm.requestSubmit();
}
