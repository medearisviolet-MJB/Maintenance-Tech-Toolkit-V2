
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

  // =============================================
  // WIRE COLOR IDENTIFICATION REFERENCE
  // 2023 NEC: 200.6, 210.5(C), 215.12(C), 250.119
  // 2024 NFPA 79: Section 13.2
  // =============================================

  const colors = [
    {
      title: '120/208V Three-Phase — Common Practice',

      entries: [
        ['L1', 'Black', '#10131c'],
        ['L2', 'Red', '#d83131'],
        ['L3', 'Blue', '#277cdb'],
        ['Neutral', 'White', '#f8fafc'],
        ['Equipment ground', 'Green', '#14965a']
      ]
    },

    {
      title: '277/480V Three-Phase — Common Practice',

      entries: [
        ['L1', 'Brown', '#8b542e'],
        ['L2', 'Orange', '#ec881b'],
        ['L3', 'Yellow', '#f5d547'],
        ['Neutral', 'Gray', '#aeb8c3'],
        ['Equipment ground', 'Green', '#14965a']
      ]
    },

    {
      title: 'Industrial Machine Controls — 2024 NFPA 79',

      entries: [

        [
          'Ungrounded AC/DC power',
          'Black',
          '#10131c'
        ],

        [
          'Ungrounded AC control',
          'Red',
          '#d83131'
        ],

        [
          'Ungrounded DC control',
          'Blue',
          '#277cdb'
        ],

        [
          'Grounded AC conductor',
          'White or Gray',
          'linear-gradient(90deg, #f8fafc 50%, #aeb8c3 50%)'
        ],

        [
          'Grounded DC conductor',
          'White with Blue stripe',
          'linear-gradient(90deg, #f8fafc 35%, #277cdb 35%, #277cdb 65%, #f8fafc 65%)'
        ],

        [
          'Ungrounded AC — remains energized',
          'Orange',
          '#ec881b'
        ],

        [
          'Ungrounded DC — remains energized',
          'Orange with Blue stripe',
          'linear-gradient(90deg, #ec881b 35%, #277cdb 35%, #277cdb 65%, #ec881b 65%)'
        ],

        [
          'Grounded AC/DC — remains energized',
          'White with Orange stripe',
          'linear-gradient(90deg, #f8fafc 35%, #ec881b 35%, #ec881b 65%, #f8fafc 65%)'
        ],

        [
          'Insulated equipment ground',
          'Green',
          '#14965a'
        ],

        [
          'Insulated equipment ground',
          'Green with Yellow stripe',
          'linear-gradient(90deg, #14965a 35%, #f5d547 35%, #f5d547 65%, #14965a 65%)'
        ]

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
        Reference: 2023 NEC Table 310.16.
        Base ampacities for insulated conductors in
        raceway, cable, or directly buried in earth,
        with no more than three current-carrying
        conductors at an ambient temperature of
        30°C (86°F).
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
        breaker or fuse recommendations.

        Apply termination temperature limitations under
        NEC 110.14(C), ambient temperature corrections
        under 310.15(B), and conductor-count adjustments
        under 310.15(C)(1).

        General small-conductor overcurrent limits under
        NEC 240.4(D), unless specifically permitted otherwise:

        Copper: 14 AWG = 15 A, 12 AWG = 20 A,
        10 AWG = 30 A.

        Aluminum: 12 AWG = 15 A, 10 AWG = 25 A.

        Verify conductor insulation, equipment ratings,
        load requirements, applicable exceptions,
        and locally adopted electrical code.

        Motor circuits and other special applications
        may be subject to additional requirements.
      </p>

    </div>

</details>

<details id="wireColorReference" class="mttCalcDetails">

    <summary>Electrical Wire Color Codes</summary>

    <p class="footNote">
        Common US premises wiring identification practices
        and industrial machinery conductor identification.

        References: 2023 NEC and 2024 NFPA 79,
        Section 13.2.
    </p>

    ${colorGroups}

    <p class="footNote">
        Premises wiring phase-color combinations shown
        are common industry practices, not universally
        mandated NEC phase colors.

        See NEC 200.6 and 250.119 for grounded and
        equipment grounding conductor identification,
        and 210.5(C) and 215.12(C) for applicable
        voltage-system identification requirements.

        Industrial machinery identification is based
        on NFPA 79, Sections 13.2.2 through 13.2.4.
        Alternative identification methods and specific
        exceptions may apply.

        Grounded DC conductors are not necessarily
        equivalent to every DC common or negative conductor.

        Orange and striped excepted-circuit conductors
        may remain energized when the main supply
        disconnect is off.

        Verify all energy sources, follow approved
        lockout/tagout procedures, and verify absence
        of voltage before servicing equipment.

        Never rely on conductor color alone.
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
