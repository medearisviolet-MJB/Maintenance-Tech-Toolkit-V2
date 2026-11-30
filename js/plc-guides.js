
'use strict';

// V2 — Programming & Communications Field Guides

const plcGuideTopics = [
  {
    title: 'Going Online — Studio 5000',
    subtitle: 'Controller, project and communication path',
    steps: [
      'Identify the controller catalog number and firmware revision.',
      'Use a compatible Studio 5000 Logix Designer version.',
      'Connect through an authorized plant network port.',
      'Open the latest verified offline project or backup.',
      'Open Who Active and select the correct controller path.',
      'Compare the offline project with the controller.',
      'Go Online when compatible. If an upload is required, preserve a separate copy first.'
    ],
    note: 'Never download a project just to make a connection. A download writes to the controller and may affect machine operation.'
  },
  {
    title: 'Upload vs. Download',
    subtitle: 'Understand which direction the program travels',
    steps: [
      'UPLOAD: controller to engineering workstation.',
      'Save the uploaded project with machine ID and retrieval date.',
      'Check controller identity, project revision and I/O configuration.',
      'DOWNLOAD: engineering workstation to controller.',
      'Before downloading, verify authorization, backup and machine state.',
      'After an authorized transfer, validate controller and machine operation.'
    ],
    note: 'Uploads may not preserve every original engineering annotation. Maintain the approved source project and documentation.'
  },
  {
    title: 'Ethernet / PLC Communications',
    subtitle: 'Find connection and network problems',
    steps: [
      'Check controller, Ethernet port and switch status indicators.',
      'Verify the correct cable, port, VLAN and network connection.',
      'Run ipconfig to identify the PC IPv4 address and subnet mask.',
      'Compare the PC address with the intended PLC network.',
      'Use an approved ping or network diagnostic test. Failed ping alone does not prove the PLC is offline.',
      'Open FactoryTalk Linx or RSLinx Classic and browse to the controller.',
      'Check for duplicate IP addresses, module faults or network restrictions.'
    ],
    note: 'Do not change a running controller IP address or disable network protections without authorization.'
  },
  {
    title: 'Online Ladder Edits',
    subtitle: 'Make, test and document changes',
    steps: [
      'Confirm authorization, backup and safe machine conditions.',
      'Find the routine and identify affected interlocks and outputs.',
      'Create the pending edit and verify the proposed ladder logic.',
      'Use Accept Pending Edits as applicable.',
      'When approved, test the accepted edits while monitoring the process.',
      'Assemble tested edits, or cancel/revert when necessary.',
      'Save and document the final project and change record.'
    ],
    note: 'Procedures vary by controller and firmware. Safety logic requires a separate approved process.'
  },
  {
    title: 'Trace PLC Inputs & Outputs',
    subtitle: 'Follow field signals through PLC logic',
    steps: [
      'Start with an observed symptom, such as a sensor LED changing while its PLC input stays OFF.',
      'Locate the device, wiring terminals, I/O channel and tag on the drawings.',
      'Check supply, common, wiring and module indicators using approved procedures.',
      'When permitted, verify voltage at the PLC input terminal with an appropriately rated meter.',
      'Monitor the physical input tag and associated alias or mapped tags.',
      'Trace the rung conditions, permissives and output command.',
      'For outputs, compare the PLC command, module indicator, field voltage and equipment feedback.',
      'Correct the confirmed fault and validate operation.'
    ],
    note: 'Never bypass guards or interlocks, or force live outputs, without an approved safety and change procedure.'
  }
];

function plcGuidesHTML() {
  return `
    <section id="plcGuides" class="subpanel">
      <style>
        #plcGuides .guideBar {
          display: flex;
          flex-wrap: wrap;
          gap: 9px;
          align-items: center;
          margin: 15px 0;
        }

        #plcGuides .guideSearch {
          min-width: 180px;
          flex: 1;
          background: #19374b;
          color: white;
          border: 1px solid #607e99;
          border-radius: 6px;
          padding: 11px;
        }

        #plcGuides .guideBtn {
          background: #28608a;
          color: white;
          border: 1px solid #72a9d9;
          border-radius: 6px;
          padding: 10px 12px;
          cursor: pointer;
        }

        #plcGuides .guideCard {
          background: #122b3e;
          border: 1px solid #45657e;
          border-radius: 9px;
          margin: 11px 0;
          padding: 4px 13px 13px;
        }

        #plcGuides .guideCard summary {
          cursor: pointer;
          color: #9bd3ff;
          padding: 14px 0;
          font-weight: 700;
        }

        #plcGuides .guideSubtitle {
          display: block;
          color: #b5c9d9;
          font-size: 12px;
          font-weight: 400;
          margin-top: 5px;
        }

        #plcGuides .guideCard ol {
          padding-left: 25px;
          line-height: 1.55;
        }

        #plcGuides .guideCard li {
          margin: 11px 0;
        }

        #plcGuides .guideCard label {
          display: flex;
          align-items: flex-start;
          gap: 9px;
          cursor: pointer;
        }

        #plcGuides .guideCard input[type=checkbox] {
          margin-top: 5px;
          accent-color: #50d588;
          flex-shrink: 0;
        }

        #plcGuides .guideNote {
          border-left: 3px solid #f2bc56;
          padding: 11px;
          background: #24384a;
          border-radius: 4px;
          line-height: 1.5;
        }

        #plcGuides .guideProgress {
          color: #9bdfbd;
          font-size: 13px;
          margin-top: 12px;
        }

        #plcGuides .guideCard[hidden] {
          display: none;
        }
      </style>

      <h3>PLC Programming & Communications</h3>

      <p class="footNote">
        Practical maintenance field guides.
        Open a topic, check off diagnostic steps,
        and review important safety notes.
      </p>

      <div class="guideBar">
        <input
          type="search"
          class="guideSearch"
          id="plcGuideSearch"
          placeholder="Search PLC guides"
          aria-label="Search PLC field guides"
        >

        <button type="button" class="guideBtn"
                id="plcGuidesExpand">
          OPEN ALL
        </button>

        <button type="button" class="guideBtn"
                id="plcGuidesCollapse">
          CLOSE ALL
        </button>
      </div>

      <p class="footNote" id="plcGuidesCount"></p>

      ${plcGuideTopics.map((topic, index) => `
        <details class="guideCard" data-guide="${index}">
          <summary>
            ${topic.title}
            <span class="guideSubtitle">
              ${topic.subtitle}
            </span>
          </summary>

          <ol>
            ${topic.steps.map(step => `
              <li>
                <label>
                  <input class="guideCheck"
                         type="checkbox">
                  <span>${step}</span>
                </label>
              </li>
            `).join('')}
          </ol>

          <div class="guideNote">
            <strong>Important:</strong> ${topic.note}
          </div>

          <p class="guideProgress">
            0 of ${topic.steps.length} steps checked
          </p>

          <button type="button"
                  class="guideBtn guideReset">
            CLEAR CHECKLIST
          </button>
        </details>
      `).join('')}

      <p class="footNote">
        Reference only. Follow site LOTO, electrical
        safety, and approved change-control procedures.
        Studio 5000 covers Logix controllers; Micro800
        controllers use Connected Components Workbench.
      </p>
    </section>
  `;
}

function plcGuidesInit() {
  const root = document.getElementById('plcGuides');
  if (!root) return;

  const panels = [
    ...root.querySelectorAll('.guideCard')
  ];

  const search = root.querySelector('#plcGuideSearch');

  function progress(panel) {
    const boxes = [
      ...panel.querySelectorAll('.guideCheck')
    ];

    const done = boxes.filter(
      box => box.checked
    ).length;

    panel.querySelector('.guideProgress').textContent =
      `${done} of ${boxes.length} steps checked`;
  }

  // Search across guide content.
  search.addEventListener('input', () => {
    const term = search.value.trim().toLowerCase();
    let visible = 0;

    panels.forEach(panel => {
      const topic = plcGuideTopics[
        Number(panel.dataset.guide)
      ];

      const matches = [
        topic.title,
        topic.subtitle,
        topic.note,
        ...topic.steps
      ].join(' ').toLowerCase().includes(term);

      panel.hidden = !matches;

      if (matches) visible++;
    });

    root.querySelector('#plcGuidesCount').textContent =
      `${visible} of ${panels.length} guides shown`;
  });

  // Open every visible guide.
  root.querySelector('#plcGuidesExpand')
    .addEventListener('click', () => {
      panels
        .filter(panel => !panel.hidden)
        .forEach(panel => {
          panel.open = true;
        });
    });

  // Collapse guides independently of checklist state.
  root.querySelector('#plcGuidesCollapse')
    .addEventListener('click', () => {
      panels.forEach(panel => {
        panel.open = false;
      });
    });

  // Update checklist progress.
  root.addEventListener('change', event => {
    if (event.target.matches('.guideCheck')) {
      progress(
        event.target.closest('.guideCard')
      );
    }
  });

  // Reset the checklist for one guide.
  root.addEventListener('click', event => {
    if (!event.target.matches('.guideReset')) return;

    const panel = event.target.closest('.guideCard');

    panel.querySelectorAll('.guideCheck').forEach(
      box => {
        box.checked = false;
      }
    );

    progress(panel);
  });

  // Display initial guide count.
  search.dispatchEvent(new Event('input'));
}
