
'use strict';

// Additional Electrical Calculators for V2

function electricalExtraInit() {
  const grid = document.querySelector(
    '#electricalCalculators .calcGrid'
  );

  if (!grid || grid.querySelector('#calcVoltageDrop')) return;

  grid.insertAdjacentHTML('beforeend', `
    <form id="calcVoltageDrop" class="subpanel">
      <h3>Voltage Drop</h3>

      <label>Circuit
        <select name="phase">
          <option value="three">3-Phase</option>
          <option value="single">Single-Phase</option>
        </select>
      </label>

      <label>Line Voltage (V)
        <input name="voltage" type="number"
               value="480" min="0.01" step="any" required>
      </label>

      <label>Load Current (A)
        <input name="amps" type="number"
               value="30" min="0" step="any" required>
      </label>

      <label>One-Way Distance (ft)
        <input name="feet" type="number"
               value="100" min="0" step="any" required>
      </label>

      <label>Conductor Material
        <select name="material">
          <option value="copper">Copper</option>
          <option value="aluminum">Aluminum</option>
        </select>
      </label>

      <label>Wire Size (AWG)
        <select name="awg">
          <option>14</option>
          <option>12</option>
          <option selected>10</option>
          <option>8</option>
          <option>6</option>
          <option>4</option>
          <option>2</option>
          <option>1/0</option>
          <option>2/0</option>
          <option>3/0</option>
          <option>4/0</option>
        </select>
      </label>

      <button type="submit">CALCULATE</button>
      <output id="voltageDropResult"
              aria-live="polite"></output>

      <p class="footNote">
        Approximate resistance-based voltage drop at
        20°C. Does not verify wire ampacity or code
        compliance.
      </p>
    </form>

    <form id="calcTransformer" class="subpanel">
      <h3>Transformer Full-Load Current</h3>

      <label>Phase
        <select name="phase">
          <option value="three">3-Phase</option>
          <option value="single">Single-Phase</option>
        </select>
      </label>

      <label>Transformer Rating (kVA)
        <input name="kva" type="number"
               value="45" min="0.01" step="any" required>
      </label>

      <label>Primary Voltage (V)
        <input name="primary" type="number"
               value="480" min="0.01" step="any" required>
      </label>

      <label>Secondary Voltage (V)
        <input name="secondary" type="number"
               value="208" min="0.01" step="any" required>
      </label>

      <button type="submit">CALCULATE</button>
      <output id="transformerResult"
              aria-live="polite"></output>

      <p class="footNote">
        Enter line-to-line voltages for 3-phase.
        Calculates rated current, not breaker sizing.
      </p>
    </form>
  `);

  // Approximate DC resistance in ohms per 1000 ft,
  // near 20°C: [copper, aluminum]
  const resistance = {
    '14':  [3.07, 4.88],
    '12':  [1.93, 3.08],
    '10':  [1.21, 1.94],
    '8':   [0.764, 1.22],
    '6':   [0.491, 0.778],
    '4':   [0.308, 0.491],
    '2':   [0.194, 0.308],
    '1/0': [0.122, 0.194],
    '2/0': [0.0967, 0.154],
    '3/0': [0.0766, 0.122],
    '4/0': [0.0608, 0.0967]
  };

  const fmt = n => Number(n).toLocaleString('en-US', {
    maximumFractionDigits: 2
  });

  function bind(formId, outputId, calculate) {
    const form = document.getElementById(formId);
    const output = document.getElementById(outputId);

    form.addEventListener('submit', event => {
      event.preventDefault();
      if (!form.reportValidity()) return;

      const values = Object.fromEntries(new FormData(form));
      output.textContent = calculate(values);
    });

    form.requestSubmit();
  }

  // VOLTAGE DROP CALCULATION

  bind('calcVoltageDrop', 'voltageDropResult', v => {
    const ohms = resistance[v.awg][
      v.material === 'copper' ? 0 : 1
    ];

    const volts = Number(v.voltage);
    const amps = Number(v.amps);
    const feet = Number(v.feet);

    if (volts <= 0 || amps < 0 || feet < 0) {
      return 'Check input values.';
    }

    const multiplier = v.phase === 'three'
      ? Math.sqrt(3)
      : 2;

    const drop = multiplier * amps * ohms * feet / 1000;
    const percent = (drop / volts) * 100;
    const remaining = volts - drop;

    return `${fmt(drop)} V drop (${fmt(percent)}%)
      | Approx. load voltage: ${fmt(remaining)} V`;
  });

  // TRANSFORMER CURRENT CALCULATION

  bind('calcTransformer', 'transformerResult', v => {
    const kva = Number(v.kva);
    const primary = Number(v.primary);
    const secondary = Number(v.secondary);

    if (kva <= 0 || primary <= 0 || secondary <= 0) {
      return 'Enter positive ratings and voltages.';
    }

    const divisor = v.phase === 'three'
      ? Math.sqrt(3)
      : 1;

    const primaryAmps = kva * 1000 / (divisor * primary);
    const secondaryAmps = kva * 1000 / (divisor * secondary);

    return `Primary: ${fmt(primaryAmps)} A
      | Secondary: ${fmt(secondaryAmps)} A`;
  });
}
