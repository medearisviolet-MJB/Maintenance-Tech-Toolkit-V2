
'use strict';

// =============================================
// MTT V2 — CONDUIT BENDING CALCULATORS
// Offset and Back-to-Back 90° Bending
//
// References:
// Greenlee SITE-RITE Hand Bender Manual
// Klein Tools Conduit Bender Guide
// =============================================

function electricalBendingInit() {

  const grid = document.querySelector(
    '#electricalCalculators .calcGrid'
  );

  if (!grid || document.getElementById('calcBendOffset')) return;

  grid.insertAdjacentHTML('beforeend', `

    <details class="mttCalcDetails">

      <summary>Conduit Offset Bending</summary>

      <form id="calcBendOffset" class="subpanel">

        <label>Offset Height (in)

          <input name="height"
                 type="number"
                 value="4"
                 min="0.01"
                 step="any"
                 required>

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

        <button type="submit">
          CALCULATE OFFSET
        </button>

        <output id="bendOffsetResult"
                aria-live="polite"></output>

        <p class="footNote">

          Mark spacing = offset height × multiplier.
          Estimated shrink = offset height × shrink factor.

          Uses rounded hand-bender field constants
          published by Greenlee and Klein Tools.

          Make two equal opposing bends in the same plane
          to maintain parallel conduit runs.

          When bending toward an obstruction, account
          for shrink when positioning the bend marks.

          Actual results depend on bend radius,
          conduit size, springback and bending technique.

          Small offsets and steep angles may not provide
          sufficient clearance between bends.

          Verify the specific bender's instructions.

        </p>

      </form>

    </details>


    <details class="mttCalcDetails">

      <summary>Back-to-Back 90° Bends</summary>

      <form id="calcBackToBack" class="subpanel">

        <label>Outside-to-Outside Distance (in)

          <input name="distance"
                 type="number"
                 value="24"
                 min="0.01"
                 step="any"
                 required>

        </label>

        <button type="submit">
          SHOW BEND MARK
        </button>

        <output id="backToBackResult"
                aria-live="polite"></output>

        <p class="footNote">

          For a standard U-shaped back-to-back bend
          using a compatible hand bender with a star point.

          Distance is measured between the outside
          edges of the finished parallel conduit legs,
          not between their centerlines.

          Complete the first 90° before measuring.

          The standard star-point method does not require
          subtracting the first bend's take-up again.

          Verify bender clearance, conduit size,
          bend radius and tool orientation.

          Tight back-to-back bends may require a
          different manufacturer-approved bending method.

        </p>

      </form>

    </details>

  `);


  // ===========================================
  // NUMBER FORMATTING
  // ===========================================

  const fmt = n => Number(n).toLocaleString('en-US', {
    maximumFractionDigits: 3
  });


  // ===========================================
  // VERIFIED OFFSET FIELD CONSTANTS
  //
  // Multiplier = spacing per inch of offset.
  // Shrink = approximate inches per inch of offset.
  //
  // Source: Greenlee and Klein hand-bender guides.
  // ===========================================

  const chart = {

    '10': {
      multiplier: 6,
      shrink: 1 / 16
    },

    '22.5': {
      multiplier: 2.6,
      shrink: 3 / 16
    },

    '30': {
      multiplier: 2,
      shrink: 1 / 4
    },

    '45': {
      multiplier: 1.4,
      shrink: 3 / 8
    },

    '60': {
      multiplier: 1.2,
      shrink: 1 / 2
    }

  };


  // ===========================================
  // OFFSET BENDING
  // ===========================================

  const offsetForm =
    document.getElementById('calcBendOffset');

  const offsetResult =
    document.getElementById('bendOffsetResult');


  offsetForm.addEventListener('input', () => {

    offsetResult.textContent =
      'Press CALCULATE OFFSET to update results.';

  });


  offsetForm.addEventListener('submit', event => {

    event.preventDefault();

    if (!offsetForm.reportValidity()) return;

    const v = Object.fromEntries(
      new FormData(offsetForm)
    );

    const height = Number(v.height);

    const factors = chart[v.angle];

    if (!Number.isFinite(height) ||
      height <= 0 ||
      !factors) {

      offsetResult.textContent =
        'Enter a valid positive offset height.';

      return;

    }

    const spacing =
      height * factors.multiplier;

    const shrink =
      height * factors.shrink;

    if (!Number.isFinite(spacing) ||
      !Number.isFinite(shrink)) {

      offsetResult.textContent =
        'Result exceeds supported numerical range.';

      return;

    }

    offsetResult.textContent =

      `Estimated mark spacing: ${fmt(spacing)} in | ` +

      `Estimated shrink: ${fmt(shrink)} in | ` +

      `Multiplier: ${factors.multiplier} | ` +

      `Two opposing ${v.angle}° bends`;

  });


  // ===========================================
  // BACK-TO-BACK 90° BENDING
  // ===========================================

  const backForm =
    document.getElementById('calcBackToBack');

  const backResult =
    document.getElementById('backToBackResult');


  backForm.addEventListener('input', () => {

    backResult.textContent =
      'Press SHOW BEND MARK to update results.';

  });


  backForm.addEventListener('submit', event => {

    event.preventDefault();

    if (!backForm.reportValidity()) return;

    const distance = Number(
      backForm.elements.namedItem('distance').value
    );

    if (!Number.isFinite(distance) ||
      distance <= 0) {

      backResult.textContent =
        'Enter a valid positive distance.';

      return;

    }

    backResult.textContent =

      `Measure ${fmt(distance)} in from the outside ` +

      `back edge of the completed first 90° along ` +

      `the remaining straight conduit and make a mark. ` +

      `Position the bender hook toward the free end ` +

      `and align the STAR with the mark. ` +

      `Make the second 90° in the same plane, ` +

      `with both finished legs pointing in the ` +

      `same direction.`;

  });


  // ===========================================
  // INITIALIZE DEFAULT CALCULATIONS
  // ===========================================

  offsetForm.requestSubmit();

  backForm.requestSubmit();

}