'use strict';
const modules = {
  electrical: {
    title: 'Electrical Tools', tools: ['Dashboard', 'Electrical Calculators', 'Motor Wiring Diagrams', 'Industrial Control Diagrams', 'Conduit & Wire Sizing', 'NEC Code Reference', 'Electrical Troubleshooting', 'Advanced Electrical Diagnostics', 'Electrical Troubleshooting Simulator',
      'Industrial Wiring Lab',]
  },
  plc: { title: 'PLC Systems', tools: ['Sequential Logic Simulator', 'Timers & Counters', 'Ladder Logic Builder', 'PLC Troubleshooting', 'Programming & Communications', 'PLC Wiring Diagrams'] },
  vfd: { title: 'VFD Systems', tools: ['Dashboard', 'PowerFlex Fault Library', 'Drive Diagnostics', 'Motor & VFD Calculators', 'Drive Wiring Diagrams', 'VFD Control Circuit Simulator',] },
  servo: { title: 'Servo & Motion', tools: ['Dashboard', 'Servo Position Simulator', 'Kinetix Fault Finder', 'Feedback & Encoders', 'Holding Brakes', 'Motion Programming'] },
  maintenance: { title: 'Maintenance', tools: ['Dashboard', 'Equipment Troubleshooting', 'Mechanical Reference', 'Pneumatics', 'Safety & LOTO'] },
  robotics: { title: 'Robotics & Automation', tools: ['Robot Arm Simulator', 'PLC ⇄ Robot Handshake', 'Robot Fault Finder', 'Robot I/O Diagnostics', 'Robot Safety Basics', 'Robot Programming & Coordinates'] },
  reference: { title: 'Reference Library', tools: ['Dashboard', 'NEC Code Index', 'Electrical Symbols', 'Wiring Color Codes', 'Schematic Reading', 'Field Notes'] }
};
const state = { section: 'plc', tool: 'Sequential Logic Simulator', step: 0, stepAge: 0, run: false, alarm: '', cycles: 0, fault: 'none', elapsed: 0, peHold: false };
const steps = [['IDLE', 'READY'], ['FEED', 'RUNNING'], ['STOP', 'MOTOR STOPPED'], ['EXTEND', 'CYLINDER OUT'], ['DWELL', 'PROCESS'], ['RETRACT', 'CYLINDER HOME'], ['DISCHARGE', 'CLEAR PART']];
const $ = id => document.getElementById(id);
function renderSidebar() {
  $('sideTitle').textContent = modules[state.section].title.toUpperCase();
  const sidebarDescriptions = {
    electrical:
      'Electrical calculations, circuit diagnostics and wiring resources.',

    plc:
      'PLC programming, ladder logic and interactive instruction training.',

    vfd:
      'Drive diagnostics, fault codes and motor performance calculations.',

    servo:
      'Servo positioning, motion control and feedback systems.',

    maintenance:
      'Equipment troubleshooting, mechanical systems and industrial safety.',

    robotics:
      'Interactive robot training, motion control and PLC communications.',

    reference:
      'Electrical code navigation, schematic symbols and field references.'
  };

  $('sidebarNote').textContent =
    sidebarDescriptions[state.section] ||
    'Select a tool to begin.';

  const query = $('searchTools').value.trim().toLowerCase();
  $('sideList').innerHTML = modules[state.section].tools.filter(x => x.toLowerCase().includes(query)).map((tool, i) => `<button class="sideitem ${tool === state.tool ? 'active' : ''}" data-tool="${tool}"><span class="index">${String(i + 1).padStart(2, '0')}</span><span>${tool}</span></button>`).join('') || '<div class="footNote">No matching tools.</div>';
  document.querySelectorAll('[data-section]').forEach(button => button.classList.toggle('active', button.dataset.section === state.section));
}
function renderContent() {
  $('pageTitle').textContent = state.tool;
  $('crumb').textContent = modules[state.section].title.toUpperCase() + ' / ' + (state.section === 'plc' ? 'TRAINING' : 'REFERENCE');
  $('modePill').textContent = state.section === 'robotics' ? 'ROBOT TRAINING' : state.section === 'plc' && state.tool === 'Sequential Logic Simulator' ? 'SIMULATION' : 'PREVIEW';
  // MTT V2 — Tool classification

  const toolModes = {
    'Dashboard': 'WORKSPACE',

    'Electrical Calculators': 'CALCULATOR',
    'Motor & VFD Calculators': 'CALCULATOR',

    'Electrical Troubleshooting': 'DIAGNOSTICS',
    'Advanced Electrical Diagnostics': 'DIAGNOSTICS',
    'Drive Diagnostics': 'DIAGNOSTICS',
    'PLC Troubleshooting': 'DIAGNOSTICS',
    'Equipment Troubleshooting': 'DIAGNOSTICS',

    'Timers & Counters': 'SIMULATION',
    'Ladder Logic Builder': 'TRAINING',
    'Industrial Wiring Lab': 'SIMULATION',
    'Electrical Troubleshooting Simulator': 'SIMULATION',
    'Servo Position Simulator': 'SIMULATION',
    'Pneumatics': 'TRAINING',

    'PowerFlex Fault Library': 'REFERENCE',
    'Kinetix Fault Finder': 'REFERENCE',
    'NEC Code Index': 'REFERENCE',
    'NEC Code Reference': 'REFERENCE',
    'Electrical Symbols': 'REFERENCE',
    'Motor Wiring Diagrams': 'REFERENCE',
    'Wiring Color Codes': 'REFERENCE',
    'Schematic Reading': 'REFERENCE',
    'Mechanical Reference': 'REFERENCE',
    'Safety & LOTO': 'SAFETY',
    'Field Notes': 'REFERENCE'
  };

  if ($('modePill').textContent === 'PREVIEW') {
    $('modePill').textContent =
      toolModes[state.tool] || 'PREVIEW';
  }
  $('modePill').dataset.mode =
    $('modePill').textContent.trim();

  if (
    state.section === 'plc' &&
    state.tool === 'Sequential Logic Simulator'
  ) {
    $('mainContent').innerHTML = simulatorHTML();

  } else if (state.section === 'robotics') {
    $('mainContent').innerHTML = roboticsHTML(state.tool);

  } else if (
    state.section === 'electrical' &&
    state.tool === 'Electrical Calculators'
  ) {
    $('mainContent').innerHTML = electricalHTML();

  } else if (
    state.section === "electrical" &&
    state.tool === "Motor Wiring Diagrams"
  ) {
    $("mainContent").innerHTML = motorWiringHTML();

  } else if (
    state.section === 'electrical' &&
    state.tool === 'Conduit & Wire Sizing'
  ) {
    $('mainContent').innerHTML = conduitWireHTML();


  } else if (
    state.section === 'plc' &&
    state.tool === 'Timers & Counters'
  ) {
    $('mainContent').innerHTML = plcTimersHTML();


  } else if (
    state.section === 'plc' &&
    state.tool === 'Ladder Logic Builder'
  ) {
    $('mainContent').innerHTML = plcLadderHTML();


  } else if (
    state.section === 'plc' &&
    state.tool === 'PLC Troubleshooting'
  ) {
    $('mainContent').innerHTML = plcTroubleshootingHTML();


  } else if (
    state.section === 'plc' &&
    state.tool === 'Programming & Communications'
  ) {
    $('mainContent').innerHTML = plcGuidesHTML();

  } else if (
    state.section === 'plc' &&
    state.tool === 'PLC Wiring Diagrams'
  ) {
    $('mainContent').innerHTML = plcWiringHTML();

  } else if (
    state.section === 'vfd' &&
    state.tool === 'PowerFlex Fault Library'
  ) {
    $('mainContent').innerHTML = vfdFaultLibraryHTML();


  } else if (
    state.section === 'vfd' &&
    state.tool === 'Drive Diagnostics'
  ) {
    $('mainContent').innerHTML = vfdDiagnosticsHTML();

  } else if (
    state.section === 'vfd' &&
    state.tool === 'Motor & VFD Calculators'
  ) {
    $('mainContent').innerHTML = vfdCalculatorsHTML();

  } else if (
    state.section === 'vfd' &&
    state.tool === 'VFD Control Circuit Simulator'
  ) {
    $('mainContent').innerHTML = electricalVfdSimulatorHTML();

  } else if (
    state.section === 'vfd' &&
    state.tool === 'Drive Wiring Diagrams'
  ) {
    $('mainContent').innerHTML = vfdWiringHTML();

  } else if (
    state.section === 'servo' &&
    state.tool === 'Servo Position Simulator'
  ) {
    $('mainContent').innerHTML = servoPositionHTML();

  } else if (
    state.section === 'servo' &&
    state.tool === 'Kinetix Fault Finder'
  ) {
    $('mainContent').innerHTML = kinetixFaultHTML();

  } else if (
    state.section === 'servo' &&
    state.tool === 'Feedback & Encoders'
  ) {
    $('mainContent').innerHTML = servoFeedbackHTML();

  } else if (
    state.section === 'servo' &&
    state.tool === 'Holding Brakes'
  ) {
    $('mainContent').innerHTML = servoBrakesHTML();


  } else if (
    state.section === 'servo' &&
    state.tool === 'Motion Programming'
  ) {
    $('mainContent').innerHTML = servoMotionHTML();

  } else if (
    state.section === 'maintenance' &&
    state.tool === 'Equipment Troubleshooting'
  ) {
    $('mainContent').innerHTML =
      equipmentTroubleshootingHTML();

  } else if (
    state.section === 'maintenance' &&
    state.tool === 'Mechanical Reference'
  ) {
    $('mainContent').innerHTML =
      mechanicalReferenceHTML();

  } else if (
    state.section === 'maintenance' &&
    state.tool === 'Pneumatics'
  ) {
    $('mainContent').innerHTML =
      maintenancePneumaticsHTML();

  } else if (
    state.section === 'maintenance' &&
    state.tool === 'Safety & LOTO'
  ) {
    $('mainContent').innerHTML =
      maintenanceSafetyHTML();

  } else if (
    (state.section === 'reference' &&
      state.tool === 'NEC Code Index') ||
    (state.section === 'electrical' &&
      /nec/i.test(state.tool))
  ) {
    $('mainContent').innerHTML = necCodeIndexHTML();


  } else if (
    state.section === 'reference' &&
    state.tool === 'Electrical Symbols'
  ) {
    $('mainContent').innerHTML = referenceSymbolsHTML();

  } else if (
    state.section === 'reference' &&
    state.tool === 'Wiring Color Codes'
  ) {
    $('mainContent').innerHTML =
      wiringColorCodesHTML();

  } else if (
    state.section === 'reference' &&
    state.tool === 'Schematic Reading'
  ) {
    $('mainContent').innerHTML =
      referenceSchematicHTML();

  } else if (
    state.section === 'reference' &&
    state.tool === 'Field Notes'
  ) {
    $('mainContent').innerHTML =
      referenceFieldNotesHTML();

  } else if (
    state.section === 'electrical' &&
    state.tool === 'Electrical Troubleshooting'
  ) {
    $('mainContent').innerHTML =
      electricalTroubleshootingHTML();

  } else if (
    state.section === 'electrical' &&
    state.tool === 'Advanced Electrical Diagnostics'
  ) {
    $('mainContent').innerHTML =
      electricalDiagnosticsHTML();

  } else if (
    state.section === 'electrical' &&
    state.tool === 'Industrial Control Diagrams'
  ) {
    $('mainContent').innerHTML =
      industrialControlDiagramsHTML();

  } else if (
    state.section === 'electrical' &&
    state.tool === 'Electrical Troubleshooting Simulator'
  ) {
    $('mainContent').innerHTML =
      electricalTrainingHTML();

  } else if (
    state.section === 'electrical' &&
    state.tool === 'Industrial Wiring Lab'
  ) {
    $('mainContent').innerHTML =
      electricalWiringLabHTML();

  } else {
    $('mainContent').innerHTML = moduleHTML();
  }

  // Only show controls in the PLC sequential-logic trainer.
  // The panel scrolls with the simulator and is not a fixed footer.
  $('operatorPanel').hidden = !(state.section === 'plc' && state.tool === 'Sequential Logic Simulator');

  if (
    state.section === 'electrical' &&
    state.tool === 'Electrical Calculators'
  ) {
    electricalInit();
    electricalExtraInit();
    electricalMoreInit();
    electricalPowerInit();
    electricalAccordionInit();
  }

  if (
    state.section === 'electrical' &&
    state.tool === 'Conduit & Wire Sizing'
  ) {
    electricalBendingInit();
    electricalReferenceInit();
  }

  if (
    state.section === 'plc' &&
    state.tool === 'Timers & Counters'
  ) {
    plcTimersInit();
    plcTofInit();
    plcRtoInit();
    plcCtuInit();
    plcCtdInit();

  }

  if (
    state.section === 'plc' &&
    state.tool === 'Ladder Logic Builder'
  ) {
    plcLadderInit();
  }

  if (
    state.section === 'plc' &&
    state.tool === 'PLC Troubleshooting'
  ) {
    plcTroubleshootingInit();
  }

  if (
    state.section === 'plc' &&
    state.tool === 'Programming & Communications'
  ) {
    plcGuidesInit();
  }

  if (
    state.section === 'plc' &&
    state.tool === 'PLC Wiring Diagrams'
  ) {
    plcWiringInit();
  }

  if (
    state.section === 'vfd' &&
    state.tool === 'PowerFlex Fault Library'
  ) {
    vfdFaultLibraryInit();
  }

  if (
    state.section === 'vfd' &&
    state.tool === 'Drive Diagnostics'
  ) {
    vfdDiagnosticsInit();
  }

  if (
    state.section === 'vfd' &&
    state.tool === 'Motor & VFD Calculators'
  ) {
    vfdCalculatorsInit();
  }

  if (
    state.section === 'vfd' &&
    state.tool === 'VFD Control Circuit Simulator'
  ) {
    electricalVfdSimulatorInit();
  }

  if (
    state.section === 'servo' &&
    state.tool === 'Servo Position Simulator'
  ) {
    servoPositionInit();
  }

  if (
    state.section === 'servo' &&
    state.tool === 'Kinetix Fault Finder'
  ) {
    kinetixFaultInit();
  }

  if (
    state.section === 'servo' &&
    state.tool === 'Feedback & Encoders'
  ) {
    servoFeedbackInit();
  }

  if (
    state.section === 'servo' &&
    state.tool === 'Holding Brakes'
  ) {
    servoBrakesInit();
  }

  if (
    state.section === 'servo' &&
    state.tool === 'Motion Programming'
  ) {
    servoMotionInit();
  }

  if (
    state.section === 'maintenance' &&
    state.tool === 'Equipment Troubleshooting'
  ) {
    equipmentTroubleshootingInit();
  }

  if (
    state.section === 'maintenance' &&
    state.tool === 'Mechanical Reference'
  ) {
    mechanicalReferenceInit();
  }

  if (
    state.section === 'maintenance' &&
    state.tool === 'Pneumatics'
  ) {
    maintenancePneumaticsInit();
  }

  if (
    state.section === 'maintenance' &&
    state.tool === 'Safety & LOTO'
  ) {
    maintenanceSafetyInit();
  }

  if (
    (state.section === 'reference' &&
      state.tool === 'NEC Code Index') ||
    (state.section === 'electrical' &&
      /nec/i.test(state.tool))
  ) {
    necCodeIndexInit();
  }

  if (
    state.section === 'reference' &&
    state.tool === 'Electrical Symbols'
  ) {
    referenceSymbolsInit();
  }

  if (
    state.section === 'reference' &&
    state.tool === 'Wiring Color Codes'
  ) {
    wiringColorCodesInit();
  }

  if (
    state.section === 'reference' &&
    state.tool === 'Schematic Reading'
  ) {
    referenceSchematicInit();
  }

  if (
    state.section === 'reference' &&
    state.tool === 'Field Notes'
  ) {
    referenceFieldNotesInit();
  }

  if (
    state.section === 'electrical' &&
    state.tool === 'Electrical Troubleshooting'
  ) {
    electricalTroubleshootingInit();
  }

  if (
    state.section === 'electrical' &&
    state.tool === 'Advanced Electrical Diagnostics'
  ) {
    electricalDiagnosticsInit();
  }
  if (
    state.section === 'electrical' &&
    state.tool === 'Electrical Troubleshooting Simulator'
  ) {
    electricalTrainingInit();
  }

  if (
    state.section === 'electrical' &&
    state.tool === 'Industrial Wiring Lab'
  ) {
    electricalWiringLabInit();
  }

  if (state.section === 'robotics') roboticsInit(state.tool);
  renderLive();
}
function renderAll() { renderSidebar(); renderContent() }

// PE1: simulated 24V DC, three-wire PNP, normally-open diffuse photoeye.
// This is a training assumption, not a product-specific wiring diagram.
function pe1PackageOffset() {
  if (state.step === 1) return Math.min(180, state.stepAge / 1.6 * 180);
  if (state.step === 6) return 180 + Math.min(260, state.stepAge / 1.6 * 260);
  return 180;
}
function pe1Read() {
  const productPresent = state.step > 0 && state.step <= 6;
  const left = 78 + pe1PackageOffset();
  const right = left + 58;
  const objectInBeam = productPresent && left <= 297 && right >= 297;
  if (state.fault === 'sensorStuck' && objectInBeam) state.peHold = true;
  const output = (objectInBeam && state.fault !== 'sensor') ||
    (state.fault === 'sensorStuck' && state.peHold);
  return { objectInBeam, output, input: output, feedback: output };
}
function demoAlarm(message) { state.alarm = message; state.run = false; }
function simulatorHTML() {
  return `<div class="cards"><div class="stat"><small>Current step</small><strong id="liveStep">0 — IDLE</strong></div><div class="stat"><small>Completed cycles</small><strong id="liveCycles">0</strong></div><div class="stat"><small>Axis / alarm</small><strong id="liveStatus" class="green">READY</strong></div></div><div class="twoCol"><div><div class="subpanel"><h3>Conveyor + pneumatic cylinder</h3><svg class="schematic" viewBox="0 0 620 230" role="img" aria-label="Illustrated conveyor and pneumatic cylinder training station"><defs><linearGradient id="belt" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#526b7e"/><stop offset="1" stop-color="#273e50"/></linearGradient></defs><text x="25" y="27" font-size="13" fill="#b8d2e9" letter-spacing="1">STATION 01 / FEED & TRANSFER</text><rect x="38" y="137" width="550" height="46" rx="16" stroke="#7896aa" stroke-width="4" fill="url(#belt)"/><g fill="#2e4659" stroke="#b0c2ce" stroke-width="2"><circle cx="64" cy="160" r="19"/><circle cx="558" cy="160" r="19"/></g><path d="M89 162H533" stroke="#9fb0c2" stroke-width="3" stroke-dasharray="13 11"/><path d="M80 190V209M547 190V209" stroke="#8191a2" stroke-width="7"/><rect x="22" y="115" width="49" height="26" rx="5" fill="#325b77" stroke="#82a7c5"/><circle cx="45" cy="128" r="8" fill="#1b354b" stroke="#c7d7de" stroke-width="2"/><path id="beltMotion" d="M84 162H523" stroke="#50d588" stroke-width="4" stroke-dasharray="16 17" opacity=".25"/><!-- Detailed overhead diffuse-reflective photoeye -->
<path d="M297 31V52M297 31H326" fill="none" stroke="#7995ad" stroke-width="5" stroke-linecap="round"/>
<path d="M310 66H337V42" stroke="#293d4f" stroke-width="5" fill="none"/>
<rect x="282" y="51" width="29" height="40" rx="5" fill="#235d82" stroke="#9dd6ee" stroke-width="2"/>
<rect x="290" y="80" width="13" height="7" rx="2" fill="#081e30" stroke="#b0e5ff"/>
<circle id="pe1BodyLed" cx="302" cy="58" r="3.5" fill="#64748b" stroke="#e2eef4" stroke-width=".8"/>
<circle cx="287" cy="59" r="1.6" fill="#c1dae8"/>
<circle cx="287" cy="70" r="1.6" fill="#c1dae8"/>
<path id="beam" d="M297 91V136" stroke="#45d988" stroke-width="3" stroke-dasharray="5 5"/>
<text x="249" y="42" font-size="12" font-weight="bold" fill="#9fdcff">PE1</text>
<text x="233" y="52" font-size="9" fill="#b2cfe2">PHOTOEYE</text><g id="package" transform="translate(0 0)"><rect x="78" y="100" width="58" height="36" rx="4" fill="#bd8a45" stroke="#f1d29f" stroke-width="3"/><path d="M82 110H132M107 102V135" stroke="#f3cf91" stroke-width="2"/></g><g transform="translate(400 48)"><text font-size="12" fill="#b7d7ec" y="-10">CYLINDER</text><rect x="0" y="6" width="130" height="30" rx="6" fill="#263c4e" stroke="#88a4b6" stroke-width="3"/><rect id="rod" x="-30" y="17" width="30" height="7" rx="3" fill="#dce5ed"/><rect x="120" y="1" width="14" height="40" fill="#728b9c"/></g><text x="28" y="224" font-size="10" fill="#92abc0">VISUAL TRAINING DEMO — NOT CONNECTED TO PLC</text></svg>
<details class="peDetails" open>
  <summary>📡 PE1 — Photoeye / sensor diagnostics</summary>
  <div>
    <p class="footNote" style="margin:0 0 8px">Overhead <b>diffuse-reflective photoelectric sensor</b>. In this demo the reflected-light target drives a 24 VDC, 3-wire PNP normally-open output connected to a compatible sinking PLC input.</p>
    <div class="peMeta" aria-live="off">
      <div><small>Product at beam</small><strong id="pe1Target">NO</strong></div>
      <div><small>Sensor output (black)</small><strong id="pe1Output">OFF</strong></div>
      <div><small>PLC DI0</small><strong id="pe1Input">OFF</strong></div>
      <div><small>Sensor OUT LED</small><strong id="pe1Led">OFF</strong></div>
      <div><small>Output type</small><strong>PNP / NO</strong></div>
      <div><small>Supply</small><strong>24 VDC</strong></div>
    </div>
    <svg class="peWire" viewBox="0 0 560 132" role="img" aria-label="Illustrative PE1 three-wire PNP sensor to PLC digital input wiring">
      <rect x="175" y="23" width="160" height="95" rx="7" fill="#19364a" stroke="#6494ab" stroke-width="2"/>
      <rect x="402" y="42" width="144" height="76" rx="7" fill="#172e41" stroke="#658ca7" stroke-width="2"/>
      <path d="M70 40H175" stroke="#9f6e40" stroke-width="4"/>
      <path d="M70 100H175" stroke="#65b7ee" stroke-width="4"/>
      <path d="M335 71H402" stroke="#e6ecf5" stroke-width="4"/>
      <path d="M469 118V125H70V100" stroke="#65b7ee" stroke-width="3" fill="none"/>
      <g font-size="12" fill="#e2f0fa" font-family="Arial">
        <text x="9" y="34">+24V</text><text x="11" y="95">0V</text>
        <text x="195" y="44" font-weight="bold">PE1 PHOTOEYE</text>
        <text x="195" y="63">3-wire PNP</text><text x="195" y="81">Black: output</text>
        <text x="195" y="102">Brown: +24 / Blue: 0V</text>
        <text x="422" y="60" font-weight="bold">PLC INPUT</text>
        <text x="422" y="77">DI0 / sinking</text>
        <text x="422" y="103">COM → 0V</text>
      </g>
      <circle cx="71" cy="40" r="4" fill="#bc8955"/><circle cx="71" cy="100" r="4" fill="#65b7ee"/>
    </svg>
    <div class="peFacts">
      <div><b>Normal:</b> product crosses PE1 → OUT LED ON → black wire switches high → PLC input ON.</div>
      <div><b>Injected fault:</b> select “Photoeye fails to detect” to watch the product pass while the PLC input remains OFF; the feed sequence times out.</div>
    </div>
    <div class="peNote">Virtual circuit only. An actual sensor may be light-on/dark-on or PNP/NPN; confirm the manufacturer's pinout, sensing mode, mounting distance, and input module wiring. A real machine must use its approved safeguards.</div>
  </div>
</details>
<div class="seqSteps" id="stepList"></div><div class="faultRow"><label for="faultChoice" class="footNote">Inject fault:</label><select id="faultChoice"><option value="none">No injected fault</option><option value="sensor">Photoeye fails to detect</option><option value="sensorStuck">Photoeye output stuck ON</option><option value="extend">Cylinder fails to extend</option></select><button class="helpbtn" id="clearFault">Clear fault selection</button></div><div class="footNote">START runs an abbreviated training sequence; STOP pauses it; RESET clears its simulated alarm. No real equipment is connected.</div></div><div class="subpanel"><h3>Studio 5000-style sequence view</h3><div class="rung" id="rung1">EQU Step 10       XIC Safety_OK<br>----------------( Conveyor_RunCmd )</div><div class="rung" id="rung2">EQU Step 10  XIC PE1_Detected<br>---------------- MOV 20 Step</div><div class="rung" id="rung3">XIC Dwell_Timer.DN<br>---------------- MOV 50 Step</div><div class="subpanel" style="margin:13px 0 0"><h3>Event history</h3><div id="eventHistory" class="event">Trainer ready. Press START.</div></div></div></div><div><div class="subpanel"><h3>Live PLC-style tags</h3><div class="taggrid" id="taggrid"></div></div><div class="subpanel"><h3>Active motion step</h3><div class="stat" style="margin-bottom:10px"><small>Sequence state</small><strong id="motionStep">IDLE</strong></div><div class="progress"><span id="stepProgress" style="width:0%"></span></div><p class="footNote">This is a simplified sequence demonstration, not validated Studio 5000 code.</p></div><div class="subpanel"><h3>Quick diagnostics</h3><p class="footNote">To investigate a station fault, check sensor status, permissives, feedback, and simulated timeouts. Real-world fault procedures depend on the machine.</p><button class="helpbtn" data-go="PLC Troubleshooting">OPEN PLC TROUBLESHOOTING</button></div></div></div>`}
function legacyModuleHTML() { const section = modules[state.section]; const descriptions = { electrical: 'Calculators, NEC navigation, motor diagrams, wiring references and electrical fault-finding.', plc: 'Ladder logic training, timers, counters, communications, and maintenance diagnostics.', vfd: 'PowerFlex fault references, drive configuration, and motor troubleshooting.', servo: 'Kinetix diagnostics, servo position training, encoders, brakes, and motion control.', maintenance: 'Mechanical troubleshooting, pneumatic systems, and industrial maintenance reference.', reference: 'Electrical symbols, practical schematic reading and code reference navigation.' }; const icons = { electrical: '⚡', plc: '▤', vfd: '◉', servo: '◎', maintenance: '⚙', reference: '▣' }; return `<div class="cards"><div class="stat"><small>Section</small><strong>${state.section.toUpperCase()}</strong></div><div class="stat"><small>Selected tool</small><strong style="font-size:15px">${state.tool}</strong></div><div class="stat"><small>Status</small><strong class="amber">UI DEMO</strong></div></div><div class="twoCol"><div class="subpanel"><h3>${section.title} / Tool Preview</h3><div class="placeholderGraphic"><svg viewBox="0 0 160 140" fill="none" stroke="#8ebce8" stroke-width="3"><rect x="21" y="22" width="118" height="97" rx="10" stroke="#6a91af"/><rect x="34" y="38" width="92" height="46" rx="5" fill="#254766"/><path d="M45 69h17l10-20 19 26 9-12h16"/><circle cx="50" cy="101" r="5" fill="#50d588" stroke="none"/><circle cx="72" cy="101" r="5" fill="#f4bf54" stroke="none"/><circle cx="94" cy="101" r="5" fill="#9ac1de" stroke="none"/></svg></div><p class="footNote">${descriptions[state.section]}</p><p class="footNote">This is a navigation and design prototype. The existing V1 module for <b>${state.tool}</b> is not imported yet.</p></div><div class="subpanel"><h3>Available V2 destinations</h3><div class="moduleTiles">${section.tools.filter(x => x !== state.tool).slice(0, 4).map(x => `<button class="moduleTile" data-go="${x}"><b>${x}</b><span>OPEN SECTION PREVIEW ↗</span></button>`).join('')}</div><p class="footNote">V2 can use the current code modules after we map their actual functions and styles.</p></div></div>` }
/* ==========================================
   MTT V2 — MODERN MODULE DASHBOARDS
   ========================================== */

function moduleHTML() {

  if (state.tool !== 'Dashboard') {
    return legacyModuleHTML();
  }

  const section = modules[state.section];

  const descriptions = {
    electrical:
      'Industrial electrical calculations, wiring diagrams, troubleshooting and interactive circuit training.',

    plc:
      'PLC programming, ladder logic, timers, counters and sequential machine training.',

    vfd:
      'Variable frequency drive diagnostics, fault references and motor calculations.',

    servo:
      'Servo positioning, motion programming, feedback systems and drive diagnostics.',

    maintenance:
      'Practical industrial equipment troubleshooting, mechanical systems, pneumatics and safety.',

    robotics:
      'Industrial robotics, motion control and interactive robot training.',

    reference:
      'Electrical code navigation, schematic reading, industrial symbols and field references.'
  };

  const toolDescriptions = {

    'Electrical Calculators':
      'Ohm’s Law, motor current, power, voltage drop and electrical calculations.',

    'Motor Wiring Diagrams':
      'Explore motor connections and industrial motor wiring.',

    'Industrial Control Diagrams':
      'Study industrial control circuits and wiring arrangements.',

    'Conduit & Wire Sizing':
      'Conduit bending calculations and conductor ampacity references.',

    'NEC Code Reference':
      'Navigate electrical code articles and installation references.',

    'Electrical Troubleshooting':
      'Investigate common industrial electrical problems.',

    'Advanced Electrical Diagnostics':
      'Analyze electrical measurements and equipment faults.',

    'Electrical Troubleshooting Simulator':
      'Practice electrical fault-finding in simulated circuits.',

    'Industrial Wiring Lab':
      'Build, wire and test virtual electrical control circuits.',

    'PowerFlex Fault Library':
      'Search Allen-Bradley PowerFlex drive fault codes.',

    'Drive Diagnostics':
      'Follow structured drive troubleshooting procedures.',

    'Motor & VFD Calculators':
      'Calculate motor speed, frequency and related values.',

    'Drive Wiring Diagrams':
      'Explore drive power and control wiring.',

    'Servo Position Simulator':
      'Practice simulated servo positioning and fault recovery.',

    'Kinetix Fault Finder':
      'Explore Kinetix servo drive faults.',

    'Feedback & Encoders':
      'Explore encoder signals and position feedback.',

    'Holding Brakes':
      'Understand servo holding brake operation.',

    'Motion Programming':
      'Explore industrial motion control concepts.',

    'Equipment Troubleshooting':
      'Investigate common industrial equipment failures.',

    'Mechanical Reference':
      'Gearboxes, bearings, belts, chains and couplings.',

    'Pneumatics':
      'Explore cylinder operation, valves and pneumatic force.',

    'Safety & LOTO':
      'Review industrial safety and energy isolation principles.',

    'NEC Code Index':
      'Navigate electrical code reference articles.',

    'Electrical Symbols':
      'Identify common electrical schematic symbols.',

    'Wiring Color Codes':
      'Explore industrial conductor identification.',

    'Schematic Reading':
      'Develop practical electrical diagram reading skills.',

    'Field Notes':
      'Organize maintenance observations and technical notes.'
  };

  const tools = section.tools.filter(
    tool => tool !== 'Dashboard'
  );

  const escapeHTML = value => String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

  return `
        <div class="mttDashboard">

            <section class="mttDashHero">

                <div class="mttDashEyebrow">
                    MTT V2 / INDUSTRIAL WORKSPACE
                </div>

                <h2>${escapeHTML(section.title)}</h2>

                <p>
                    ${descriptions[state.section] || ''}
                </p>

                <div class="mttDashStats">

                    <div class="mttDashStat">
                        <small>TOOLS LISTED</small>
                        <strong>${tools.length}</strong>
                    </div>

                    <div class="mttDashStat">
                        <small>OPERATING MODE</small>
                        <strong>OFFLINE</strong>
                    </div>

                    <div class="mttDashStat">
                        <small>APPLICATION</small>
                        <strong>MTT V2</strong>
                    </div>

                </div>

            </section>

            <h3 class="mttDashHeading">
                AVAILABLE TOOLS
            </h3>

            <div class="mttDashGrid">

                ${tools.map((tool, index) => `

                    <button
                        type="button"
                        class="mttDashTool"
                        data-go="${escapeHTML(tool)}"
                    >

                        <span class="mttDashIndex">
                            TOOL ${String(index + 1).padStart(2, '0')}
                        </span>

                        <strong>
                            ${escapeHTML(tool)}
                        </strong>

                        <span class="mttDashDescription">
                            ${toolDescriptions[tool] ||
    'Open this tool to explore its contents.'}
                        </span>

                        <span class="mttDashLink">
                            OPEN TOOL &rarr;
                        </span>

                    </button>

                `).join('')}

            </div>

            <div class="mttDashNotice">
                TRAINING & TECHNICAL REFERENCE —
                NOT CONNECTED TO PHYSICAL EQUIPMENT
            </div>

        </div>
    `;
}
function renderLive() {
  const active = state.section === 'plc' && state.tool === 'Sequential Logic Simulator';
  $('cmdStart').disabled = !active || state.run || !!state.alarm;
  $('cmdStop').disabled = !active || !state.run;
  $('cmdReset').disabled = !active || (!state.alarm && state.step === 0 && !state.run);
  $('runLamp').classList.toggle('green', active && state.run);
  $('faultLamp').classList.toggle('red', active && !!state.alarm);
  $('sysMsg').textContent = !active ? (state.section === 'robotics' ? 'ROBOT TRAINING — USE IN-PANEL CONTROLS' : 'OPEN PLC SEQUENCE TO USE DEMO CONTROLS') : state.alarm ? state.alarm : state.run ? 'SIMULATION RUNNING — STEP ' + state.step : state.step === 0 ? 'TRAINING READY — PRESS START' : 'SIMULATION STOPPED';
  $('sysMsg').classList.toggle('fault', !!state.alarm);
  if (!active) return;
  const pe = pe1Read();
  $('liveStep').textContent = state.step + ' — ' + steps[state.step][0];
  $('liveCycles').textContent = String(state.cycles);
  $('liveStatus').textContent = state.alarm ? 'FAULT' : state.run ? 'RUNNING' : state.step === 0 ? 'READY' : 'STOPPED';
  $('liveStatus').className = state.alarm ? 'amber' : 'green';
  $('motionStep').textContent = steps[state.step][0];
  $('stepProgress').style.width = Math.min(100, state.stepAge / 1.6 * 100).toFixed(0) + '%';
  $('faultChoice').value = state.fault;
  $('stepList').innerHTML = steps.map((step, i) => `<div class="step ${i === state.step ? 'active' : ''}">${i * 10} ${step[0]}</div>`).join('');
  $('rung1').classList.toggle('live', state.run && [1, 6].includes(state.step));
  $('rung2').classList.toggle('live', pe.input && state.step === 1);
  $('rung3').classList.toggle('live', state.run && state.step === 4);
  const tags = [
    ['PE1_Detected', pe.input],
    ['PE1_ObjectInBeam', pe.objectInBeam],
    ['PE1_Output', pe.output],
    ['PLC_DI0', pe.input],
    ['Conveyor_Run', state.run && [1, 6].includes(state.step)],
    ['Motor_Stopped', !state.run || ![1, 6].includes(state.step)],
    ['Cyl_Extended', state.step === 4 || state.step === 5],
    ['Cyl_Retracted', state.step !== 4 && state.step !== 5],
    ['Dwell_Timer.DN', state.step === 5 || state.step === 6],
    ['Safety_OK', true],
    ['Fault_Alarm', !!state.alarm]
  ];
  $('taggrid').innerHTML = tags.map(([key, value]) => `<div class="tag"><span class="tagName">${key}</span><strong class="${value ? 'yes' : ''}">${value ? 'ON' : 'OFF'}</strong></div>`).join('');
  $('eventHistory').textContent = state.alarm ? state.alarm + '\nCorrect the injected condition and RESET.' : state.run ? 'STEP ' + state.step + ': ' + steps[state.step][1] + '\nCycle count: ' + state.cycles : 'Trainer ' + (state.step === 0 ? 'ready' : 'paused') + '.';
  $('package').setAttribute('transform', 'translate(' + pe1PackageOffset() + ' 0)');
  $('package').setAttribute('opacity', state.step === 0 ? '0' : '1');
  $('beam').setAttribute('stroke', pe.objectInBeam ? '#ffbe55' : '#50d588');
  $('pe1BodyLed').setAttribute('fill', pe.output ? '#5dff97' : '#63758c');
  $('rod').setAttribute('width', state.step >= 4 && state.step <= 5 ? '86' : '30');
  $('beltMotion').setAttribute('opacity', state.run && [1, 6].includes(state.step) ? '1' : '.18');
  $('pe1Target').textContent = pe.objectInBeam ? 'YES' : 'NO';
  $('pe1Output').textContent = pe.output ? 'ON · +24V' : 'OFF · LOW';
  $('pe1Input').textContent = pe.input ? 'ON' : 'OFF';
  $('pe1Led').textContent = pe.output ? 'GREEN / ON' : 'OFF';
  for (const id of ['pe1Output', 'pe1Input', 'pe1Led']) $('' + id).classList.toggle('signalOn', pe.output);
  $('pe1Output').classList.toggle('signalFault', pe.objectInBeam && !pe.output);
}
function chooseSection(section) { state.section = section; state.tool = modules[section].tools[0]; $('searchTools').value = ''; renderAll() }
function chooseTool(tool) { state.tool = tool; renderAll() }
document.addEventListener('click', ev => { const nav = ev.target.closest('[data-section]'); if (nav) { chooseSection(nav.dataset.section); return; } const tool = ev.target.closest('[data-tool]'); if (tool) { chooseTool(tool.dataset.tool); return; } const jump = ev.target.closest('[data-go]'); if (jump) { chooseTool(jump.dataset.go); return; } if (ev.target.id === 'clearFault') { state.fault = 'none'; renderLive() } });
$('searchTools').addEventListener('input', renderSidebar);
$('mainContent').addEventListener('change', ev => { if (ev.target.id === 'faultChoice') { state.fault = ev.target.value; renderLive() } });
$('cmdStart').addEventListener('click', () => { if (state.run || state.alarm) return; state.run = true; state.step = 1; state.stepAge = 0; renderLive() });
$('cmdStop').addEventListener('click', () => { if (!state.run) return; state.run = false; renderLive() });
$('cmdReset').addEventListener('click', () => { state.step = 0; state.stepAge = 0; state.run = false; state.alarm = ''; state.fault = 'none'; state.peHold = false; renderLive() });
setInterval(() => {
  if (!state.run || state.alarm || state.section !== 'plc' || state.tool !== 'Sequential Logic Simulator') return;
  state.stepAge += .1;
  const pe = pe1Read();
  if (state.step === 1) {
    if (pe.input) { state.step = 2; state.stepAge = 0; }
    else if (state.stepAge >= 3.2) demoAlarm('ALM-100 · PE1 failed to detect the product');
  } else if (state.step === 6) {
    // Require product to leave PE1; stuck-ON output causes a discharge timeout.
    if (!pe.input && state.stepAge >= .5) { state.cycles++; state.step = 1; state.stepAge = 0; state.peHold = false; }
    else if (state.stepAge >= 3.2) demoAlarm('ALM-102 · PE1 signal did not clear');
  } else if (state.stepAge >= 1.6) {
    if (state.step === 3 && state.fault === 'extend') demoAlarm('ALM-101 · Cylinder extension timeout');
    else { state.step++; state.stepAge = 0; }
  }
  renderLive();
}, 100);
renderAll();

