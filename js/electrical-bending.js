
'use strict';

// V2 Electrical — Offset and Back-to-Back 90° Bending
function electricalBendingInit() {
  const grid = document.querySelector('#electricalCalculators .calcGrid');

  if (!grid || document.getElementById('calcBendOffset')) return;

  grid.insertAdjacentHTML('beforeend', `

    <details class="mttCalcDetails">

      <summary>Conduit Offset Bending</summary>

      <form id="calcBendOffset" class="subpanel">

        <label>Offset Height (in)
          <input name="height" type="number" value="4"
                 min="0.01" step="any" required>
        </label>

        <label>Angle of Each Bend
          <select name="angle">
            <option value="10">10°</option>
            <option value="22.5">22.5°</option>
            <option value="30" selected>30°</option>
            <option value="45">45°</option>
            <option value="60">60°</option>
          </select>
        </label>

        <button type="submit">CALCULATE OFFSET</button>

        <output id="bendOffsetResult"
                aria-live="polite"></output>

        <p class="footNote">
          Uses common hand-bender multipliers and approximate
          shrink. Check your bender's markings and instructions.
        </p>

      </form>

    </details>


    <details class="mttCalcDetails">

      <summary>Back-to-Back 90° Bends</summary>

      <form id="calcBackToBack" class="subpanel">

        <label>Desired Back-to-Back Distance (in)
          <input name="distance" type="number" value="24"
                 min="0.01" step="any" required>
        </label>

        <button type="submit">SHOW BEND MARK</button>

        <output id="backToBackResult"
                aria-live="polite"></output>

        <p class="footNote">
          For a standard U-shaped back-to-back bend using a
          bender with a star point. Verify tool clearance
          and orientation.
        </p>

      </form>

    </details>

  `);

  const fmt = n => Number(n).toLocaleString('en-US', {
    maximumFractionDigits: 3
  });

  // Multiplier = spacing per inch of offset.
  // Shrink = approximate inches per inch of offset.
  const chart = {
    '10':   { multiplier: 6,   shrink: 1 / 16 },
    '22.5': { multiplier: 2.6, shrink: 3 / 16 },
    '30':   { multiplier: 2,   shrink: 1 / 4 },
    '45':   { multiplier: 1.4, shrink: 3 / 8 },
    '60':   { multiplier: 1.2, shrink: 1 / 2 }
  };

  // OFFSET BENDING
  const offsetForm = document.getElementById('calcBendOffset');

  offsetForm.addEventListener('submit', event => {
    event.preventDefault();
    if (!offsetForm.reportValidity()) return;

    const v = Object.fromEntries(new FormData(offsetForm));
    const height = Number(v.height);
    const factors = chart[v.angle];

    if (!(height > 0) || !factors) return;

    const spacing = height * factors.multiplier;
    const shrink = height * factors.shrink;

    document.getElementById('bendOffsetResult').textContent =
      `Mark spacing: ${fmt(spacing)} in | ` +
      `Estimated shrink: ${fmt(shrink)} in | ` +
      `Two ${v.angle}° bends`;
  });

  // BACK-TO-BACK 90° BENDING
  const backForm = document.getElementById('calcBackToBack');

  backForm.addEventListener('submit', event => {
    event.preventDefault();
    if (!backForm.reportValidity()) return;

    const distance = Number(
      backForm.elements.namedItem('distance').value
    );

    if (!(distance > 0)) return;

    document.getElementById('backToBackResult').textContent =
      `Measure ${fmt(distance)} in from the back of the ` +
      `first 90° and mark the conduit. Align the bender ` +
      `STAR with the mark for the second 90° bend.`;
  });

  offsetForm.requestSubmit();
  backForm.requestSubmit();
}
