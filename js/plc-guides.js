'use strict';

// V2 — Programming & Communications Field Guides

const plcGuideTopics = [
  {
    title: 'Going Online — Studio 5000',
    subtitle: 'Controller, project and communication path',
    steps: [
      'Identify the controller catalog number, identity and firmware revision.',
      'Use the compatible Logix Designer major version and supported minor revision.',
      'Connect through an authorized plant network port.',
      'Open the latest verified offline project or backup.',
      'Open Communications > Who Active and select the correct controller path.',
      'Verify controller identity and review project correlation status.',
      'Select Go Online when the project and controller are compatible.',
      'If an upload is required, preserve the existing offline project and save the upload separately.',
      'Confirm controller mode and review fault and force status without changing them.'
    ],
    note: 'Never download a project or update controller firmware just to establish an online connection.'
  },
  {
    title: 'Upload vs. Download',
    subtitle: 'Understand which direction the program travels',
    steps: [
      'UPLOAD: controller to engineering workstation.',
      'Preserve the existing approved offline project before uploading.',
      'Save the uploaded project with machine ID and retrieval date.',
      'Check controller identity, project revision and I/O configuration.',
      'DOWNLOAD: engineering workstation to controller.',
      'Before downloading, verify authorization, backup, controller compatibility and safe machine conditions.',
      'Review initial tag values, output behavior and restart conditions.',
      'After an authorized transfer, validate controller and machine operation.'
    ],
    note: 'An upload may not recover every original engineering annotation or project resource. Maintain the approved source project and documentation.'
  },
  {
    title: 'Ethernet / PLC Communications',
    subtitle: 'Find connection and network problems',
    steps: [
      'Check controller, Ethernet port and switch status indicators.',
      'Verify the correct cable, port, VLAN and authorized network connection.',
      'Run ipconfig /all to identify PC network adapter settings.',
      'Compare the PC IPv4 address, subnet mask and gateway with the approved network configuration.',
      'Use an approved ping or network diagnostic test.',
      'A failed ping alone does not prove the PLC is offline.',
      'Browse to the controller using FactoryTalk Linx or RSLinx Classic, as applicable.',
      'Verify device identity, communication path and controller slot where applicable.',
      'Investigate duplicate IP addresses, switch errors and network restrictions.'
    ],
    note: 'Do not assign unverified IP addresses, change running controller addresses or disable network protections without authorization.'
  },
  {
    title: 'Online Ladder Edits',
    subtitle: 'Make, test and document standard ladder changes',
    steps: [
      'Confirm authorization, verified backup, safe machine conditions and a rollback plan.',
      'Identify the affected routine, tag references, interlocks and outputs.',
      'Review other pending or accepted edits within the program.',
      'Select the rung and start a pending rung edit.',
      'Modify and verify the proposed ladder logic.',
      'Accept Pending Rung Edit to transfer the edit to the controller.',
      'During the normal Run-mode workflow, the original logic continues executing until the edits are tested.',
      'When authorized, use Test Program Edits to execute the modified logic.',
      'Monitor affected equipment, sequence conditions and outputs.',
      'If validated and approved, use Assemble Program Edits to make the change permanent.',
      'If rejecting unassembled tested edits, use Untest Program Edits followed by Cancel Program Edits.',
      'Verify the final controller state, save the project and document the change.'
    ],
    note: 'Testing program edits can activate other accepted edits in the same program. Untesting restores the original logic but does not reverse physical machine actions or all tag changes. Safety logic requires a separate approved procedure.'
  },
  {
    title: 'Trace PLC Inputs & Outputs',
    subtitle: 'Follow field signals through PLC logic',
    steps: [
      'Identify the observed machine symptom.',
      'Locate the field device, wiring terminals, I/O channel and associated tag.',
      'Check device indicators, module diagnostics and connection status.',
      'Confirm the correct controller, module, channel and tag address.',
      'Check field supply, common and wiring using approved procedures.',
      'When energized testing is justified, qualified personnel may verify signal voltage using appropriate rated equipment and PPE.',
      'Monitor module-defined input data and associated alias or mapped tags.',
      'Review installed and enabled I/O forces without changing them.',
      'Trace rung conditions, permissives, interlocks and output commands.',
      'Cross-reference relevant tags to identify other instructions that write to them.',
      'Compare the program command, hardware output tag, module indicator and equipment feedback.',
      'Isolate hazardous energy before performing repairs.',
      'Correct the confirmed fault and validate operation through an authorized test.'
    ],
    note: 'Never bypass guards or safety interlocks or use live I/O forces as a routine troubleshooting method. PLC bits and status indicators do not establish energy isolation.'
  }
];

function plcGuidesHTML() {
  return `
    <section id="plcGuides" class="subpanel">
      <h3>PLC Programming & Communications</h3>
      <p class="footNote">
        Practical maintenance field guides. Open a topic,
        check off diagnostic steps and review important safety notes.
      </p>

      <div class="guideBar">
        <input type="search" class="guideSearch"
               id="plcGuideSearch"
               placeholder="Search PLC guides"
               aria-label="Search PLC field guides">
        <button type="button" class="guideBtn" id="plcGuidesExpand">
          OPEN ALL
        </button>
        <button type="button" class="guideBtn" id="plcGuidesCollapse">
          CLOSE ALL
        </button>
      </div>

      <p class="footNote" id="plcGuidesCount" aria-live="polite"></p>

      ${plcGuideTopics.map((topic, index) => `
        <details class="guideCard" data-guide="${index}">
          <summary>
            ${topic.title}
            <span class="guideSubtitle">${topic.subtitle}</span>
          </summary>
          <ol>
            ${topic.steps.map(step => `
              <li>
                <label>
                  <input class="guideCheck" type="checkbox">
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
          <button type="button" class="guideBtn guideReset">
            CLEAR CHECKLIST
          </button>
        </details>
      `).join('')}

      <p class="footNote">
        Studio 5000 Logix Designer and legacy RSLogix 5000
        support compatible Logix controllers.
        RSLogix 500 supports SLC 500 and compatible MicroLogix controllers.
        Micro800 controllers use Connected Components Workbench
        or supported FactoryTalk Design Workbench versions.
        Verify catalog number, firmware and software compatibility
        through Rockwell Automation PCDC.
      </p>
      <p class="footNote">
        Reference only. Follow facility LOTO, electrical safety
        and approved change-control procedures. Verify energy
        isolation before servicing equipment. Energized electrical
        testing is restricted to qualified personnel when justified.
        Checklists are temporary and do not constitute work authorization
        or certification of machine safety.
        Safety references: OSHA 29 CFR 1910.147 and 1910.333.
      </p>
    </section>
  `;
}

function plcGuidesInit() {
  const root = document.getElementById('plcGuides');
  if (!root || root.dataset.guidesReady === '1') return;
  const el = id => root.querySelector('#' + id);
  const panels = [...root.querySelectorAll('.guideCard')];
  const search = el('plcGuideSearch');

  function progress(panel) {
    const boxes = [...panel.querySelectorAll('.guideCheck')];
    const done = boxes.filter(box => box.checked).length;
    panel.querySelector('.guideProgress').textContent =
      `${done} of ${boxes.length} steps checked`;
  }

  function filterGuides() {
    const terms = search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    let visible = 0;
    panels.forEach(panel => {
      const topic = plcGuideTopics[Number(panel.dataset.guide)];
      const content = topic ? [topic.title, topic.subtitle, topic.note, ...topic.steps]
        .join(' ').toLowerCase() : '';
      const matches = Boolean(topic) && terms.every(term => content.includes(term));
      panel.hidden = !matches;
      if (matches) visible++;
    });
    el('plcGuidesCount').textContent = visible
      ? `${visible} of ${panels.length} guides shown`
      : 'No matching guides. Try another search.';
    el('plcGuidesExpand').disabled = visible === 0;
  }

  search.addEventListener('input', filterGuides);
  el('plcGuidesExpand').addEventListener('click', () => {
    panels.filter(panel => !panel.hidden).forEach(panel => { panel.open = true; });
  });
  el('plcGuidesCollapse').addEventListener('click', () => {
    panels.forEach(panel => { panel.open = false; });
  });
  root.addEventListener('change', event => {
    if (!event.target.matches('.guideCheck')) return;
    const panel = event.target.closest('.guideCard');
    if (panel) progress(panel);
  });
  root.addEventListener('click', event => {
    const button = event.target.closest('.guideReset');
    if (!button) return;
    const panel = button.closest('.guideCard');
    if (!panel) return;
    panel.querySelectorAll('.guideCheck').forEach(box => { box.checked = false; });
    progress(panel);
  });
  root.dataset.guidesReady = '1';
  panels.forEach(progress);
  filterGuides();
}