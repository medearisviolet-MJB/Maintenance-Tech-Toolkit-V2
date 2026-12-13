/*
 * MTT V2 - ROBOTICS TRAINING
 * Local browser-only robot/PLC simulation.
 * No hardware connections.
 */
(function () {
  'use strict';

  const names = [
    'J1 BASE',
    'J2 SHOULDER',
    'J3 ELBOW',
    'J4 WRIST ROLL',
    'J5 WRIST BEND',
    'J6 TOOL ROLL'
  ];

  // 2D robot geometry
  const bounds = [
    [-170, 170],
    [-125, 125],
    [-150, 150],
    [-180, 180],
    [-180, 180],
    [-180, 180]
  ];

  const base = { x: 270, y: 248 };
  const links = { upper: 94, forearm: 88, tool: 45 };

  const presets = {
    home: [0, -30, 50, 0, 10, 0],
    pick: [0, 36, 77, 0, 67, 0],
    place: [0, -40, -71, 0, -69, 0]
  };

  const armFaults = {
    none: 'No injected fault',
    safety: 'Safety circuit / STO not ready',
    encoder: 'Joint encoder feedback lost',
    binding: 'Mechanical binding / following error',
    comm: 'Robot-controller communication fault',
    grip: 'Gripper feedback fails at PICK'
  };

  const initialPose = presets.home.slice();

  const arm = {
    cmd: initialPose.slice(),
    actual: initialPose.slice(),
    target: initialPose.slice(),
    moving: false,
    alarm: '',
    fault: 'none',
    status: 'READY',
    targetName: 'HOME',
    speed: 65,
    errorAge: 0,
    gripped: false,
    partLocation: 'source',
    cycles: 0,
    log: [
      'Robot trainer ready. Press PICK, then PLACE for one training cycle.'
    ]
  };

  let armClock = null;
  let armLast = 0;
  let armRoot = null;

  const hsFaults = {
    none: 'No injected fault',
    notready: 'Robot ready feedback missing',
    request: 'Start request signal does not arrive',
    complete: 'Cycle complete feedback missing',
    safety: 'Robot safety circuit open'
  };

  const hs = {
    phase: 'IDLE',
    elapsed: 0,
    ready: true,
    request: false,
    busy: false,
    complete: false,
    ack: false,
    fault: 'none',
    alarm: '',
    cycles: 0,
    log: ['Handshake ready. Issue a PLC start request.']
  };

  let hsClock = null;
  let hsRoot = null;

  // Robot troubleshooting reference

  const problems = {
    enable: {
      title: 'Robot will not enable / servo power OFF',
      checks: [
        'Record the controller alarm text and active error code before clearing it.',
        'Identify whether the cause is robot safety, servo amplifier, controller, or user logic.',
        'Review the approved E-stop, guard, enabling-device, and STO status.',
        'Check controller mode and servo-ready/enable conditions in the manufacturer manual.',
        'Check the correct controller and axis configuration before authorized recovery.'
      ]
    },
    noCycle: {
      title: 'Robot will not start automatic cycle',
      checks: [
        'Check PLC request, Robot_Ready, Robot_Busy, and cycle-complete handshake signals.',
        'Confirm correct operating mode, program selection, and auto-start permissives.',
        'Determine whether the previous cycle-complete acknowledgement remains latched.',
        'Check safety and cell interlocks without bypassing them.',
        'Trace the first false PLC-to-robot permission using the approved schematics.'
      ]
    },
    position: {
      title: 'Robot position / following error fault',
      checks: [
        'Record exact fault, robot model, axis number, and motion step.',
        'Review commanded versus actual joint position and axis torque/load diagnostics.',
        'Inspect the robot path for obstruction, load changes, or tooling interference.',
        'Follow lockout and stored-energy procedures before mechanical inspection.',
        'Use OEM-approved recovery and mastering procedures; do not randomly change encoder offsets.'
      ]
    },
    io: {
      title: 'End effector / gripper does not respond',
      checks: [
        'Verify output command and I/O mapping on the PLC and robot.',
        'Check gripper power or air supply, valve status, and applicable feedback sensors.',
        'Verify tooling grip-closed, grip-open, and part-present feedback independently.',
        'Check connectors and wiring using approved electrical safety procedures.',
        'Do not resume automatic movement without confirming the part is secured.'
      ]
    },
    network: {
      title: 'Robot and PLC communication failure',
      checks: [
        'Record device and network diagnostics; identify EtherNet/IP or other fieldbus connection.',
        'Check physical link LEDs, switches, cables, and network interface status.',
        'Verify the correct IP address, subnet, produced/consumed data, and I/O assembly mapping.',
        'Check watchdog/heartbeat and PLC connection fault status.',
        'Avoid changing production addressing or connections without change approval.'
      ]
    }
  };

  // Shared helpers

  const q = id => document.getElementById(id);
  const esc = x => String(x).replace(/[&<>"']/g, c => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[c]);
  const format = n => Number(n).toFixed(1);

  function logTo(target, message) {
    target.log.unshift(message);
    target.log = target.log.slice(0, 5);
  }

  function safetyNote() {
    return `
      <div class="rb-safety">
        ⚠ Browser training simulator only. No real robot or PLC is connected.
        Do not bypass guards, E-stops, STO, enabling devices, or safety-rated
        interlocks. STOP and STO do not isolate hazardous energy. Follow
        approved LOTO, secure suspended loads and control stored electrical,
        mechanical and pneumatic energy before servicing. Virtual stops
        do not model real stopping distances.
      </div>
    `;
  }

  function intro(heading, description) {
    return `
      <div class="rb-intro">
        <strong>${heading}</strong>
        <div>${description}</div>
      </div>
    `;
  }

  // Robot Arm Simulator HTML

  function armHTML() {
    return `
      ${intro(
        '6-axis robot training station',
        'Stylized side-view robot with six joint readouts. J2, J3 and J5 determine the illustrated arm pose; J1, J4 and J6 are displayed as joint values. This is not a 3D robot kinematic model.'
      )}

      <div class="rb-grid">
        <div>
          <div class="rb-panel">
            <h3>Robot Arm • Live Position</h3>

            <svg id="rbArmSvg" class="rb-scene"
                 viewBox="0 0 620 355" role="img"
                 aria-label="Animated stylized articulated robot arm">

              <defs>
                <linearGradient id="rbMetal" x1="0" x2="1" y1="0" y2="1">
                  <stop stop-color="#7799b6"/>
                  <stop offset="1" stop-color="#274968"/>
                </linearGradient>
              </defs>

              <path d="M26 305H593"
                    stroke="#7796ae" stroke-width="3"/>
              <path d="M26 305H593"
                    stroke="#49647a" stroke-width="19"
                    stroke-dasharray="15 9" opacity=".25"/>

              <!-- Robot base -->
              <rect x="208" y="281" width="124" height="26"
                    rx="4" fill="#405a73"
                    stroke="#9bb5cc" stroke-width="2"/>
              <rect x="231" y="256" width="79" height="31"
                    rx="5" fill="#234767"
                    stroke="#81b6df" stroke-width="2"/>
              <ellipse cx="270" cy="252" rx="31" ry="12"
                       fill="#2e5e80" stroke="#93c7ea"
                       stroke-width="2"/>

              <!-- Upper arm -->
              <path id="rbLink1" d="M270 248L270 135"
                    fill="none" stroke="#2e597b"
                    stroke-linecap="round" stroke-width="36"/>
              <path id="rbLink1Core" d="M270 248L270 135"
                    fill="none" stroke="url(#rbMetal)"
                    stroke-linecap="round" stroke-width="20"/>

              <!-- Forearm -->
              <path id="rbLink2" d="M270 135L390 90"
                    fill="none" stroke="#2a567b"
                    stroke-linecap="round" stroke-width="29"/>
              <path id="rbLink2Core" d="M270 135L390 90"
                    fill="none" stroke="url(#rbMetal)"
                    stroke-linecap="round" stroke-width="14"/>

              <!-- Wrist -->
              <path id="rbLink3" d="M390 90L430 125"
                    fill="none" stroke="#4a7796"
                    stroke-linecap="round" stroke-width="18"/>

              <!-- Joint housings -->
              <circle cx="270" cy="248" r="22"
                      fill="#1f5276" stroke="#9dcdf1"
                      stroke-width="4"/>
              <circle id="rbElbow" cx="270" cy="135" r="20"
                      fill="#214e70" stroke="#9cc9e9"
                      stroke-width="4"/>
              <circle id="rbWrist" cx="390" cy="90" r="15"
                      fill="#316489" stroke="#a7d5f3"
                      stroke-width="3"/>

              <!-- Gripper -->
              <g id="rbGripper" transform="translate(430 125)">
                <rect x="-3" y="-11" width="27" height="22"
                      rx="4" fill="#2c6178"
                      stroke="#b5e0fa" stroke-width="2"/>
                <path d="M24 -13L39 -13M24 13L39 13"
                      fill="none" stroke="#c5dfee"
                      stroke-width="5"/>
                <circle cx="13" cy="0" r="3" fill="#55d78d"/>
              </g>

              <circle id="rbTip" cx="430" cy="125" r="6"
                      fill="#6af4a2" stroke="#c6ffe1"
                      stroke-width="2"/>

              <g fill="#bdd9ec" font-family="Segoe UI,Arial"
                 font-size="12">
                <text x="22" y="29">ROBOT-01 / TEACHING CELL</text>
                <text x="22" y="47">2D POSE PROJECTION</text>
                <text x="22" y="331">
                  AXIS LIMITS / CONTROL STATES ARE SIMULATED
                </text>
                <text x="479" y="29">J1 • J4 • J6</text>
                <text x="479" y="47">ANGLE READOUTS</text>
              </g>

              <!-- Workpiece -->
              <g id="rbPart" transform="translate(450 268)">
                <rect x="-19" y="-19" width="38" height="38"
                      rx="4" fill="#b8873f"
                      stroke="#ebc88c" stroke-width="3"/>
                <path d="M-19 0H19"
                      stroke="#f4d18e" stroke-width="2"/>
              </g>

              <g fill="#aed0e9" font-size="11">
                <text x="450" y="307" text-anchor="middle">
                  PICK / PLACE PART
                </text>
              </g>
            </svg>

            <div class="rb-readouts">
              <div class="rb-readout">
                <small>Axis status</small>
                <strong id="rbArmStatus" class="good">READY</strong>
              </div>
              <div class="rb-readout">
                <small>Maximum following error</small>
                <strong id="rbArmError">0.0°</strong>
              </div>
              <div class="rb-readout">
                <small>Cycles complete</small>
                <strong id="rbArmCycles">0</strong>
              </div>
            </div>

            <div class="rb-controls">
              <button class="rb-btn green" data-rb-pose="home">HOME</button>
              <button class="rb-btn" data-rb-pose="pick">PICK</button>
              <button class="rb-btn" data-rb-pose="place">PLACE</button>
              <button class="rb-btn red" data-rb-arm="stop">STOP</button>
              <button class="rb-btn amber" data-rb-arm="reset">RESET</button>
            </div>

            <div class="rb-note" id="rbArmMessage">
              Ready for a commanded pose.
            </div>
          </div>

          <div class="rb-panel">
            <h3>Fault Injection & Motion Settings</h3>
            <label class="rb-inline-label" for="rbArmFault">
              Simulated failure
            </label>
            <select id="rbArmFault" class="rb-input">
              ${Object.entries(armFaults).map(([key, value]) =>
                `<option value="${key}">${value}</option>`
              ).join('')}
            </select>

            <label class="rb-inline-label" for="rbArmSpeed">
              Maximum joint speed:
              <output id="rbArmSpeedOut">65</output> °/s
            </label>
            <input id="rbArmSpeed" type="range"
                   min="10" max="90" value="65"
                   style="width:100%;accent-color:#63b1ef">

            <div class="rb-fault" id="rbArmAlarm" hidden>
              No fault
            </div>
            ${safetyNote()}
          </div>
        </div>

        <div>
          <div class="rb-panel">
            <h3>Joint Commands • J1–J6</h3>
            <div class="rb-joints">
              ${names.map((name, i) => `
                <div class="rb-joint">
                  <label for="rbJoint${i}">
                    <b>${name}</b>
                    <output id="rbJOut${i}">
                      ${format(initialPose[i])}°
                    </output>
                  </label>

                  <input id="rbJoint${i}" type="range"
                         data-rb-joint="${i}"
                         min="${bounds[i][0]}"
                         max="${bounds[i][1]}"
                         value="${initialPose[i]}" step="1">

                  <div class="rb-jog">
                    <button data-rb-jog="${i},-5"
                            aria-label="Jog ${name} negative five degrees">
                      −5°
                    </button>
                    <button data-rb-jog="${i},5"
                            aria-label="Jog ${name} positive five degrees">
                      +5°
                    </button>
                  </div>
                </div>
              `).join('')}
            </div>

            <div class="rb-controls">
              <button class="rb-btn green" data-rb-arm="move">
                MOVE TO SETPOINT
              </button>
            </div>

            <p class="rb-note">
              The sliders set commanded joint angles; press MOVE to
              run a simulated motion. Joint ramps are independent,
              not coordinated robot motion. No path planning, collision
              detection or hardware control is provided. A new virtual
              part is supplied on the next PICK after PLACE.
            </p>
          </div>

          <div class="rb-panel">
            <h3>Command / Actual Joint Feedback</h3>
            <div class="rb-signal-grid" id="rbJointReadouts"></div>
            <h3 style="margin-top:15px">Event History</h3>
            <div class="rb-log" id="rbArmLog">Robot trainer ready.</div>
          </div>
        </div>
      </div>
    `;
  }

  // Robot motion engine

  function armMessage(msg) {
    logTo(arm, msg);
    armRender();
  }

  function armEndClock() {
    clearInterval(armClock);
    armClock = null;
  }

  function armSyncSliders() {
    names.forEach((_, i) => {
      const input = q('rbJoint' + i);
      if (input) input.value = Math.round(arm.target[i]);
    });
  }

  function armFaultTrip(msg) {
    arm.alarm = msg;
    arm.moving = false;
    arm.status = 'FAULT';
    armEndClock();
    logTo(arm, 'FAULT: ' + msg);
    armRender();
  }

  function armArrive() {
    arm.actual = arm.target.slice();
    arm.cmd = arm.target.slice();
    arm.moving = false;
    arm.status = 'IN POSITION';
    armEndClock();

    if (arm.targetName === 'PICK' && !arm.gripped) {
      if (arm.fault === 'grip') {
        armFaultTrip('Gripper closed feedback not received');
        return;
      }
      arm.gripped = true;
      arm.partLocation = 'held';
    } else if (arm.targetName === 'PLACE' && arm.gripped) {
      arm.cycles++;
      arm.gripped = false;
      arm.partLocation = 'place';
    }

    logTo(arm, arm.targetName + ' reached • gripper ' +
      (arm.gripped ? 'CLOSED' : 'OPEN'));
    armRender();
  }

  function armMove(goal, label) {
    if (arm.alarm) {
      armMessage('RESET the simulated fault before requesting motion.');
      return;
    }

    if (arm.moving) {
      armMessage('A motion is already active. Press STOP first.');
      return;
    }

    if (arm.fault === 'safety') {
      armFaultTrip('Safety circuit / STO not ready');
      return;
    }

    if (arm.fault === 'comm') {
      armFaultTrip('Robot controller communication fault');
      return;
    }

    if (arm.fault === 'encoder') {
      armFaultTrip('Joint encoder feedback missing');
      return;
    }

    if (label === 'PICK' && arm.gripped) {
      armMessage('Part already held. Move to PLACE first.');
      return;
    }

    if (label === 'PICK' && arm.partLocation === 'place') {
      arm.partLocation = 'source';
    }

    arm.target = goal.map((x, i) =>
      Math.max(bounds[i][0], Math.min(bounds[i][1], x))
    );
    arm.targetName = label;
    arm.errorAge = 0;
    armSyncSliders();

    if (arm.target.every((v, i) =>
      Math.abs(v - arm.actual[i]) < .4)) {
      armArrive();
      return;
    }

    arm.moving = true;
    arm.status = 'MOVING';
    armMessage('Moving toward ' + label + ' pose');

    if (armClock === null) {
      armLast = performance.now();
      armClock = setInterval(armTick, 50);
    }
  }

  function armTick() {
    if (q('rbArmTrainer') !== armRoot || !armRoot) {
      armEndClock();
      arm.moving = false;
      arm.cmd = arm.actual.slice();
      arm.target = arm.actual.slice();
      if (!arm.alarm) arm.status = 'STOPPED';
      return;
    }

    const now = performance.now();
    const dt = Math.min(.1, Math.max(0, (now - armLast) / 1000));
    armLast = now;

    if (!arm.moving) {
      armEndClock();
      return;
    }

    let biggest = 0;

    for (let i = 0; i < 6; i++) {
      const delta = arm.target[i] - arm.cmd[i];
      arm.cmd[i] += Math.sign(delta) *
        Math.min(Math.abs(delta), arm.speed * dt);

      const speed = arm.fault === 'binding'
        ? arm.speed * .12
        : arm.speed * 1.45;

      const actualDelta = arm.cmd[i] - arm.actual[i];
      arm.actual[i] += Math.sign(actualDelta) *
        Math.min(Math.abs(actualDelta), speed * dt);

      biggest = Math.max(biggest,
        Math.abs(arm.cmd[i] - arm.actual[i]));
    }

    arm.errorAge = biggest > 11 ? arm.errorAge + dt : 0;

    if (arm.errorAge > .45) {
      armFaultTrip('Following error exceeded the training threshold');
      return;
    }

    if (arm.target.every((v, i) =>
      Math.abs(v - arm.actual[i]) < .4)) {
      armArrive();
      return;
    }

    armRender();
  }

  function armStop() {
    armEndClock();
    arm.moving = false;
    arm.cmd = arm.actual.slice();
    arm.target = arm.actual.slice();
    arm.status = arm.alarm ? 'FAULT' : 'STOPPED';
    armSyncSliders();
    armMessage('STOP: simulated motion halted. Joint position retained.');
  }

  function armReset() {
    armEndClock();
    arm.moving = false;
    arm.alarm = '';
    arm.fault = 'none';
    arm.errorAge = 0;
    arm.cmd = arm.actual.slice();
    arm.target = arm.actual.slice();
    arm.status = 'READY';
    armSyncSliders();

    const f = q('rbArmFault');
    if (f) f.value = 'none';

    armMessage(
      'Training reset. Injected fault cleared; actual position and part retained. No automatic homing.'
    );
  }

  // Forward kinematics for 2D projection

  function armGeometry(pose) {
    const r = Math.PI / 180;
    const b = base;
    const a1 = pose[1] * r;
    const a2 = (pose[1] + pose[2]) * r;
    const a3 = (pose[1] + pose[2] + pose[4]) * r;

    const point = (p, a, len) => ({
      x: p.x + Math.sin(a) * len,
      y: p.y - Math.cos(a) * len
    });

    const e = point(b, a1, links.upper);
    const w = point(e, a2, links.forearm);
    const t = point(w, a3, links.tool);

    return {
      b, e, w, t, a3,
      grip: point(t, a3, 31)
    };
  }

  function armRender() {
    const root = q('rbArmTrainer');
    if (!root) return;

    q('rbArmStatus').textContent = arm.status;
    q('rbArmStatus').className = arm.alarm
      ? 'bad' : arm.moving ? 'warn' : 'good';

    q('rbArmError').textContent = format(
      Math.max(...arm.cmd.map((n, i) =>
        Math.abs(n - arm.actual[i])))
    ) + '°';

    q('rbArmCycles').textContent = arm.cycles;
    q('rbArmMessage').textContent = arm.log[0];
    q('rbArmLog').textContent = arm.log.join('\n');
    q('rbArmAlarm').hidden = !arm.alarm;
    q('rbArmAlarm').textContent = arm.alarm
      ? 'ALARM: ' + arm.alarm : '';

    names.forEach((name, i) => {
      const output = q('rbJOut' + i);
      const input = q('rbJoint' + i);
      if (output && input) {
        output.textContent = format(input.value) + '°';
      }
    });

    q('rbJointReadouts').innerHTML = names.map((name, i) => `
      <div class="rb-signal">
        <span>
          ${esc(name)}<br>
          <small>CMD ${format(arm.cmd[i])}°</small>
        </span>
        <strong class="${Math.abs(arm.cmd[i] - arm.actual[i]) > 10 ? '' : 'on'}">
          ACT ${format(arm.actual[i])}°
        </strong>
      </div>
    `).join('');

    // Side-view projection
    const { b, e, w, t, a3, grip } = armGeometry(arm.actual);
    const d = (p1, p2) =>
      `M${format(p1.x)} ${format(p1.y)}L${format(p2.x)} ${format(p2.y)}`;

    q('rbLink1').setAttribute('d', d(b, e));
    q('rbLink1Core').setAttribute('d', d(b, e));
    q('rbLink2').setAttribute('d', d(e, w));
    q('rbLink2Core').setAttribute('d', d(e, w));
    q('rbLink3').setAttribute('d', d(w, t));

    q('rbElbow').setAttribute('cx', format(e.x));
    q('rbElbow').setAttribute('cy', format(e.y));
    q('rbWrist').setAttribute('cx', format(w.x));
    q('rbWrist').setAttribute('cy', format(w.y));
    q('rbTip').setAttribute('cx', format(t.x));
    q('rbTip').setAttribute('cy', format(t.y));

    q('rbGripper').setAttribute('transform',
      `translate(${format(t.x)} ${format(t.y)}) rotate(${format((a3 * 180 / Math.PI) - 90)})`
    );

    const part = arm.gripped
      ? grip
      : armGeometry(
          presets[arm.partLocation === 'place' ? 'place' : 'pick']
        ).grip;

    q('rbPart').setAttribute('transform',
      `translate(${format(part.x)} ${format(part.y)})`
    );
  }

  // PLC / Robot Handshake Simulator

  function handshakeHTML() {
    return `
      ${intro(
        'PLC ⇄ Robot Handshake Simulator',
        'Practice a generic discrete-I/O sequence: Robot_Ready → PLC_Start_Request → Robot_Busy → Robot_Cycle_Complete → PLC_Ack. Signal names and timing vary by robot manufacturer and machine program.'
      )}

      <div class="rb-grid">
        <div>
          <div class="rb-panel">
            <h3>PLC to Robot Signal Flow</h3>

            <svg class="rb-scene" viewBox="0 0 620 240"
                 role="img"
                 aria-label="PLC to robot handshake signal flow diagram">

              <rect x="24" y="53" width="190" height="133"
                    rx="10" fill="#244766"
                    stroke="#8dbddf" stroke-width="3"/>
              <rect x="401" y="53" width="190" height="133"
                    rx="10" fill="#244766"
                    stroke="#8dbddf" stroke-width="3"/>

              <g fill="#eff8ff" font-size="18"
                 font-weight="bold" text-anchor="middle">
                <text x="119" y="86">PLC</text>
                <text x="496" y="86">ROBOT</text>
              </g>

              <g fill="#a4c6dd" font-size="12"
                 text-anchor="middle">
                <text x="119" y="107">CELL CONTROLLER</text>
                <text x="496" y="107">ROBOT CONTROLLER</text>
              </g>

              <path d="M214 117H400"
                    stroke="#7ddcf8" stroke-width="5"/>
              <path d="M386 109L402 117L386 125"
                    stroke="#7ddcf8" stroke-width="4" fill="none"/>

              <path d="M400 153H214"
                    stroke="#68edac" stroke-width="5"/>
              <path d="M230 145L214 153L230 161"
                    stroke="#68edac" stroke-width="4" fill="none"/>

              <g fill="#e2f3fb" text-anchor="middle" font-size="11">
                <text x="306" y="106">START REQUEST / ACK</text>
                <text x="307" y="170">READY / BUSY / COMPLETE</text>
                <text x="310" y="28">
                  ETHERNET OR HARDWIRED I/O (CONCEPT)
                </text>
                <text x="310" y="226">
                  NOT A SAFETY-RATED HANDSHAKE
                </text>
              </g>
            </svg>

            <div class="rb-steps" id="rbHsSteps">
              ${['IDLE', 'REQUEST', 'BUSY', 'COMPLETE']
                .map(x => `<div class="rb-step">${x}</div>`)
                .join('')}
            </div>

            <div class="rb-meter">
              <span id="rbHsProgress"></span>
            </div>

            <div class="rb-controls">
              <button class="rb-btn green" data-rb-hs="request">
                ISSUE START REQUEST
              </button>
              <button class="rb-btn" data-rb-hs="ack">
                ACK COMPLETE
              </button>
              <button class="rb-btn amber" data-rb-hs="reset">
                RESET SIM
              </button>
            </div>

            <label for="rbHsFault" class="rb-inline-label">
              Inject handshake fault
            </label>
            <select id="rbHsFault" class="rb-input">
              ${Object.entries(hsFaults).map(([key, value]) =>
                `<option value="${key}">${value}</option>`
              ).join('')}
            </select>

            <div class="rb-fault" id="rbHsAlarm" hidden></div>

            <p class="rb-note">
              In this generic example, the PLC waits for Ready before
              issuing Start Request. Complete stays ON until Ack;
              the counter records acknowledged cycles. Ack clears
              on the next 100 ms training tick. Timing is simulated,
              not a PLC scan. Real handshakes must match the approved
              cell program.
            </p>
          </div>
        </div>

        <div>
          <div class="rb-panel">
            <h3>Live Handshake Tags</h3>
            <div class="rb-signal-grid" id="rbHsSignals"></div>

            <div class="rb-readouts">
              <div class="rb-readout">
                <small>State</small>
                <strong id="rbHsState" class="good">IDLE</strong>
              </div>
              <div class="rb-readout">
                <small>Completed cycles</small>
                <strong id="rbHsCycles">0</strong>
              </div>
              <div class="rb-readout">
                <small>Elapsed</small>
                <strong id="rbHsTime">0.0s</strong>
              </div>
            </div>
          </div>

          <div class="rb-panel">
            <h3>Event History</h3>
            <div class="rb-log" id="rbHsLog">Handshake ready.</div>
          </div>
        </div>
      </div>

      ${safetyNote()}
    `;
  }

  // Handshake engine

  function hsEndClock() {
    clearInterval(hsClock);
    hsClock = null;
  }

  function hsStartClock() {
    if (hsClock === null) {
      hsClock = setInterval(hsTick, 100);
    }
  }

  function hsTrip(msg) {
    hsEndClock();
    hs.phase = 'FAULT';
    hs.alarm = msg;
    hs.ready = false;
    hs.busy = false;
    hs.request = false;
    hs.complete = false;
    hs.ack = false;
    logTo(hs, 'FAULT: ' + msg);
    hsRender();
  }

  function hsReset() {
    hsEndClock();
    hs.phase = 'IDLE';
    hs.elapsed = 0;
    hs.ready = true;
    hs.request = false;
    hs.busy = false;
    hs.complete = false;
    hs.ack = false;
    hs.alarm = '';
    hs.fault = 'none';

    const input = q('rbHsFault');
    if (input) input.value = 'none';

    logTo(hs, 'Simulation reset: injected fault cleared.');
    hsRender();
  }

  function hsRequest() {
    if (hs.phase !== 'IDLE' || hs.ack) {
      logTo(hs, 'Cannot issue START: previous handshake not cleared.');
      hsRender();
      return;
    }

    if (hs.fault === 'safety') {
      hsTrip('Robot safety circuit open');
      return;
    }

    hs.ready = hs.fault !== 'notready';
    hs.request = hs.ready;
    hs.phase = 'REQUEST';
    hs.elapsed = 0;

    logTo(hs, hs.ready
      ? 'PLC_Start_Request ON; waiting for robot response.'
      : 'Waiting for Robot_Ready before asserting Start Request.');

    hsStartClock();
    hsRender();
  }

  function hsAck() {
    if (hs.phase !== 'COMPLETE' || !hs.complete) {
      logTo(hs, 'ACK blocked until Robot_Cycle_Complete is ON.');
      hsRender();
      return;
    }

    hs.ack = true;
    hs.complete = false;
    hs.ready = hs.fault !== 'notready';
    hs.phase = 'IDLE';
    hs.elapsed = 0;
    hs.cycles++;
    hs.request = false;
    hs.busy = false;

    logTo(hs, 'PLC_Ack pulse accepted. Cycle acknowledged; return IDLE.');
    hsStartClock();
    hsRender();
  }

  function hsTick() {
    if (q('rbHandshake') !== hsRoot || !hsRoot) {
      hsEndClock();
      hs.ack = false;

      if (['REQUEST', 'BUSY'].includes(hs.phase)) {
        hsTrip('Simulation view closed; reset required');
      }
      return;
    }

    if (hs.phase === 'IDLE') {
      hs.ack = false;
      hsEndClock();
      hsRender();
      return;
    }

    if (hs.phase === 'COMPLETE' || hs.phase === 'FAULT') {
      hsEndClock();
      return;
    }

    hs.elapsed = Math.round((hs.elapsed + .1) * 10) / 10;

    if (hs.fault === 'safety') {
      hsTrip('Safety circuit opened');
      return;
    }

    if (hs.phase === 'REQUEST') {
      if (hs.fault === 'notready') {
        hs.ready = false;
        hs.request = false;

        if (hs.elapsed >= 3) {
          hsTrip('Robot_Ready never asserted');
          return;
        }
      } else {
        hs.ready = true;

        if (!hs.request) {
          hs.request = true;
          hs.elapsed = 0;
        }

        if (hs.fault === 'request') {
          if (hs.elapsed >= 3) {
            hsTrip('Robot did not receive PLC_Start_Request');
            return;
          }
        } else if (hs.elapsed >= .6) {
          hs.phase = 'BUSY';
          hs.request = false;
          hs.ready = false;
          hs.busy = true;
          hs.elapsed = 0;
          logTo(hs, 'Robot_Busy ON. Robot accepted cycle request.');
        }
      }
    } else if (hs.phase === 'BUSY') {
      if (hs.fault === 'complete') {
        if (hs.elapsed >= 4) {
          hsTrip('Robot_Cycle_Complete feedback timed out');
          return;
        }
      } else if (hs.elapsed >= 2.2) {
        hs.phase = 'COMPLETE';
        hs.busy = false;
        hs.complete = true;
        hs.ready = hs.fault !== 'notready';
        hs.elapsed = 0;
        hsEndClock();
        logTo(hs, 'Robot_Cycle_Complete ON: awaiting PLC_Ack.');
      }
    }

    hsRender();
  }

  function hsRender() {
    if (!q('rbHandshake')) return;

    const t = [
      ['PLC_Start_Request', hs.request],
      ['Robot_Ready', hs.ready],
      ['Robot_Busy', hs.busy],
      ['Robot_Cycle_Complete', hs.complete],
      ['PLC_Ack', hs.ack],
      ['Robot_Safety_OK', hs.fault !== 'safety']
    ];

    q('rbHsSignals').innerHTML = t.map(([name, on]) => `
      <div class="rb-signal">
        <span>${name}</span>
        <strong class="${on ? 'on' : ''}">
          ${on ? 'ON' : 'OFF'}
        </strong>
      </div>
    `).join('');

    q('rbHsState').textContent = hs.phase;
    q('rbHsState').className = hs.alarm
      ? 'bad' : hs.phase === 'BUSY' ? 'warn' : 'good';

    q('rbHsCycles').textContent = hs.cycles;
    q('rbHsTime').textContent = format(hs.elapsed) + 's';
    q('rbHsLog').textContent = hs.log.join('\n');

    q('rbHsProgress').style.width = (
      hs.phase === 'BUSY'
        ? Math.min(100, hs.elapsed / 2.2 * 100)
        : hs.phase === 'COMPLETE'
          ? 100
          : hs.phase === 'REQUEST' ? 10 : 0
    ) + '%';

    [...q('rbHsSteps').children].forEach((node, i) => {
      node.classList.toggle('active',
        ['IDLE', 'REQUEST', 'BUSY', 'COMPLETE'][i] === hs.phase);
    });

    q('rbHsAlarm').hidden = !hs.alarm;
    q('rbHsAlarm').textContent = hs.alarm
      ? 'ALARM: ' + hs.alarm : '';
  }

  // Robot Fault Finder

  function finderHTML() {
    return `
      ${intro(
        'Robot Fault Finder',
        'Select an observed issue to get a practical maintenance checklist. Real alarm numbers vary by manufacturer and software revision.'
      )}

      <div class="rb-panel">
        <h3>Interactive Robot Diagnostic Guide</h3>
        <label for="rbFindSelect" class="rb-inline-label">
          Observed problem
        </label>
        <select class="rb-input" id="rbFindSelect">
          <option value="">Select a robot fault</option>
          ${Object.entries(problems).map(([key, p]) =>
            `<option value="${key}">${p.title}</option>`
          ).join('')}
        </select>

        <div class="rb-controls">
          <button class="rb-btn green" data-rb-finder="diagnose">
            SHOW CHECKLIST
          </button>
        </div>

        <div id="rbFindResult" class="rb-note">
          Choose a problem to begin troubleshooting.
        </div>
      </div>

      ${safetyNote()}
    `;
  }

  function findResult() {
    const key = q('rbFindSelect')?.value;
    const dst = q('rbFindResult');
    if (!dst) return;

    const p = problems[key];

    dst.innerHTML = p ? `
      <h3>${esc(p.title)}</h3>
      <ol>
        ${p.checks.map(step => `<li>${esc(step)}</li>`).join('')}
      </ol>
      <p class="rb-note">
        Record the fault and use your controller's OEM
        documentation for the specific alarm code.
      </p>
    ` : 'Select an observed problem first.';
  }

  // Robotics Reference Guides

  const guides = {
    'Robot I/O Diagnostics': {
      header: 'Robot I/O Diagnostics',
      desc: 'Follow the signal from the PLC logic through the robot I/O map and back into machine feedback.',
      entries: [
        ['PLC → Robot: Start command', [
          'Identify the actual program-start output or handshake tag.',
          'Confirm the PLC output condition is true in the correct routine.',
          'Verify mapped robot input status and the robot communication connection.',
          'Check that the robot is READY and the previous completion has been acknowledged.'
        ]],
        ['Robot → PLC: Ready / Busy / Complete', [
          'Verify feedback mapping, module slot or assembly offsets and signal polarity.',
          'Observe Robot_Ready before commanding a cycle.',
          'Confirm Robot_Busy changes when the robot accepts the request.',
          'Confirm Robot_Cycle_Complete is acknowledged before requesting another cycle.'
        ]],
        ['Gripper / End effector', [
          'Inspect output command, air pressure or electric gripper power, and part-present feedback.',
          'Compare output command with valve/actuator and mechanical state.',
          'Inspect tooling only after safe isolation and stored-energy control.'
        ]]
      ]
    },
    'Robot Safety Basics': {
      header: 'Robot Safety Systems',
      desc: 'Robot safety is engineered at the cell level; standard I/O handshakes do not replace safety-rated functions.',
      entries: [
        ['E-stop, guards and safe torque off', [
          'Identify the specific safety architecture and approved safety functions.',
          'Check guard status, E-stop reset requirements and enabling devices.',
          'Never jumper or bypass safety signals to resume movement.'
        ]],
        ['Recovery after a fault', [
          'Stop the cell and establish a safe condition.',
          'Record the original controller fault before clearing it.',
          'Assess unexpected-movement and suspended-tool hazards.',
          'Use the OEM and site-specific recovery sequence and approved operating modes.'
        ]],
        ['Teach and jog modes', [
          'Understand tool center point (TCP), joint versus linear jog and coordinate frame selections.',
          'Check reduced-speed and enabling-device requirements before jogging.',
          'Confirm the entire robot workspace is clear.'
        ]]
      ]
    },
    'Robot Programming & Coordinates': {
      header: 'Robot Programming & Coordinate Systems',
      desc: 'Training reference for FANUC, ABB, KUKA and other robot systems. Commands and menus differ by manufacturer.',
      entries: [
        ['Joint, world, user and tool coordinates', [
          'JOINT movement controls individual axes; Cartesian movement uses spatial tool position/orientation.',
          'A world frame provides a fixed reference; user/workobject frames describe fixtures or workpieces; tool frames define the TCP origin and orientation. Names and relationships vary by controller.',
          'Verify active frame and units before a teach or jog operation.'
        ]],
        ['Teach points and paths', [
          'Programs generally use taught positions, move speeds, and appropriate motion types.',
          'Position accuracy depends on tool data, mastering/calibration, and work offsets.',
          'Never copy sample coordinates into a real cell without validation.'
        ]],
        ['PLC program handshake', [
          'Use the PLC ⇄ Robot Handshake Simulator in this section for conceptual cycle-start timing.',
          'Track Ready, Busy, Done, and Ack with explicit fault timeouts.',
          'The actual OEM interface must be designed and validated for the machine.'
        ]]
      ]
    }
  };

  function guideHTML(tool) {
    const page = guides[tool];

    return `
      ${intro(esc(page.header), esc(page.desc))}
      <div class="rb-panel">
        ${page.entries.map(([title, checks]) => `
          <details class="rb-guide">
            <summary>${esc(title)}</summary>
            <div>
              <ol>
                ${checks.map(c => `<li>${esc(c)}</li>`).join('')}
              </ol>
            </div>
          </details>
        `).join('')}
      </div>
      ${safetyNote()}
    `;
  }

  // Application navigation interface

  function roboticsHTML(tool) {
    switch (tool) {
      case 'Robot Arm Simulator':
        return `<div id="rbArmTrainer">${armHTML()}</div>`;

      case 'PLC ⇄ Robot Handshake':
        return `<div id="rbHandshake">${handshakeHTML()}</div>`;

      case 'Robot Fault Finder':
        return `<div id="rbFinder">${finderHTML()}</div>`;

      default:
        return Object.hasOwn(guides, tool)
          ? guideHTML(tool)
          : intro('Robotics', 'Select a robotics training tool.');
    }
  }

  // Application initialization

  function roboticsInit(tool) {
    if (tool === 'Robot Arm Simulator') {
      const root = q('rbArmTrainer');
      if (!root || root.dataset.rbReady) return;
      root.dataset.rbReady = '1';

      if (arm.moving) {
        armEndClock();
        arm.moving = false;
        arm.cmd = arm.actual.slice();
        arm.target = arm.actual.slice();
        arm.status = 'STOPPED';
      }

      armRoot = root;

      root.addEventListener('click', event => {
        const pose = event.target.closest('[data-rb-pose]');

        if (pose) {
          armMove(
            presets[pose.dataset.rbPose],
            pose.dataset.rbPose.toUpperCase()
          );
          return;
        }

        const jog = event.target.closest('[data-rb-jog]');

        if (jog) {
          const [n, step] = jog.dataset.rbJog.split(',').map(Number);
          const input = q('rbJoint' + n);

          input.value = Math.max(bounds[n][0], Math.min(
            bounds[n][1], Number(input.value) + step
          ));

          q('rbJOut' + n).textContent = format(input.value) + '°';
          return;
        }

        const action = event.target.closest('[data-rb-arm]');
        if (!action) return;

        if (action.dataset.rbArm === 'stop') armStop();
        if (action.dataset.rbArm === 'reset') armReset();

        if (action.dataset.rbArm === 'move') {
          const goal = names.map((_, i) =>
            Number(q('rbJoint' + i).value)
          );
          armMove(goal, 'CUSTOM');
        }
      });

      root.addEventListener('input', event => {
        if (event.target.id === 'rbArmSpeed') {
          arm.speed = Number(event.target.value);
          q('rbArmSpeedOut').textContent = arm.speed;
        } else if (event.target.hasAttribute('data-rb-joint')) {
          q('rbJOut' + event.target.dataset.rbJoint).textContent =
            format(event.target.value) + '°';
        }
      });

      root.addEventListener('change', event => {
        if (event.target.id === 'rbArmFault') {
          arm.fault = event.target.value;
          armMessage('Injected: ' + armFaults[arm.fault]);

          if (arm.moving &&
              ['safety', 'comm', 'encoder'].includes(arm.fault)) {
            armFaultTrip('Motion inhibited: ' + armFaults[arm.fault]);
          }
        }
      });

      root.querySelector('#rbArmSpeed').value = arm.speed;
      root.querySelector('#rbArmSpeedOut').textContent = arm.speed;
      root.querySelector('#rbArmFault').value = arm.fault;

      armSyncSliders();
      armRender();
    }

    if (tool === 'PLC ⇄ Robot Handshake') {
      const root = q('rbHandshake');
      if (!root || root.dataset.rbReady) return;
      root.dataset.rbReady = '1';
      hsRoot = root;

      if (['REQUEST', 'BUSY'].includes(hs.phase)) {
        hsTrip('Simulation view closed; reset required');
      }

      if (hs.ack) {
        hs.ack = false;
        hsEndClock();
      }

      root.addEventListener('click', event => {
        const action = event.target.closest('[data-rb-hs]');
        if (!action) return;

        if (action.dataset.rbHs === 'request') hsRequest();
        else if (action.dataset.rbHs === 'ack') hsAck();
        else hsReset();
      });

      root.addEventListener('change', event => {
        if (event.target.id === 'rbHsFault') {
          hs.fault = event.target.value;
          logTo(hs, 'Fault injection: ' + hsFaults[hs.fault]);

          if (hs.fault === 'safety' &&
              (hs.phase !== 'IDLE' || hs.ack)) {
            hsTrip('Robot safety circuit opened');
          } else {
            if (hs.phase === 'IDLE' || hs.phase === 'COMPLETE') {
              hs.ready = !['notready', 'safety'].includes(hs.fault);
            }
            hsRender();
          }
        }
      });

      q('rbHsFault').value = hs.fault;
      hsRender();
    }

    if (tool === 'Robot Fault Finder') {
      const root = q('rbFinder');
      if (!root || root.dataset.rbReady) return;
      root.dataset.rbReady = '1';

      root.addEventListener('click', event => {
        if (event.target.closest('[data-rb-finder]')) {
          findResult();
        }
      });
    }
  }

  // Public V2 navigation API

  window.roboticsHTML = roboticsHTML;
  window.roboticsInit = roboticsInit;
})();