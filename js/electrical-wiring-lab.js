'use strict';

function electricalWiringLabHTML() {
  return `
    <section id="wiringLab" class="subpanel">

      <div class="wl-heading">
        <h3>Industrial Wiring Lab</h3>
        <button id="wlFullscreen" type="button">
          FULL SCREEN
        </button>
      </div>

      <div class="wl-toolbar">

        <div class="wl-library">
          <select id="wlLibrary"
                  aria-label="Component library"></select>

          <button id="wlAdd" type="button">
            + ADD
          </button>
        </div>

        <div class="wl-controls">

          <select id="wlColor" aria-label="Wire color">
            <option value="#347cdb">Blue wire</option>
            <option value="#eeeeee">White wire</option>
            <option value="#e04747">Red wire</option>
            <option value="#171717">Black wire</option>
            <option value="#e88b32">Orange wire</option>
            <option value="#e8cb43">Yellow wire</option>
            <option value="#86522e">Brown wire</option>
            <option value="#27a25d">Green wire</option>
          </select>

          <button id="wlUndo" type="button">UNDO</button>
          <button id="wlClear" type="button">CLEAR</button>
          <button id="wlPower" type="button">ENERGIZE</button>

        </div>

      </div>

      <div class="wl-scroll" id="wlScroll">

        <div id="wlCanvas">

          <div id="wlCards"></div>

          <svg id="wlWires"
               viewBox="0 0 1080 700"
               aria-hidden="true"></svg>

        </div>

      </div>

      <div class="wl-statusbar">
        <span id="wlStatus" role="status">Power OFF</span>
        <span id="wlCount">0 components | 0 wires</span>
      </div>

      <p id="wlNotice" aria-live="polite">
        Add a component to begin.
      </p>

      <div class="wl-bottom">

        <details class="wl-connections">
          <summary>Wire connections</summary>
          <div id="wlWireList"></div>
        </details>

        <details class="wl-instructions">
          <summary>Instructions</summary>

          <p>
            Drag a device to move it. Use the circular
            arrow to rotate it by 90 degrees.
          </p>

          <p>
            Drag from one terminal to another to install
            a wire. You can also tap two terminals.
            Swipe the empty workbench to scroll.
          </p>

          <p>
            Deenergize before editing. While energized,
            tap terminals to inspect simulated voltage.
          </p>

          <p>
            Pushbuttons and limit switches use simulated
            PRESS and RELEASE actions. Their actuated state
            remains until RELEASE is selected.

            Real momentary pushbuttons return to their
            normal state when physically released.
          </p>

          <p class="wl-warning">
            TRAINING ONLY — Idealized 24 VDC control circuits.

            This simulator assumes polarity-sensitive coils
            and pilot lights connected across the full supply
            voltage.

            Series-connected loads, resistance, current,
            voltage drop and switching transients are not
            calculated.

            Circuit breakers operate as manual switches.
            Thermal and magnetic trip behavior is not modeled.

            Wire colors are visual identifiers only.
            Grounding and bonding are not simulated.

            Terminal assignments are illustrative and may
            differ from actual equipment.

            Not intended for circuit design, protection
            sizing or electrical safety validation.
          </p>

        </details>

        <button id="wlCancel" type="button">
          CANCEL WIRE
        </button>

      </div>

    </section>
  `;
}


function electricalWiringLabInit() {

  const root = document.getElementById('wiringLab');

  if (!root || root.dataset.ready === '1') return;

  const E = MTTWiringEngine;
  const library = E.library;

  root.dataset.ready = '1';

  const $ = id => root.querySelector('#' + id);

  const canvas = $('wlCanvas');
  const scroller = $('wlScroll');
  const cards = $('wlCards');

  const W = 174;
  const H = 146;

  const CW = 1080;
  const CH = 700;

  let parts = [];
  let wires = [];
  let counters = {};

  let powered = false;
  let tripped = false;

  let selected = null;
  let gesture = null;

  let preview = null;
  let snapTarget = null;

  let result = E.solve([], [], false);
  let notice = 'Add a component to begin.';


  // COMPONENT LIBRARY

  $('wlLibrary').innerHTML =
    Object.entries(library).map(([type, d]) => `
      <option value="${type}">${d.name}</option>
    `).join('');


  // FULL-SCREEN WORKSPACE

  function setFullscreen(enabled) {

    root.classList.toggle('wl-fullscreen', enabled);

    $('wlFullscreen').textContent =
      enabled ? 'EXIT FULL SCREEN' : 'FULL SCREEN';
  }

  $('wlFullscreen').addEventListener('click', () => {

    setFullscreen(
      !root.classList.contains('wl-fullscreen')
    );
  });

  setFullscreen(
    window.matchMedia('(max-width: 760px)').matches
  );


  // DEVICE TERMINAL LOCATIONS

  function pinPosition(p, pin) {

    const pins = library[p.type].pins;
    const index = pins.indexOf(pin);

    // Supply and operator devices have lower terminals.

    if ([
      'supply', 'no', 'nc',
      'selector', 'lamp', 'limit'
    ].includes(p.type)) {

      return {
        x: index === 0 ? 52 : 122,
        y: 132,
        nx: 0,
        ny: 1
      };
    }

    // Breaker and terminal block have opposite terminals.

    if (
      p.type === 'breaker' ||
      p.type === 'terminal'
    ) {

      return {
        x: W / 2,
        y: index === 0 ? 14 : 132,
        nx: 0,
        ny: index === 0 ? -1 : 1
      };
    }

    // Relay and contactor terminal rows.

    const half = Math.ceil(pins.length / 2);
    const top = index < half;

    const i = top ? index : index - half;
    const count = top ? half : pins.length - half;

    return {
      x: W * (i + 1) / (count + 1),
      y: top ? 14 : 132,
      nx: 0,
      ny: top ? -1 : 1
    };
  }


  function terminalPosition(terminal) {

    const [id, pin] = terminal.split(':');

    const p = parts.find(item => item.id === id);

    if (!p) return null;

    const q = pinPosition(p, pin);

    const angle = p.angle * Math.PI / 180;

    const c = Math.cos(angle);
    const s = Math.sin(angle);

    const dx = q.x - W / 2;
    const dy = q.y - H / 2;

    return {
      x: p.x + W / 2 + dx * c - dy * s,
      y: p.y + H / 2 + dx * s + dy * c,
      nx: Math.round(q.nx * c - q.ny * s),
      ny: Math.round(q.nx * s + q.ny * c)
    };
  }


  // REALISTIC SVG COMPONENT FACES

  function deviceFace(p) {

    const active = !!result.active[p.id];

    const metal = '#aeb7be';
    const dark = '#252c32';

    const vents = Array.from({ length: 9 }, (_, i) =>
      `<rect x="36" y="${31 + i * 8}"
             width="42" height="4" rx="1"
             fill="#161c21"/>`
    ).join('');

    const text = (x, y, value, size = 10, fill = '#edf2f6') =>
      `<text x="${x}" y="${y}"
             font-size="${size}"
             fill="${fill}"
             text-anchor="middle">${value}</text>`;

    let body = '';

    switch (p.type) {

      case 'supply':

        body = `
          <rect x="20" y="4" width="134" height="138"
                rx="4" fill="${metal}" stroke="#737d85"/>

          <rect x="27" y="11" width="120" height="105"
                rx="2" fill="#414950"/>

          ${vents}

          <rect x="88" y="24" width="49" height="80"
                rx="2" fill="#e1e5e8"/>

          ${text(112, 38, 'POWER', 9, '#23272c')}
          ${text(112, 51, 'SUPPLY', 8, '#23272c')}
          ${text(112, 69, '24 VDC', 12, '#23272c')}

          <circle cx="112" cy="86" r="5"
                  fill="${active ? '#50d588' : '#294437'}"/>

          ${text(112, 99, 'DC OK', 7, '#23272c')}

          <rect x="27" y="119" width="120" height="22"
                rx="2" fill="${dark}"/>
        `;

        break;


      case 'no':
      case 'nc':

        {
          const color = p.type === 'no'
            ? '#218c4e'
            : '#bd373e';

          body = `
            <rect x="36" y="4" width="102" height="138"
                  rx="5" fill="#454c53"
                  stroke="#79838c"/>

            <circle cx="87" cy="45" r="35"
                    fill="#11171c"
                    stroke="#9ca5ad" stroke-width="4"/>

            <circle cx="87" cy="45"
                    r="${p.on ? 24 : 28}"
                    fill="${color}" stroke="#737d85"/>

            <ellipse cx="80" cy="35" rx="17" ry="9"
                     fill="#ffffff" opacity=".12"/>

            ${text(87, 82,
            p.type === 'no' ? 'NO CONTACT' : 'NC CONTACT',
            9)}

            <rect x="25" y="116" width="124" height="26"
                  rx="2" fill="${dark}"/>
          `;
        }

        break;


      case 'relay':

        body = `
          <rect x="17" y="3" width="140" height="140"
                rx="4" fill="#7d8993" stroke="#aeb7be"/>

          <rect x="23" y="3" width="128" height="25"
                rx="2" fill="${dark}"/>

          <rect x="34" y="32" width="106" height="81"
                rx="3" fill="#364653" stroke="#b1bec8"/>

          <rect x="47" y="42" width="80" height="30"
                rx="3" fill="#ba9763"/>

          ${Array.from({ length: 11 }, (_, i) => `
            <path d="M${51 + i * 7} 45v24"
                  stroke="#6c4931" stroke-width="2"/>
          `).join('')}

          <rect x="53" y="80" width="68" height="23"
                rx="2" fill="#d5dde2"/>

          ${text(87, 95, '24 VDC', 11, '#23272c')}

          <circle cx="130" cy="40" r="5"
                  fill="${active ? '#50d588' : '#293a31'}"/>

          <rect x="23" y="118" width="128" height="25"
                rx="2" fill="${dark}"/>
        `;

        break;


      case 'contactor':

        body = `
          <rect x="3" y="3" width="168" height="140"
                rx="4" fill="#a1aab1" stroke="#737d85"/>

          <rect x="6" y="3" width="162" height="28"
                rx="2" fill="${dark}"/>

          <rect x="21" y="35" width="132" height="79"
                rx="3" fill="#3c444b"/>

          ${[36, 70, 104].map(x => `
            <rect x="${x}" y="43"
                  width="26" height="24" rx="2"
                  fill="#181e23" stroke="#737d85"/>
          `).join('')}

          <rect x="46" y="76" width="82" height="27"
                rx="2" fill="#dce1e5"/>

          ${text(87, 88, 'CONTACTOR', 9, '#23272c')}
          ${text(87, 99, '24 VDC COIL', 8, '#23272c')}

          <circle cx="141" cy="89" r="5"
                  fill="${active ? '#50d588' : '#303c35'}"/>

          <rect x="6" y="116" width="162" height="27"
                rx="2" fill="${dark}"/>
        `;

        break;


      case 'lamp':

        body = `
          <rect x="35" y="5" width="104" height="137"
                rx="5" fill="#414950" stroke="#818b93"/>

          <circle cx="87" cy="53" r="37"
                  fill="#151a1e"
                  stroke="#a1aab1" stroke-width="4"/>

          <circle cx="87" cy="53" r="29"
                  class="${active ? 'wl-lit' : ''}"
                  fill="${active ? '#50d588' : '#244d37'}"
                  stroke="#688574"/>

          <ellipse cx="77" cy="42" rx="15" ry="9"
                   fill="#ffffff" opacity=".18"/>

          ${text(87, 101, active ? 'ON' : 'OFF', 12)}

          <rect x="25" y="116" width="124" height="26"
                rx="2" fill="${dark}"/>
        `;

        break;


      case 'breaker':

        body = `
          <rect x="39" y="2" width="96" height="142"
                rx="4" fill="#d5dadf" stroke="#87929b"/>

          <rect x="58" y="37" width="58" height="46"
                rx="3" fill="#444c54"/>

          <rect x="68" y="${p.on ? 42 : 62}"
                width="38" height="17" rx="3"
                fill="#1b2126"/>

          ${text(87, 34, 'CIRCUIT BREAKER', 8, '#263039')}

          <rect x="53" y="84" width="68" height="4"
                fill="${p.on ? '#d14b50' : '#50d588'}"/>

          ${text(87, 120, 'DC', 9, '#263039')}
        `;

        break;


      case 'selector':

        body = `
          <rect x="35" y="4" width="104" height="138"
                rx="5" fill="#485057" stroke="#818b93"/>

          <circle cx="87" cy="47" r="36"
                  fill="#171c21"
                  stroke="#a1aab1" stroke-width="4"/>

          <g transform="rotate(${p.on ? 45 : -45} 87 47)">
            <rect x="76" y="20" width="22" height="54"
                  rx="5" fill="#545e67" stroke="#959fa7"/>
          </g>

          ${text(87, 85, 'SELECTOR', 9)}

          <rect x="25" y="116" width="124" height="26"
                rx="2" fill="${dark}"/>
        `;

        break;


      case 'limit':

        body = `
          <rect x="25" y="43" width="124" height="99"
                rx="4" fill="#34546b" stroke="#82929f"/>

          <rect x="72" y="28" width="30" height="20"
                fill="#929da5"/>

          <g transform="rotate(${p.on ? 18 : -18} 87 32)">
            <path d="M87 32H142"
                  stroke="#b6c0c8" stroke-width="8"
                  stroke-linecap="round"/>

            <circle cx="142" cy="32" r="11"
                    fill="#555f68" stroke="#a1aab1"/>
          </g>

          ${text(87, 78, 'LIMIT SWITCH', 10)}

          <rect x="30" y="116" width="114" height="25"
                rx="2" fill="${dark}"/>
        `;

        break;


      case 'terminal':

        body = `
          <rect x="57" y="2" width="60" height="142"
                rx="3" fill="#929ca4" stroke="#bdc5cb"/>

          <rect x="65" y="3" width="44" height="30"
                fill="#353e46"/>

          <rect x="65" y="113" width="44" height="30"
                fill="#353e46"/>

          <rect x="67" y="48" width="40" height="50"
                rx="3" fill="#dce2e6"/>

          ${text(87, 69, 'TB', 13, '#23272c')}
          ${text(87, 86, '1 — 2', 10, '#23272c')}
        `;

        break;
    }

    return `
      <svg class="wl-device-face"
           viewBox="0 0 ${W} ${H}"
           aria-hidden="true">
        ${body}
      </svg>
    `;
  }


  // CIRCUIT STATE

  function evaluate() {

    if (powered) {

      result = E.solve(
        parts,
        wires,
        true,
        result.active
      );

      if (result.fault) {

        powered = false;
        tripped = true;
        selected = null;

        notice = 'Virtual supply tripped. Inspect wiring.';
      }

    } else if (!tripped) {

      result = E.solve(parts, wires, false);
    }
  }


  function componentStatus(p) {

    const d = library[p.type];

    if (p.type === 'supply') {
      return result.active[p.id] ? 'DC OK' : 'OFF';
    }

    if (d.coil) {
      return result.active[p.id]
        ? 'ENERGIZED' : 'COIL OFF';
    }

    if (d.load) {
      return result.active[p.id] ? 'ON' : 'OFF';
    }

    if (d.control) {

      const closed = d.normallyClosed ? !p.on : p.on;

      return closed ? 'CLOSED' : 'OPEN';
    }

    return 'LINKED';
  }


  function controlText(p) {

    return ['no', 'nc', 'limit'].includes(p.type)
      ? (p.on ? 'RELEASE' : 'PRESS')
      : (p.on ? 'OPEN' : 'CLOSE');
  }


  // COMPONENT MARKUP

  function componentHTML(p) {

    const d = library[p.type];

    const pins = d.pins.map(pin => {

      const q = pinPosition(p, pin);
      const terminal = E.key(p.id, pin);

      const connected = wires.some(
        w => w.a === terminal || w.b === terminal
      );

      return `
        <button
          type="button"
          class="wl-pin
                 ${q.ny < 0 ? 'wl-pin-top' : 'wl-pin-bottom'}
                 ${selected === terminal ? 'wl-selected' : ''}
                 ${connected ? 'wl-connected' : ''}"
          data-pin="${terminal}"
          style="left:${q.x}px;top:${q.y}px"
          aria-label="${p.id} terminal ${pin}"
          title="${p.id} terminal ${pin}">

          <span>${pin}</span>

        </button>
      `;

    }).join('');

    const active = !!result.active[p.id];

    return `
      <article class="wl-part"
               data-part="${p.id}"
               style="left:${p.x}px;top:${p.y}px">

        <div class="wl-device ${active ? 'wl-active' : ''}"
             data-move="${p.id}"
             style="transform:rotate(${p.angle}deg)">

          ${deviceFace(p)}

          ${d.control ? `
            <button type="button"
                    class="wl-operate"
                    data-operate="${p.id}">
              ${controlText(p)}
            </button>
          ` : ''}

          ${pins}

        </div>

        <div class="wl-device-tools"
             style="top:${p.angle % 180 ? -42 : -28}px"
             data-move="${p.id}">

          <strong>${p.id}</strong>

          <span class="wl-device-status
                       ${active ? 'wl-on' : ''}">
            ${componentStatus(p)}
          </span>

          <button type="button"
                  data-rotate="${p.id}"
                  title="Rotate 90 degrees"
                  aria-label="Rotate ${p.id}"
                  ${powered ? 'disabled' : ''}>
            ↻
          </button>

          <button type="button"
                  data-remove="${p.id}"
                  title="Remove component"
                  aria-label="Remove ${p.id}"
                  ${powered ? 'disabled' : ''}>
            ×
          </button>

        </div>

      </article>
    `;
  }


  // WIRE GRAPHICS

  function wirePath(a, b) {

    const stub = 18;

    const ax = a.x + (a.nx || 0) * stub;
    const ay = a.y + (a.ny || 0) * stub;

    const bx = b.x + (b.nx || 0) * stub;
    const by = b.y + (b.ny || 0) * stub;

    const middle = (ax + bx) / 2;

    return `
      M ${a.x} ${a.y}
      L ${ax} ${ay}
      H ${middle}
      V ${by}
      H ${bx}
      L ${b.x} ${b.y}
    `;
  }


  function drawWires() {

    let html = wires.map(w => {

      const a = terminalPosition(w.a);
      const b = terminalPosition(w.b);

      if (!a || !b) return '';

      const path = wirePath(a, b);

      return `
        <path class="wl-wire-outline" d="${path}"/>
        <path class="wl-wire"
              d="${path}" stroke="${w.color}"/>
      `;

    }).join('');

    if (preview) {

      const a = terminalPosition(preview.from);

      const b = snapTarget
        ? terminalPosition(snapTarget)
        : preview.point;

      if (a && b) {

        html += `
          <path class="wl-preview-wire"
                d="${wirePath(a, b)}"
                stroke="${$('wlColor').value}"/>
        `;
      }
    }

    $('wlWires').innerHTML = html;
  }


  // RENDER WORKSPACE

  function render() {

    cards.innerHTML = parts.map(componentHTML).join('');

    drawWires();

    $('wlStatus').textContent = result.message;

    $('wlStatus').className =
      tripped ? 'wl-fault' :
        powered ? 'wl-powered' : '';

    $('wlCount').textContent =
      `${parts.length} components | ${wires.length} wires`;

    $('wlNotice').textContent = notice;

    $('wlPower').textContent =
      tripped ? 'RESET TRIP' :
        powered ? 'POWER OFF' : 'ENERGIZE';

    $('wlPower').classList.toggle(
      'wl-power-active', powered
    );

    $('wlAdd').disabled = powered || parts.length >= 15;
    $('wlUndo').disabled = powered || !wires.length;
    $('wlClear').disabled = powered;

    $('wlLibrary').disabled = powered;
    $('wlColor').disabled = powered;

    $('wlCancel').disabled =
      !selected && gesture?.kind !== 'wire';

    $('wlWireList').innerHTML = wires.length
      ? wires.map((w, i) => `
          <div class="wl-wire-row">

            <span class="wl-wire-chip"
                  style="background:${w.color}"></span>

            <span>${w.a} — ${w.b}</span>

            <button type="button"
                    data-wire="${i}"
                    ${powered ? 'disabled' : ''}>
              REMOVE
            </button>

          </div>
        `).join('')
      : '<p>No wires installed.</p>';
  }


  // ADD COMPONENTS

  function addComponent() {

    if (powered || gesture || parts.length >= 15) return;

    const type = $('wlLibrary').value;
    const d = library[type];

    if (!d) return;

    if (
      type === 'supply' &&
      parts.some(p => p.type === 'supply')
    ) {

      notice = 'This version supports one power supply.';
      render();
      return;
    }

    const slots = Array.from({ length: 15 }, (_, i) => ({
      x: 35 + (i % 5) * 205,
      y: 52 + Math.floor(i / 5) * 215
    }));

    const centerX =
      scroller.scrollLeft + scroller.clientWidth / 2;

    const centerY =
      scroller.scrollTop + scroller.clientHeight / 2;

    slots.sort((a, b) =>
      Math.hypot(a.x + W / 2 - centerX,
        a.y + H / 2 - centerY) -
      Math.hypot(b.x + W / 2 - centerX,
        b.y + H / 2 - centerY)
    );

    const position = slots.find(slot =>
      !parts.some(p =>
        Math.abs(slot.x - p.x) < 200 &&
        Math.abs(slot.y - p.y) < 190
      )
    );

    if (!position) {

      notice = 'Move existing devices to make room.';
      render();
      return;
    }

    counters[d.tag] = (counters[d.tag] || 0) + 1;

    const id = d.tag + counters[d.tag];

    parts.push({
      id,
      type,
      x: position.x,
      y: position.y,
      angle: 0,
      on: type === 'breaker'
    });

    notice = `${id}: ${d.name} added.`;

    render();

    // Bring newly installed devices into view.

    if (
      position.x < scroller.scrollLeft ||
      position.x + W >
      scroller.scrollLeft + scroller.clientWidth ||
      position.y - 30 < scroller.scrollTop ||
      position.y + H >
      scroller.scrollTop + scroller.clientHeight
    ) {

      scroller.scrollTo({
        left: Math.max(0, position.x - 25),
        top: Math.max(0, position.y - 45),
        behavior: 'auto'
      });
    }
  }


  // TERMINAL CONNECTION LOGIC

  function canConnect(a, b) {

    return a && b && a !== b &&
      !wires.some(w =>
        (w.a === a && w.b === b) ||
        (w.b === a && w.a === b)
      );
  }


  function connect(a, b) {

    if (powered) return;

    if (!canConnect(a, b)) {

      notice = 'Invalid or duplicate connection.';

    } else {

      wires.push({
        a,
        b,
        color: $('wlColor').value
      });

      notice = `Connected ${a} to ${b}.`;
    }

    selected = null;
    render();
  }


  // TAP-TO-CONNECT AND VOLTAGE INSPECTION

  function tapTerminal(terminal) {

    if (powered) {

      const voltage = result.voltage[terminal];

      notice = voltage == null
        ? `${terminal}: unresolved potential in this model (not a verified 0 V reading).`
        : `${terminal}: ${voltage} VDC relative to 0V.`;

    } else if (selected === terminal) {

      selected = null;
      notice = 'Connection cancelled.';

    } else if (selected) {

      connect(selected, terminal);
      return;

    } else {

      selected = terminal;
      notice = `${terminal} selected. Choose another terminal.`;
    }

    render();
  }


  // POINTER POSITION IN WORKBENCH COORDINATES

  function canvasPoint(event) {

    const rect = canvas.getBoundingClientRect();

    return {
      x: (event.clientX - rect.left) * CW / rect.width,
      y: (event.clientY - rect.top) * CH / rect.height
    };
  }


  // TERMINAL SNAP DETECTION

  function nearestTerminal(event, from) {

    const bounds = scroller.getBoundingClientRect();

    if (
      event.clientX < bounds.left ||
      event.clientX > bounds.right ||
      event.clientY < bounds.top ||
      event.clientY > bounds.bottom
    ) return null;

    let closest = null;
    let distance = 23;

    cards.querySelectorAll('[data-pin]').forEach(pin => {

      if (!canConnect(from, pin.dataset.pin)) return;

      const r = pin.getBoundingClientRect();

      const d = Math.hypot(
        event.clientX - (r.left + r.width / 2),
        event.clientY - (r.top + r.height / 2)
      );

      if (d < distance) {

        closest = pin.dataset.pin;
        distance = d;
      }
    });

    return closest;
  }


  function highlightSnap() {

    cards.querySelectorAll('[data-pin]').forEach(pin => {

      pin.classList.toggle(
        'wl-snap',
        pin.dataset.pin === snapTarget
      );
    });
  }


  // DRAG WIRES AND COMPONENTS

  canvas.addEventListener('pointerdown', event => {

    if (
      powered ||
      gesture ||
      event.button !== 0 ||
      event.isPrimary === false
    ) return;

    const pin = event.target.closest('[data-pin]');

    const point = canvasPoint(event);

    if (pin) {

      gesture = {
        kind: 'wire',
        pointer: event.pointerId,
        from: pin.dataset.pin,
        start: point,
        moved: false
      };

      $('wlCancel').disabled = false;

    } else {

      if (event.target.closest('button')) return;

      const device = event.target.closest('[data-move]');

      if (!device) return;

      const p = parts.find(
        item => item.id === device.dataset.move
      );

      if (!p) return;

      gesture = {
        kind: 'move',
        pointer: event.pointerId,
        id: p.id,
        start: point,
        x: p.x,
        y: p.y
      };
    }

    event.preventDefault();

    canvas.setPointerCapture(event.pointerId);
  });


  canvas.addEventListener('pointermove', event => {

    if (
      !gesture ||
      gesture.pointer !== event.pointerId
    ) return;

    const point = canvasPoint(event);

    const dx = point.x - gesture.start.x;
    const dy = point.y - gesture.start.y;

    if (gesture.kind === 'wire') {

      if (!gesture.moved && Math.hypot(dx, dy) < 5) {
        return;
      }

      gesture.moved = true;

      preview = {
        from: gesture.from,
        point
      };

      snapTarget = nearestTerminal(
        event,
        gesture.from
      );

      highlightSnap();
      drawWires();

      $('wlNotice').textContent = snapTarget
        ? `Release to connect to ${snapTarget}`
        : `Dragging wire from ${gesture.from}`;

      return;
    }

    const p = parts.find(
      item => item.id === gesture.id
    );

    if (!p) return;

    p.x = Math.max(
      22,
      Math.min(CW - W - 22, gesture.x + dx)
    );

    p.y = Math.max(
      48,
      Math.min(CH - H - 22, gesture.y + dy)
    );

    const node = cards.querySelector(
      `[data-part="${p.id}"]`
    );

    node.style.left = `${p.x}px`;
    node.style.top = `${p.y}px`;

    drawWires();
  });


  function finishGesture(event, cancelled = false) {

    if (
      !gesture ||
      gesture.pointer !== event.pointerId
    ) return;

    const completed = gesture;

    const target =
      !cancelled &&
        completed.kind === 'wire' &&
        completed.moved
        ? nearestTerminal(event, completed.from)
        : null;

    gesture = null;
    preview = null;
    snapTarget = null;

    if (canvas.hasPointerCapture(event.pointerId)) {
      canvas.releasePointerCapture(event.pointerId);
    }

    if (cancelled) {

      selected = null;
      notice = 'Action cancelled.';
      render();
      return;
    }

    if (completed.kind === 'wire') {

      if (!completed.moved) {

        tapTerminal(completed.from);
        return;
      }

      if (target) {

        connect(completed.from, target);
        return;
      }

      selected = null;
      notice = 'Wire cancelled — no destination terminal.';
    }

    render();
  }


  canvas.addEventListener('pointerup', event => {
    finishGesture(event);
  });

  canvas.addEventListener('pointercancel', event => {
    finishGesture(event, true);
  });

  canvas.addEventListener('lostpointercapture', event => {
    if (gesture) finishGesture(event, true);
  });


  // COMPONENT ROTATION, OPERATION AND REMOVAL

  root.addEventListener('click', event => {

    if (gesture) return;

    const pin = event.target.closest('[data-pin]');

    if (pin) {

      // Pointer wiring is handled above.
      // Keyboard activation and live voltage inspection
      // remain available here.

      if (powered || event.detail === 0) {
        tapTerminal(pin.dataset.pin);
      }

      return;
    }

    const rotate = event.target.closest('[data-rotate]');

    if (rotate && !powered) {

      const p = parts.find(
        item => item.id === rotate.dataset.rotate
      );

      if (!p) return;

      p.angle = (p.angle + 90) % 360;

      notice = `${p.id} rotated to ${p.angle} degrees.`;

      render();
      return;
    }

    const operate = event.target.closest('[data-operate]');

    if (operate) {

      const p = parts.find(
        item => item.id === operate.dataset.operate
      );

      if (!p) return;

      p.on = !p.on;

      notice = `${p.id}: ${componentStatus(p)}`;

      evaluate();
      render();
      return;
    }

    const remove = event.target.closest('[data-remove]');

    if (remove && !powered) {

      const id = remove.dataset.remove;

      parts = parts.filter(p => p.id !== id);

      wires = wires.filter(w =>
        !w.a.startsWith(id + ':') &&
        !w.b.startsWith(id + ':')
      );

      selected = null;

      notice = `${id} and its connections removed.`;

      render();
      return;
    }

    const wire = event.target.closest('[data-wire]');

    if (wire && !powered) {

      wires.splice(Number(wire.dataset.wire), 1);

      selected = null;
      notice = 'Wire removed.';

      render();
    }
  });


  // POWER CONTROL

  $('wlPower').addEventListener('click', () => {

    if (gesture) return;

    selected = null;

    if (tripped) {

      tripped = false;
      powered = false;

      notice = 'Trip reset. Correct wiring before testing.';

    } else if (powered) {

      powered = false;
      notice = 'Power off. Editing enabled.';

    } else {

      if (!parts.some(p => p.type === 'supply')) {

        notice = 'Add a 24 VDC power supply first.';
        render();
        return;
      }

      powered = true;

      notice = 'Circuit energized. Operate the controls.';
    }

    evaluate();
    render();
  });


  // TOOLBAR ACTIONS

  $('wlAdd').addEventListener('click', addComponent);

  $('wlUndo').addEventListener('click', () => {

    if (powered || gesture) return;

    wires.pop();
    selected = null;

    notice = 'Last wire removed.';

    render();
  });


  $('wlCancel').addEventListener('click', () => {

    if (gesture) {

      if (gesture.kind === 'wire') {

        finishGesture({
          pointerId: gesture.pointer
        }, true);

      }

      return;
    }

    selected = null;
    preview = null;
    snapTarget = null;

    notice = 'Connection cancelled.';

    render();
  });


  $('wlClear').addEventListener('click', () => {

    if (powered || gesture) return;

    if (
      parts.length &&
      !window.confirm('Clear the wiring lab?')
    ) return;

    parts = [];
    wires = [];
    counters = {};

    powered = false;
    tripped = false;

    selected = null;
    preview = null;
    snapTarget = null;

    result = E.solve([], [], false);

    notice = 'Workbench cleared.';

    render();
  });

  render();
}