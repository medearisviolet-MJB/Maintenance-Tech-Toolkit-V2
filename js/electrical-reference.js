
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
    <div class="wireColorGroup">
      <h4>${group.title}</h4>
      ${group.entries.map(([label, color, hex]) => `
        <div class="wireColorRow">
          <span>${label}</span>
          <span class="wireColorName">
            <span class="wireSwatch"
                  style="background:${hex}"></span>
            ${color}
          </span>
        </div>
      `).join('')}
    </div>
  `).join('');

  grid.insertAdjacentHTML('beforeend', `
    <style>
    
#wireSizingReference,
#wireColorReference {
    grid-column: 1 / -1;
    background: var(--ui-panel);
    border: 1px solid var(--ui-border);
    border-radius: var(--ui-panel-radius);
    min-width: 0;
}


/* Wire ampacity reference table */

#wireSizingReference .wireTableWrap {
    overflow-x: auto;
    background: var(--ui-inset);
    border: 1px solid var(--ui-border);
    border-radius: var(--ui-radius);
}

#wireSizingReference table {
    width: 100%;
    min-width: 400px;
    border-collapse: collapse;
    font-size: 13px;
    font-variant-numeric: tabular-nums;
}

#wireSizingReference th,
#wireSizingReference td {
    padding: 11px;
    text-align: center;
    border-bottom: 1px solid var(--ui-border);
}

#wireSizingReference th {
    color: var(--ui-text);
    background: var(--ui-control);
    font-weight: 600;
}

#wireSizingReference td {
    color: var(--ui-text);
    font-family: var(--ui-mono);
}

#wireSizingReference td:first-child {
    text-align: left;
}

#wireSizingReference tbody tr:hover {
    background: var(--ui-selection);
}

#wireSizingReference tbody tr:last-child td {
    border-bottom: none;
}


/* Wire color reference panels */

#wireColorReference .wireColorGroup {
    background: var(--ui-inset);
    border: 1px solid var(--ui-border);
    border-radius: var(--ui-panel-radius);
    margin-top: 12px;
    padding: 14px;
}

#wireColorReference h4 {
    margin: 0 0 12px;
    color: var(--ui-text);
    font-size: 14px;
    font-weight: 600;
}

#wireColorReference .wireColorRow {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    padding: 10px 0;
    border-bottom: 1px solid var(--ui-border);
    color: var(--ui-text);
    font-size: 13px;
}

#wireColorReference .wireColorRow:last-child {
    border-bottom: 0;
}

#wireColorReference .wireColorName {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 8px;
    text-align: right;
}

#wireColorReference .wireSwatch {
    width: 18px;
    height: 18px;
    flex-shrink: 0;
    border-radius: var(--ui-radius);
    border: 1px solid #a0b4c5;
}


/* Technical reference notes */

#wireSizingReference .footNote,
#wireColorReference .footNote {
    color: var(--ui-muted);
    font-size: 12px;
    line-height: 1.6;
}


/* Mobile responsiveness */

@media (max-width: 600px) {

    #wireColorReference .wireColorGroup {
        padding: 10px;
    }

    #wireColorReference .wireColorRow {
        font-size: 12px;
        gap: 8px;
    }

    #wireSizingReference th,
    #wireSizingReference td {
        padding: 9px;
    }

}

    </style>

    <section id="wireSizingReference" class="subpanel">
      <h3>Wire Sizing / Ampacity Reference</h3>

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
    </section>

    <section id="wireColorReference" class="subpanel">
      <h3>Electrical Wire Color Codes</h3>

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
    </section>
  `);
}


function conduitWireHTML() {
  return `
    <div id="electricalCalculators">
      <style>
        
/* Conduit and wire sizing workspace */

#electricalCalculators .calcGrid {
    display: grid;
    grid-template-columns:
        repeat(auto-fit, minmax(min(100%, 290px), 1fr));
    gap: 12px;
    min-width: 0;
}


/* Calculator forms */

#electricalCalculators form {
    display: grid;
    gap: 12px;
    min-width: 0;
}


/* Input labels */

#electricalCalculators label {
    display: grid;
    gap: 6px;
    color: var(--ui-text);
    font-size: 13px;
}


/* Input fields */

#electricalCalculators input,
#electricalCalculators select {
    box-sizing: border-box;
    width: 100%;
    min-width: 0;
    padding: 11px;
    background: var(--ui-background);
    color: var(--ui-text);
    border: 1px solid var(--ui-input-border);
    border-radius: var(--ui-radius);
}

#electricalCalculators input:focus,
#electricalCalculators select:focus {
    outline: 1px solid var(--ui-accent);
}


/* Calculator buttons */

#electricalCalculators button {
    padding: 11px;
    min-height: 44px;
    background: var(--ui-primary);
    color: var(--ui-text);
    border: 1px solid var(--ui-primary-border);
    border-radius: var(--ui-radius);
    font-weight: 600;
    cursor: pointer;
}

#electricalCalculators button:hover:not(:disabled) {
    background: var(--ui-primary-hover);
}


/* Calculation results */

#electricalCalculators output {
    display: block;
    padding: 14px;
    background: var(--ui-inset);
    border: 1px solid var(--ui-border);
    border-left: 3px solid var(--ui-accent);
    color: var(--ui-reading);
    border-radius: var(--ui-radius);
    font-family: var(--ui-mono);
    font-size: 16px;
    font-weight: 600;
    line-height: 1.6;
    overflow-wrap: anywhere;
}


/* Mobile layout */

@media (max-width: 600px) {

    #electricalCalculators .calcGrid {
        grid-template-columns: 1fr;
    }

    #electricalCalculators output {
        font-size: 14px;
    }

}

      </style>

      <section class="subpanel">
        <h3>Conduit & Wire Sizing</h3>
        <p class="footNote">
          Conduit bending calculators, conductor
          ampacity tables, and wiring references.
        </p>
      </section>

      <div class="calcGrid"></div>
    </div>
  `;
}
