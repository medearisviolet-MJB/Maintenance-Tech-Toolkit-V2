
'use strict';

// V2 Electrical — Wire Ampacity and Color Code References

function electricalReferenceInit() {
  const grid = document.querySelector(
    '#electricalCalculators .calcGrid'
  );

  if (!grid || document.getElementById('wireSizingReference')) {
    return;
  }

  // NEC 310.16 reference values, amperes.
  // 30°C ambient, no more than 3 current-carrying conductors.
  // Columns: AWG, Cu 60°C, Cu 75°C, Al 60°C, Al 75°C.
  const wireData = [
    ['14', 15, 20, null, null],
    ['12', 20, 25, 15, 20],
    ['10', 30, 35, 25, 30],
    ['8', 40, 50, 35, 40],
    ['6', 55, 65, 40, 50],
    ['4', 70, 85, 55, 65],
    ['3', 85, 100, 65, 75],
    ['2', 95, 115, 75, 90],
    ['1', 110, 130, 85, 100],
    ['1/0', 125, 150, 100, 120],
    ['2/0', 145, 175, 115, 135],
    ['3/0', 165, 200, 130, 155],
    ['4/0', 195, 230, 150, 180],
    ['250 kcmil', 215, 255, 170, 205],
    ['300 kcmil', 240, 285, 195, 230],
    ['350 kcmil', 260, 310, 210, 250]
  ];

  const wireRows = wireData.map(row => `
    <tr>
      <td><strong>${row[0]}</strong></td>
      <td>${row[1] ?? '—'}</td>
      <td>${row[2] ?? '—'}</td>
      <td>${row[3] ?? '—'}</td>
      <td>${row[4] ?? '—'}</td>
    </tr>
  `).join('');

  const colors = [
    {
      title: '120/208V Three-Phase — Common Practice',
      entries: [
        ['L1', 'Black', '#10131c'],
        ['L2', 'Red', '#d83131'],
        ['L3', 'Blue', '#277cdb'],
        ['Neutral', 'White', '#f8fafc'],
        ['Ground', 'Green', '#14965a']
      ]
    },
    {
      title: '277/480V Three-Phase — Common Practice',
      entries: [
        ['L1', 'Brown', '#8b542e'],
        ['L2', 'Orange', '#ec881b'],
        ['L3', 'Yellow', '#f5d547'],
        ['Neutral', 'Gray', '#aeb8c3'],
        ['Ground', 'Green', '#14965a']
      ]
    },
    {
      title: 'Industrial Machine Controls — NFPA 79',
      entries: [
        ['Ungrounded power', 'Black', '#10131c'],
        ['Ungrounded AC control', 'Red', '#d83131'],
        ['Ungrounded DC control', 'Blue', '#277cdb'],
        ['Grounded AC conductor', 'White/Gray', '#e5e7eb'],
        ['Grounded DC conductor', 'White/Blue stripe', '#e5e7eb'],
        ['Energized with main disconnect off', 'Orange', '#ec881b'],
        ['Equipment ground', 'Green', '#14965a']
      ]
    }
  ];

    const colorGroups = colors.map(group => `
          <details class="wireColorGroup mttCalcDetails">

          <summary>${group.title}</summary>

          <div class="wireColorBody">

            ${group.entries.map(([label, color, hex]) => `
                <div class="wireColorRow">
                    <span>${label}</span>

                    <span class="wireColorName">
                        <span class="wireSwatch"
                              style="background:${hex}">
                        </span>
                        ${color}
                    </span>
                </div>
            `).join('')}

          </div>

          </details>
           `).join('');

  grid.insertAdjacentHTML('beforeend', `


    <details id="wireSizingReference" class="mttCalcDetails">

    <summary>Wire Sizing / Ampacity Reference</summary>

    <div class="wireReferenceBody">

      <p class="footNote">
        Copper and aluminum conductor ampacity at 60°C and 75°C.
        NEC Table 310.16 reference conditions.
      </p>

      <div class="wireTableWrap">
        <table>
          <thead>
            <tr>
              <th rowspan="2">Size</th>
              <th colspan="2">Copper (A)</th>
              <th colspan="2">Aluminum (A)</th>
            </tr>
            <tr>
              <th>60°C</th>
              <th>75°C</th>
              <th>60°C</th>
              <th>75°C</th>
            </tr>
          </thead>
          <tbody>${wireRows}</tbody>
        </table>
      </div>

      <p class="footNote">
        Important: These are base ampacities, not automatic
        breaker recommendations. Apply applicable termination
        temperature limits, conductor-count and ambient-temperature
        corrections, and NEC requirements. Small-conductor
        overcurrent limits generally include 14 AWG Cu: 15 A,
        12 AWG Cu: 20 A, and 10 AWG Cu: 30 A.
        Motor and special circuits may have additional rules.
      </p>
      
    </div>
    </details>

    <details id="wireColorReference" class="mttCalcDetails">
      <summary>Electrical Wire Color Codes</summary>

      <p class="footNote">
        Common US identification practices and industrial
        machinery conventions.
      </p>

      ${colorGroups}

      <p class="footNote">
        Phase-color combinations are common practices, not
        universally mandated NEC phase colors. Machinery,
        existing installations, and customer standards may differ.
        Verify circuits using schematics, identification,
        and approved electrical testing procedures.
        Never assume a wire is safe based on color.
      </p>
    </details>
  `);
}


function conduitWireHTML() {
  return `
    <div id="electricalCalculators">


      <section class="subpanel">
        <h3>Conduit & Wire Sizing</h3>
        <p class="footNote">
          Conduit bending calculators, conductor
          ampacity tables, and wiring references.
        </p>
      </section>

      <div class="calcGrid mttCalcAccordion"></div>
    </div>
  `;
}
