
'use strict';

// MTT V2 — NEC Code Index
// Article navigation only, not full NEC code text.

const necReferenceEntries = [
  ['General', '110', '110',
    'General Requirements for Electrical Installations',
    'Equipment installation, working space, identification, and terminations.'],

  ['General', '220', '120',
    'Branch-Circuit, Feeder, and Service Load Calculations',
    'Find the load-calculation rules applicable to the installation.'],

  ['Circuits & Protection', '200', '200',
    'Use and Identification of Grounded Conductors',
    'Identification and treatment of grounded conductors.'],

  ['Circuits & Protection', '210', '210',
    'Branch Circuits',
    'Branch-circuit installation and circuit requirements.'],

  ['Circuits & Protection', '240', '240',
    'Overcurrent Protection',
    'Protection devices, application, and related requirements.'],

  ['Circuits & Protection', '250', '250',
    'Grounding and Bonding',
    'Grounding and bonding methods and equipment connections.'],

  ['Wiring Methods', '300', '300',
    'General Requirements for Wiring Methods and Materials',
    'General wiring-method installation conditions.'],

  ['Wiring Methods', '310', '310',
    'Conductors for General Wiring',
    'Conductor applications, insulation, and ampacity references.'],

  ['Wiring Methods', '314', '314',
    'Boxes, Conduit Bodies, and Fittings',
    'Box sizing, pull and junction boxes, conduit bodies, and fittings.'],

  ['Wiring Methods', '358', '358',
    'Electrical Metallic Tubing (EMT)',
    'EMT applications, securement, support, and installation.'],

  ['Wiring Methods', '392', '392',
    'Cable Trays',
    'Cable-tray systems and installation requirements.'],

  ['Equipment', '406', '406',
    'Wiring Devices',
    'Receptacles, cord connectors, and related wiring devices.'],

  ['Equipment', '408', '408',
    'Switchboards, Switchgear, and Panelboards',
    'Panelboard and switchgear installation requirements.'],

  ['Industrial', '409', '409',
    'Industrial Control Panels',
    'Industrial control-panel marking and installation subjects.'],

  ['Industrial', '430', '430',
    'Motors, Motor Circuits, and Controllers',
    'Motor conductors, protection, controllers, and disconnecting means.'],

  ['Equipment', '450', '450',
    'Transformers and Transformer Vaults',
    'Transformer installation, location, and protection topics.'],

  ['Industrial', '500', '500',
    'Hazardous (Classified) Locations',
    'Hazardous-area classification and equipment selection framework.'],

  ['Industrial', '670', '670',
    'Industrial Machinery',
    'Electrical equipment of industrial machinery.'],

  ['Circuits & Protection', '725', '725',
    'Class 2 and Class 3 Power-Limited Circuits',
    'Low-energy power-limited circuit topics. The 2026 edition reorganized Class 1 material.']
];

function necCodeIndexHTML() {
  return `
    <section id="necCodeIndex" class="subpanel">
      <style>
        #necCodeIndex .necControls {
          display: grid;
          grid-template-columns:
            repeat(auto-fit, minmax(min(100%, 170px), 1fr));
          gap: 12px;
          margin: 14px 0;
        }

        #necCodeIndex label {
          display: grid;
          gap: 6px;
          color: #c5d7e5;
          font-size: 13px;
        }

        #necCodeIndex input,
        #necCodeIndex select {
          width: 100%;
          min-width: 0;
          padding: 11px;
          background: #17384d;
          color: white;
          border: 1px solid #7497b0;
          border-radius: 7px;
        }

        #necCodeIndex .necResult {
          margin: 10px 0;
          padding: 4px 13px 12px;
          border: 1px solid #486c84;
          border-radius: 9px;
          background: #112b3e;
        }

        #necCodeIndex summary {
          cursor: pointer;
          padding: 12px 0;
          color: #9bd3ff;
          font-weight: 700;
          line-height: 1.5;
        }

        #necCodeIndex .necCategory {
          color: #b3c8d8;
          font-size: 12px;
        }

        #necCodeIndex .necAlert {
          padding: 12px;
          border-left: 4px solid #efbf67;
          border-radius: 5px;
          background: #293c49;
          line-height: 1.55;
          margin: 12px 0;
        }

        #necCodeIndex a {
          color: #9bd3ff;
        }
      </style>

      <h3>NEC Code Index</h3>

      <p class="footNote">
        Find relevant NEC articles by topic, equipment,
        or article number. Select an edition to see
        its article numbering.
      </p>

      <div class="necControls">

        <label>NEC Edition
          <select id="necEdition">
            <option value="2023">2023 NEC</option>
            <option value="2026">2026 NEC</option>
          </select>
        </label>

        <label>Category
          <select id="necCategory">
            <option value="all">All categories</option>
            <option>General</option>
            <option>Circuits &amp; Protection</option>
            <option>Wiring Methods</option>
            <option>Equipment</option>
            <option>Industrial</option>
          </select>
        </label>

        <label>Search Article or Topic
          <input id="necSearch"
                 type="search"
                 autocomplete="off"
                 placeholder="430, EMT, grounding, motor...">
        </label>

      </div>

      <p id="necCount"
         class="footNote"
         aria-live="polite"></p>

      <div id="necResults"></div>

      <p class="necAlert">
        Article-finder only, not complete NEC text
        or approval of an installation.

        Requirements, exceptions, local amendments
        and adopted editions vary. Verify the
        applicable edition with the authority
        having jurisdiction (AHJ) and consult
        the official code.
      </p>

      <p class="footNote">
        <a
          href="https://www.nfpa.org/product/nfpa-70-standard/p0070code"
          target="_blank"
          rel="noopener noreferrer">
          Official NFPA 70 / NEC
        </a>

        |

        <a
          href="https://www.nfpa.org/education-and-research/electrical/nec-enforcement-maps"
          target="_blank"
          rel="noopener noreferrer">
          NEC Adoption Maps
        </a>
      </p>
    </section>
  `;
}

function necCodeIndexInit() {
  const root = document.getElementById('necCodeIndex');

  if (!root || root.dataset.ready === '1') return;

  root.dataset.ready = '1';

  const el = id => root.querySelector('#' + id);

  const edition = el('necEdition');
  const category = el('necCategory');
  const search = el('necSearch');
  const results = el('necResults');

  function render() {
    const year = edition.value;
    const query = search.value.trim().toLowerCase();

    const matching = necReferenceEntries.filter(item => {
      const [
        group,
        article23,
        article26,
        title,
        focus
      ] = item;

      const number =
        year === '2026' ? article26 : article23;

      const searchText = [
        group,
        article23,
        article26,
        number,
        title,
        focus
      ].join(' ').toLowerCase();

      return (
        (category.value === 'all' ||
          category.value === group) &&
        searchText.includes(query)
      );
    });

    matching.sort((a, b) =>
      Number(year === '2026' ? a[2] : a[1]) -
      Number(year === '2026' ? b[2] : b[1])
    );

    results.replaceChildren();

    el('necCount').textContent =
      `${matching.length} of ` +
      `${necReferenceEntries.length} topics shown` +
      ` — ${year} edition`;

    if (!matching.length) {
      const p = document.createElement('p');

      p.textContent =
        'No matching article in this starter index. ' +
        'Check the full NEC.';

      results.appendChild(p);
      return;
    }

    matching.forEach(([
      group,
      article23,
      article26,
      title,
      focus
    ]) => {
      const article =
        year === '2026' ? article26 : article23;

      const displayTitle =
        year === '2023' && article === '725'
          ? 'Class 1, Class 2, and Class 3 Remote-Control, Signaling, and Power-Limited Circuits'
          : year === '2023' && article === '406'
            ? 'Receptacles, Cord Connectors, and Attachment Plugs (Caps)'
            : title;

      const otherYear =
        year === '2026' ? '2023' : '2026';

      const otherArticle =
        year === '2026' ? article23 : article26;

      const card = document.createElement('details');
      card.className = 'necResult';

      const summary = document.createElement('summary');

      summary.textContent =
        `Article ${article} — ${displayTitle}`;

      const groupLabel = document.createElement('p');

      groupLabel.className = 'necCategory';
      groupLabel.textContent = group;

      const focusText = document.createElement('p');

      focusText.textContent =
        `Use this article to research: ${focus}`;

      card.append(
        summary,
        groupLabel,
        focusText
      );

      // Show edition cross-reference when numbering changes.
      if (article !== otherArticle) {
        const crosswalk = document.createElement('p');

        crosswalk.textContent =
          `Edition cross-reference: ${otherYear} ` +
          `NEC Article ${otherArticle}.`;

        card.appendChild(crosswalk);
      }

      if (article === '725') {
        const note = document.createElement('p');

        note.textContent = year === '2026'
          ? 'The 2026 NEC separates Class 1 power-limited circuits into Article 724.'
          : '2023 Article 725 covers Class 1, Class 2 and Class 3 circuits; review the 2026 reorganization.';

        card.appendChild(note);
      }

      results.appendChild(card);
    });
  }

  edition.addEventListener('change', render);
  category.addEventListener('change', render);
  search.addEventListener('input', render);

  render();
}
