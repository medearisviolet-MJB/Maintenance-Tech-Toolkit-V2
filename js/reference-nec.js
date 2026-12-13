'use strict';

/* ==========================================
   MTT V2 — NEC CODE INDEX
   Independent electrical field reference
   ========================================== */

const necReferenceEntries = [

  /* ARTICLE 110 */

  {
    group: 'General',
    a23: '110',
    a26: '110',
    title: 'General Requirements for Electrical Installations',

    focus: 'Equipment installation, identification, electrical connections, working space and equipment ratings.',

    sections: [
      ['110.3', 'Equipment suitability and installation instructions'],
      ['110.9', 'Interrupting ratings'],
      ['110.14', 'Electrical connections and termination temperatures'],
      ['110.16', 'Arc-flash warning markings'],
      ['110.22', 'Disconnect identification'],
      ['110.26', 'Working space around electrical equipment']
    ],

    field: 'Before installing a disconnect or control panel, review equipment ratings, terminal temperature limitations, tightening torque and required working clearances.'
  },

  /* ARTICLE 220 / 120 */

  {
    group: 'General',
    a23: '220',
    a26: '120',
    title: 'Branch-Circuit, Feeder, and Service Load Calculations',

    focus: 'Calculation of electrical loads for branch circuits, feeders and services.',

    sections: [
      ['220.14', 'Branch-circuit load calculations'],
      ['220.41', 'Dwelling unit loads'],
      ['220.42', 'Non-dwelling lighting loads'],
      ['220.45', 'Lighting demand factors'],
      ['220.50', 'Motor and air-conditioning loads']
    ],

    field: 'When adding machinery to an existing distribution panel, evaluate the additional calculated load and available system capacity.',

    note: 'Load calculations moved from Article 220 in the 2023 NEC to Article 120 in the 2026 NEC. Verify subsection numbering separately.'
  },

  /* ARTICLE 200 */

  {
    group: 'Circuits & Protection',
    a23: '200',
    a26: '200',
    title: 'Use and Identification of Grounded Conductors',

    focus: 'Identification and correct application of grounded circuit conductors.',

    sections: [
      ['200.6', 'Identification of grounded conductors'],
      ['200.7', 'Use of white or gray insulation'],
      ['200.11', 'Polarity of connections']
    ],

    field: 'When wiring a 120 VAC control circuit, distinguish the grounded conductor from the equipment grounding conductor. They serve different functions.'
  },

  /* ARTICLE 210 */

  {
    group: 'Circuits & Protection',
    a23: '210',
    a26: '210',
    title: 'Branch Circuits',

    focus: 'Branch-circuit ratings, conductor sizing, protection and receptacle requirements.',

    sections: [
      ['210.8', 'Ground-fault circuit-interrupter protection'],
      ['210.19', 'Branch-circuit conductor sizing'],
      ['210.20', 'Overcurrent protection'],
      ['210.21', 'Outlet device ratings'],
      ['210.23', 'Permissible loads']
    ],

    field: 'When adding a maintenance receptacle or branch circuit, evaluate its load, conductor ampacity, protective device and applicable GFCI requirements.'
  },

  /* ARTICLE 240 */

  {
    group: 'Circuits & Protection',
    a23: '240',
    a26: '240',
    title: 'Overcurrent Protection',

    focus: 'Selection and application of fuses, circuit breakers and conductor protection.',

    sections: [
      ['240.4', 'Conductor protection'],
      ['240.6', 'Standard protective-device ratings'],
      ['240.21', 'Location of overcurrent protection'],
      ['240.24', 'Location and accessibility of devices']
    ],

    field: 'Before replacing a fuse or breaker, verify the required current rating, voltage rating, interrupting capacity and equipment-specific protection requirements.',

    note: 'Motor and transformer circuits can have specialized protection rules under Articles 430 and 450.'
  },

  /* ARTICLE 250 */

  {
    group: 'Circuits & Protection',
    a23: '250',
    a26: '250',
    title: 'Grounding and Bonding',

    focus: 'System grounding, equipment bonding and effective ground-fault current paths.',

    sections: [
      ['250.4', 'Grounding and bonding principles'],
      ['250.30', 'Separately derived systems'],
      ['250.96', 'Equipment bonding'],
      ['250.118', 'Permitted equipment grounding conductors'],
      ['250.122', 'Equipment grounding conductor sizing'],
      ['250.148', 'Grounding connections within boxes']
    ],

    field: 'When installing a metal pull box, verify that the raceway, fittings and enclosure provide a compliant and continuous equipment bonding path.',

    note: 'Earth alone is not an effective substitute for the required ground-fault current path.'
  },

  /* ARTICLE 300 */

  {
    group: 'Wiring Methods',
    a23: '300',
    a26: '300',
    title: 'General Requirements for Wiring Methods and Materials',

    focus: 'General installation practices for conductors, raceways, cables and associated equipment.',

    sections: [
      ['300.3', 'Conductors and circuit grouping'],
      ['300.4', 'Protection against physical damage'],
      ['300.5', 'Underground installations'],
      ['300.11', 'Securing and supporting'],
      ['300.14', 'Conductor length at connections'],
      ['300.17', 'Conductors and cables in raceways']
    ],

    field: 'When routing power and control conductors, evaluate insulation ratings, circuit classification, separation requirements, raceway fill and physical protection.'
  },

  /* ARTICLE 310 */

  {
    group: 'Wiring Methods',
    a23: '310',
    a26: '310',
    title: 'Conductors for General Wiring',

    focus: 'Conductor insulation, application, ampacity and correction factors.',

    sections: [
      ['310.10', 'Permitted conductor applications'],
      ['310.15', 'Ampacity and adjustment requirements'],
      ['Table 310.16', 'Base conductor ampacities']
    ],

    field: 'When selecting THHN or THWN-2 conductors, consider ambient temperature, conductor count, insulation rating, terminal ratings and load requirements.',

    note: 'Base table ampacity alone does not determine the permitted circuit breaker size.'
  },

  /* ARTICLE 314 */

  {
    group: 'Wiring Methods',
    a23: '314',
    a26: '314',
    title: 'Boxes, Conduit Bodies, and Fittings',

    focus: 'Outlet boxes, junction boxes, pull boxes, conduit bodies and associated installation requirements.',

    sections: [
      ['314.16', 'Box-fill calculations'],
      ['314.17', 'Conductors entering boxes'],
      ['314.23', 'Box support'],
      ['314.28', 'Pull and junction box sizing'],
      ['314.29', 'Accessibility']
    ],

    field: 'When installing a pull box for large conductors, evaluate straight pulls, angle pulls, raceway entry locations and conductor bending space.'
  },

  /* ARTICLE 358 */

  {
    group: 'Wiring Methods',
    a23: '358',
    a26: '358',
    title: 'Electrical Metallic Tubing (EMT)',

    focus: 'Permitted applications, fittings, bends, support and installation of EMT raceways.',

    sections: [
      ['358.10', 'Permitted applications'],
      ['358.12', 'Prohibited applications'],
      ['358.22', 'Conductor fill'],
      ['358.24', 'Bend requirements'],
      ['358.26', 'Total bends between pull points'],
      ['358.30', 'Securing and supporting'],
      ['358.42', 'Couplings and connectors'],
      ['358.60', 'Grounding']
    ],

    field: 'When running EMT to a machine disconnect, plan supports, offsets, pull points, conductor fill and bonding continuity before installation.',

    note: 'Typical EMT support limits are 10 feet between supports and securement within 3 feet of terminations. Total bends between pull points are generally limited to 360 degrees. Review applicable exceptions.'
  },

  /* ARTICLE 392 */

  {
    group: 'Wiring Methods',
    a23: '392',
    a26: '392',
    title: 'Cable Trays',

    focus: 'Cable-tray installation, permitted cable types, fill, support and bonding.',

    sections: [
      ['392.10', 'Permitted applications'],
      ['392.12', 'Prohibited applications'],
      ['392.18', 'Installation requirements'],
      ['392.22', 'Cable-tray fill'],
      ['392.30', 'Securing and supporting'],
      ['392.60', 'Grounding and bonding']
    ],

    field: 'When adding VFD or motor cables to an existing tray, verify permitted cable construction, available tray capacity, support and ampacity requirements.'
  },

  /* ARTICLE 406 */

  {
    group: 'Equipment',
    a23: '406',
    a26: '406',

    title: 'Wiring Devices',

    title23: 'Receptacles, Cord Connectors, and Attachment Plugs (Caps)',

    focus: 'Wiring-device ratings, installation, grounding and replacement requirements.',

    sections: [
      ['406.3', 'Receptacle ratings and identification'],
      ['406.4', 'General installation requirements'],
      ['406.5', 'Receptacle mounting'],
      ['406.9', 'Damp and wet location requirements']
    ],

    field: 'When installing an industrial receptacle, verify voltage, amperage, configuration, environmental rating and equipment grounding.',

    note: 'The 2026 edition expands Article 406 to include additional wiring-device material.'
  },

  /* ARTICLE 408 */

  {
    group: 'Equipment',
    a23: '408',
    a26: '408',
    title: 'Switchboards, Switchgear, and Panelboards',

    focus: 'Distribution equipment installation, circuit identification and protection.',

    sections: [
      ['408.4', 'Circuit identification'],
      ['408.36', 'Panelboard overcurrent protection'],
      ['408.40', 'Grounding of panelboards']
    ],

    field: 'When adding a circuit to a distribution panel, verify panel ratings, available capacity, breaker compatibility, circuit identification and grounding.'
  },

  /* ARTICLE 409 */

  {
    group: 'Industrial',
    a23: '409',
    a26: '409',
    title: 'Industrial Control Panels',

    focus: 'Electrical installation, conductor protection, equipment ratings and industrial control-panel markings.',

    sections: [
      ['409.20', 'Supply conductor sizing'],
      ['409.21', 'Overcurrent protection'],
      ['409.22', 'Short-circuit current rating'],
      ['409.110', 'Control-panel markings']
    ],

    field: 'Before connecting a machine control panel, compare its marked SCCR with the available fault current at the installation point.',

    note: 'SCCR is not the same as the interrupting rating of an individual circuit breaker. Also consult applicable UL 508A and NFPA 79 requirements.'
  },

  /* ARTICLE 430 */

  {
    group: 'Industrial',
    a23: '430',
    a26: '430',
    title: 'Motors, Motor Circuits, and Controllers',

    focus: 'Motor conductors, overload protection, short-circuit protection, controllers, drives and disconnects.',

    sections: [
      ['430.6', 'Motor current values'],
      ['430.22', 'Single-motor conductor sizing'],
      ['430.24', 'Multiple-motor conductor sizing'],
      ['430.32', 'Motor overload protection'],
      ['430.52', 'Motor branch-circuit protection'],
      ['430.102', 'Disconnect location'],
      ['430.122', 'Adjustable-speed drive conductors'],
      ['Table 430.250', 'Three-phase motor full-load current']
    ],

    field: 'When installing a three-phase motor, independently evaluate supply conductors, branch-circuit protection, overload settings, controller ratings and disconnect requirements.',

    note: 'Motor overload protection and branch-circuit short-circuit protection perform different functions. Table full-load current and motor nameplate current are not interchangeable in every calculation.'
  },

  /* ARTICLE 450 */

  {
    group: 'Equipment',
    a23: '450',
    a26: '450',
    title: 'Transformers and Transformer Vaults',

    focus: 'Transformer protection, installation, ventilation, location and associated safety requirements.',

    sections: [
      ['450.3', 'Transformer overcurrent protection'],
      ['450.9', 'Ventilation'],
      ['450.10', 'Grounding'],
      ['450.13', 'Accessibility'],
      ['450.14', 'Disconnecting means']
    ],

    field: 'When installing a 480-to-120 VAC control transformer, verify primary and secondary protection, transformer VA rating, ventilation and applicable secondary grounding requirements.'
  },

  /* ARTICLE 500 */

  {
    group: 'Industrial',
    a23: '500',
    a26: '500',
    title: 'Hazardous (Classified) Locations',

    focus: 'Classification of locations involving flammable gases, vapors, combustible dusts or ignitible fibers.',

    sections: [
      ['500.5', 'Location classifications'],
      ['500.6', 'Material groups'],
      ['500.7', 'Protection techniques'],
      ['500.8', 'Equipment suitability']
    ],

    field: 'Before replacing a motor, sensor or enclosure in a classified location, verify the documented area classification, material group, temperature rating and equipment approval.',

    note: 'Additional installation requirements may apply under Articles 501, 502, 503, 505 or 506.'
  },

  /* ARTICLE 670 */

  {
    group: 'Industrial',
    a23: '670',
    a26: '670',
    title: 'Industrial Machinery',

    focus: 'Electrical supply, machinery nameplates, protection and industrial machine installation.',

    sections: [
      ['670.3', 'Machine nameplate information'],
      ['670.4', 'Supply conductors and overcurrent protection'],
      ['670.5', 'Short-circuit current rating']
    ],

    field: 'When connecting a packaging machine, conveyor system or injection molding machine, review the nameplate supply voltage, current requirements, protective device and SCCR.',

    note: 'NFPA 79 is an important companion standard for industrial machinery electrical systems.'
  },

  /* ARTICLE 725 */

  {
    group: 'Circuits & Protection',
    a23: '725',
    a26: '725',
    title: 'Class 2 and Class 3 Power-Limited Circuits',

    focus: 'Power-limited control circuits, signaling circuits, wiring methods and separation from other circuits.',

    sections: [
      ['725.1', 'Article scope'],
      ['725.121', 'Class 2 and Class 3 power sources'],
      ['725.130', 'Wiring methods'],
      ['725.136', 'Separation from other circuits']
    ],

    field: 'When installing PLC sensors and low-voltage controls, verify the power-source classification before selecting cable or sharing raceways with power conductors.',

    note: 'Class 1 power-limited circuits moved to Article 724 in the 2023 edition. A 24 VDC circuit is not automatically a Class 2 circuit. The 2026 edition further reorganizes limited-energy requirements, including Articles 720 through 723.'
  }

];

/* ==========================================
   OFFICIAL CODE ACCESS
   ========================================== */

const necOfficialURL =
  'https://www.nfpa.org/codes-and-standards/nfpa-70-standard-for-electrical-wiring/70';

/* ==========================================
   MAIN PAGE
   ========================================== */

function necCodeIndexHTML() {

  return `

    <section id="necCodeIndex" class="subpanel">

      <h3>NEC Code Index</h3>

      <p class="footNote">
        Search NEC articles, section references,
        equipment and industrial applications.
        Select the applicable code edition.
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
  Independent educational reference.
  Maintenance Tech Toolkit is not affiliated
  with or endorsed by NFPA.

  These summaries are not official NEC text
  or approval of an installation.

  Section references are based on the 2023
  edition unless otherwise identified.
  The 2026 selection provides article-level
  navigation and general topic guidance.

  Verify the adopted edition, applicable
  exceptions, amendments and requirements
  with the authority having jurisdiction (AHJ).

  Consult the official NFPA 70 for complete
  electrical installation requirements.
</p>

      <p class="footNote">

        <a href="${necOfficialURL}"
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

/* ==========================================
   INITIALIZATION
   ========================================== */

function necCodeIndexInit() {
  const root =
    document.getElementById('necCodeIndex');
  if (!root || root.dataset.ready === '1') return;
  root.dataset.ready = '1';
  const el = id =>
    root.querySelector('#' + id);
  const edition = el('necEdition');
  const category = el('necCategory');
  const search = el('necSearch');
  const results = el('necResults');

  /* CREATE TEXT ELEMENT */

  function makeText(tag, text, className = '') {
    const element =
      document.createElement(tag);
    element.textContent = text;
    if (className) {
      element.className = className;
    }
    return element;
  }

  /* CREATE SECTION REFERENCE LIST */

  function makeSectionList(entry, year) {
    const list =
      document.createElement('ul');
    entry.sections.forEach(([number, text]) => {
      const item =
        document.createElement('li');
      if (year === '2023') {
        const strong =
          document.createElement('strong');
        strong.textContent = number + ' — ';
        item.append(
          strong,
          document.createTextNode(text)
        );
      } else {

        // Do not assume subsection numbering
        // is unchanged in the 2026 edition.

        item.textContent = text;
      }
      list.appendChild(item);
    });
    return list;
  }


  /* CREATE OFFICIAL CODE LINK */

  function makeOfficialLink(article, year) {
    const wrapper =
      document.createElement('p');
    const link =
      document.createElement('a');
    link.href = necOfficialURL;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent =
      `Open official NEC — Article ${article}`;
    wrapper.appendChild(link);
    wrapper.appendChild(
      makeText(
        'small',
        ` — Select the ${year} edition and locate Article ${article}. Internet access required.`
      )
    );
    return wrapper;
  }


  /* RENDER NEC CARDS */

  function render() {
    const year = edition.value;
    const query =
      search.value.trim().toLowerCase();

    /* SEARCH AND CATEGORY FILTER */

    const matching = necReferenceEntries.filter(
      entry => {
        const searchText = [
          entry.group,
          entry.a23,
          entry.a26,
          entry.title,
          entry.title23 || '',
          entry.focus,
          entry.field,
          entry.note || '',
          ...entry.sections.flat()
        ].join(' ').toLowerCase();
        return (
          (
            category.value === 'all' ||
            category.value === entry.group
          )
          &&
          searchText.includes(query)
        );
      }
    );


    /* SORT BY SELECTED EDITION */

    matching.sort((a, b) =>
      Number(
        year === '2026' ? a.a26 : a.a23
      )
      -
      Number(
        year === '2026' ? b.a26 : b.a23
      )
    );


    /* CLEAR PREVIOUS RESULTS */

    results.replaceChildren();
    el('necCount').textContent =
      `${matching.length} of ` +
      `${necReferenceEntries.length} topics shown` +
      ` — ${year} edition`;

    /* NO MATCHING ARTICLES */

    if (!matching.length) {
      results.appendChild(
        makeText(
          'p',
          'No matching article in this reference. Check the full NEC.'
        )
      );
      return;
    }

    /* BUILD EACH ARTICLE CARD */

    matching.forEach(entry => {
      const article =
        year === '2026'
          ? entry.a26
          : entry.a23;
      const displayTitle =
        year === '2023' && entry.title23
          ? entry.title23
          : entry.title;
      const otherYear =
        year === '2026'
          ? '2023'
          : '2026';
      const otherArticle =
        year === '2026'
          ? entry.a23
          : entry.a26;

      /* ACCORDION CARD */

      const card =
        document.createElement('details');
      card.className = 'necResult';

      /* ARTICLE TITLE */

      const summary = makeText(
        'summary',
        `Article ${article} — ${displayTitle}`
      );

      /* CATEGORY AND EDITION */

      const groupLabel = makeText(
        'p',
        `${year} NEC · ${entry.group}`,
        'necCategory'
      );

      /* ARTICLE OVERVIEW */

      card.append(
        summary,
        groupLabel,
        makeText('h4', 'Article Overview'),
        makeText('p', entry.focus)
      );


      /* RELEVANT SECTIONS */

      card.append(
        makeText(
          'h4',
          year === '2023'
            ? 'Relevant NEC Sections'
            : 'Topics to Locate in the 2026 NEC'
        ),
        makeSectionList(entry, year)
      );

      /* INDUSTRIAL APPLICATION */

      card.append(
        makeText(
          'h4',
          'Industrial Field Application'
        ),
        makeText('p', entry.field)
      );

      /* EDITION CROSS-REFERENCE */

      if (article !== otherArticle) {
        card.appendChild(
          makeText(
            'p',
            `Edition cross-reference: ${otherYear} NEC Article ${otherArticle}.`,
            'footNote'
          )
        );
      }


      /* IMPORTANT TECHNICAL NOTES */

      if (entry.note) {
        card.append(
          makeText('h4', 'Important Notes'),
          makeText(
            'p',
            entry.note,
            'necAlert'
          )
        );
      }


      /* OFFICIAL CODE ACCESS */

      card.append(
        makeText('h4', 'Official Code Reference'),
        makeOfficialLink(article, year),
        makeText(
          'p',
          'Educational summary only. Consult the official code for complete requirements and exceptions.',
          'footNote'
        )
      );


      /* ADD CARD TO RESULTS */

      results.appendChild(card);
    });
  }


  /* EVENT LISTENERS */

  edition.addEventListener(
    'change',
    render
  );
  category.addEventListener(
    'change',
    render
  );
  search.addEventListener(
    'input',
    render
  );


  /* INITIAL RENDER */
  render();
}