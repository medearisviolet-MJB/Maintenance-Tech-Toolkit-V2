
'use strict';

// V2: Motor overload reference and power-factor calculators.
function electricalMoreInit() {
  const grid = document.querySelector('#electricalCalculators .calcGrid');
  if (!grid || document.getElementById('calcOverload')) return;

  grid.insertAdjacentHTML('beforeend', `
    <form id="calcOverload" class="subpanel">
      <h3>Motor Overload Reference</h3>
      <label>Motor Nameplate FLA (A)
        <input name="fla" type="number" value="15"
               min="0.01" step="any" required>
      </label>
      <label>Reference Multiplier
        <select name="factor">
          <option value="1.25">125% of nameplate FLA</option>
          <option value="1.15">115% of nameplate FLA</option>
        </select>
      </label>
      <button type="submit">CALCULATE</button>
      <output id="overloadResult" aria-live="polite"></output>
      <p class="footNote">
        Reference calculation only. Use motor nameplate data,
        overload-device instructions, and applicable code to
        determine actual settings.
      </p>
    </form>

    <form id="calcPowerFactor" class="subpanel">
      <h3>Power Factor</h3>
      <label>Calculation Mode
        <select name="mode" id="pfMode">
          <option value="kwkva">kW + kVA</option>
          <option value="kwpf">kW + PF</option>
          <option value="kvapf">kVA + PF</option>
          <option value="kwkvar">kW + kVAR</option>
        </select>
      </label>
      <label id="pfALabel">Real Power (kW)
        <input name="a" type="number" value="10"
               min="0" step="any" required>
      </label>
      <label id="pfBLabel">Apparent Power (kVA)
        <input name="b" type="number" value="12.5"
               min="0" step="any" required>
      </label>
      <button type="submit">CALCULATE</button>
      <output id="pfResult" aria-live="polite"></output>
      <p class="footNote">
        Uses power magnitudes for a simplified AC power triangle.
        Does not determine leading or lagging PF.
      </p>
    </form>
  `);

  const fmt = n => Number(n).toLocaleString('en-US', {
    maximumFractionDigits: 3
  });

  const overload = document.getElementById('calcOverload');

  overload.addEventListener('submit', e => {
    e.preventDefault();
    if (!overload.reportValidity()) return;

    const v = Object.fromEntries(new FormData(overload));
    const amps = Number(v.fla) * Number(v.factor);

    document.getElementById('overloadResult').textContent =
      Number(v.fla) > 0
        ? `Reference current: ${fmt(amps)} A`
        : 'FLA must be greater than zero.';
  });

  overload.requestSubmit();

  const pfForm = document.getElementById('calcPowerFactor');
  const pfMode = document.getElementById('pfMode');
  const pfA = pfForm.elements.namedItem('a');
  const pfB = pfForm.elements.namedItem('b');

  const modes = {
    kwkva: ['Real Power (kW)', 'Apparent Power (kVA)', 10, 12.5],
    kwpf: ['Real Power (kW)', 'Power Factor (0–1)', 10, 0.85],
    kvapf: ['Apparent Power (kVA)', 'Power Factor (0–1)', 12.5, 0.85],
    kwkvar: ['Real Power (kW)', 'Reactive Power (kVAR)', 10, 7.5]
  };

  pfMode.addEventListener('change', () => {
    const [aLabel, bLabel, aDefault, bDefault] =
      modes[pfMode.value];

    document.getElementById('pfALabel').firstChild.textContent =
      aLabel;

    document.getElementById('pfBLabel').firstChild.textContent =
      bLabel;

    pfA.value = aDefault;
    pfB.value = bDefault;

    pfB.max = pfMode.value.endsWith('pf') ? '1' : '';

    pfForm.requestSubmit();
  });

  pfForm.addEventListener('submit', e => {
    e.preventDefault();
    if (!pfForm.reportValidity()) return;

    const a = Number(pfA.value);
    const b = Number(pfB.value);

    let kw, kva, kvar;

    switch (pfMode.value) {
      case 'kwkva':
        if (b <= 0 || a > b) {
          return showError('kVA must be at least kW and greater than zero.');
        }
        kw = a;
        kva = b;
        kvar = Math.sqrt(Math.max(0, kva ** 2 - kw ** 2));
        break;

      case 'kwpf':
        if (a <= 0 || b <= 0 || b > 1) {
          return showError('Enter kW > 0 and PF between 0 and 1.');
        }
        kw = a;
        kva = kw / b;
        kvar = Math.sqrt(Math.max(0, kva ** 2 - kw ** 2));
        break;

      case 'kvapf':
        if (a <= 0 || b <= 0 || b > 1) {
          return showError('Enter kVA > 0 and PF between 0 and 1.');
        }
        kva = a;
        kw = kva * b;
        kvar = Math.sqrt(Math.max(0, kva ** 2 - kw ** 2));
        break;

      case 'kwkvar':
        if (a < 0 || b < 0 || a + b === 0) {
          return showError('Enter nonnegative values, not both zero.');
        }
        kw = a;
        kvar = b;
        kva = Math.hypot(kw, kvar);
        break;
    }

    const pf = kw / kva;

    document.getElementById('pfResult').textContent =
      `PF: ${fmt(pf)} | ${fmt(kw)} kW | ` +
      `${fmt(kva)} kVA | ${fmt(kvar)} kVAR`;
  });

  function showError(message) {
    document.getElementById('pfResult').textContent = message;
  }

  pfForm.requestSubmit();
}
