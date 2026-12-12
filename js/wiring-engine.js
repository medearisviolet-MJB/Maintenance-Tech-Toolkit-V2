
'use strict';
/* ==========================================
   MTT V2 — WIRING SIMULATION ENGINE

   Idealized 24 VDC control circuit trainer.

   MODEL LIMITATIONS:
   - One ideal 24 VDC power supply.
   - Ideal wires and switch contacts.
   - Polarity-sensitive coils and pilot lights.
   - Loads require full supply voltage.
   - Series-connected loads are not simulated.
   - No resistance or current calculations.
   - No intermediate voltage calculations.
   - Null voltage means unresolved potential.
   - Breakers operate as manual switches.
   - Direct supply shorts produce a fault.
   - No thermal or magnetic trip modeling.
   - No contact timing or switching transients.

   Not intended for electrical circuit design,
   protection sizing or safety validation.
   ========================================== */

const MTTWiringEngine = (() => {

  const library = {

    supply: {
      name: '24 VDC Power Supply',
      tag: 'PS',
      pins: ['+24V', '0V']
    },

    no: {
      name: 'NO Pushbutton',
      tag: 'PB',
      pins: ['13', '14'],
      control: true,
      pairs: [['13', '14']]
    },

    nc: {
      name: 'NC Pushbutton',
      tag: 'PB',
      pins: ['21', '22'],
      control: true,
      normallyClosed: true,
      pairs: [['21', '22']]
    },

    selector: {
      name: 'Selector Switch',
      tag: 'SW',
      pins: ['13', '14'],
      control: true,
      pairs: [['13', '14']]
    },

    relay: {
      name: '24 VDC Control Relay',
      tag: 'K',
      pins: ['A1', '13', '21', 'A2', '14', '22'],
      coil: ['A1', 'A2'],
      pairs: [['13', '14']],
      ncPairs: [['21', '22']]
    },

    contactor: {
      name: '24 VDC Contactor',
      tag: 'KM',
      pins: [
        'A1', '1L1', '3L2', '5L3', '13',
        'A2', '2T1', '4T2', '6T3', '14'
      ],
      coil: ['A1', 'A2'],
      pairs: [
        ['1L1', '2T1'],
        ['3L2', '4T2'],
        ['5L3', '6T3'],
        ['13', '14']
      ]
    },

    breaker: {
      name: 'Circuit Breaker',
      tag: 'CB',
      pins: ['1', '2'],
      control: true,
      pairs: [['1', '2']]
    },

    lamp: {
      name: '24 VDC Pilot Light',
      tag: 'PL',
      pins: ['X1', 'X2'],
      load: ['X1', 'X2']
    },

    limit: {
      name: 'NO Limit Switch',
      tag: 'LS',
      pins: ['13', '14'],
      control: true,
      pairs: [['13', '14']]
    },

    terminal: {
      name: 'Terminal Block',
      tag: 'TB',
      pins: ['1', '2'],
      always: true,
      pairs: [['1', '2']]
    }

  };

  const key = (id, pin) => `${id}:${pin}`;

  function solve(parts, wires, powered, previous = {}) {

    const off = Object.fromEntries(
      parts.map(p => [p.id, false])
    );

    const empty = (message, fault = false) => ({
      active: { ...off },
      voltage: {},
      message,
      fault
    });

    if (!powered) {
      return empty('Power OFF');
    }

    const supplies = parts.filter(
      p => p.type === 'supply'
    );

    if (supplies.length !== 1) {
      return empty('Add exactly one 24 VDC supply.');
    }

    const source = supplies[0];

    const coils = parts.filter(
      p => library[p.type].coil
    );

    let state = Object.fromEntries(
      coils.map(p => [p.id, !!previous[p.id]])
    );

    const seen = new Set();

    // Evaluate relay and contact states until stable.

    for (let step = 0; step < 64; step++) {

      const signature = JSON.stringify(state);

      if (seen.has(signature)) {
        return empty(
          'Unstable relay feedback — power tripped.',
          true
        );
      }

      seen.add(signature);

      const parent = new Map();

      for (const p of parts) {
        for (const pin of library[p.type].pins) {
          const k = key(p.id, pin);
          parent.set(k, k);
        }
      }

      function find(k) {
        while (parent.get(k) !== k) {
          k = parent.get(k);
        }

        return k;
      }

      function join(a, b) {
        if (parent.has(a) && parent.has(b)) {
          parent.set(find(a), find(b));
        }
      }

      // Connect user-installed wires.

      for (const w of wires) {
        join(w.a, w.b);
      }

      // Connect closed component contacts.

      for (const p of parts) {

        const d = library[p.type];

        const closed =
          d.always ||
          (
            d.coil
              ? state[p.id]
              : d.normallyClosed
                ? !p.on
                : d.control && p.on
          );

        const pairs = [
          ...(closed ? d.pairs || [] : []),
          ...(
            d.coil && !state[p.id]
              ? d.ncPairs || []
              : []
          )
        ];

        for (const [a, b] of pairs) {
          join(key(p.id, a), key(p.id, b));
        }
      }

      const plus = find(
        key(source.id, '+24V')
      );

      const zero = find(
        key(source.id, '0V')
      );

      // Detect a direct supply short.

      if (plus === zero) {
        return empty(
          'SHORT CIRCUIT — supply tripped.',
          true
        );
      }

      // Calculate ideal terminal potentials.

      const voltage = {};

      for (const k of parent.keys()) {

        const net = find(k);

        voltage[k] =
          net === plus ? 24 :
          net === zero ? 0 :
          null;
      }

      const active = {
        ...off,
        [source.id]: true
      };

      const next = {};
      const reversed = [];

      // Evaluate coils and pilot lights.

      for (const p of parts) {

        const d = library[p.type];
        const load = d.coil || d.load;

        if (!load) continue;

        const a = voltage[
          key(p.id, load[0])
        ];

        const b = voltage[
          key(p.id, load[1])
        ];

        active[p.id] = a === 24 && b === 0;

        if (a === 0 && b === 24) {
          reversed.push(p.id);
        }

        if (d.coil) {
          next[p.id] = active[p.id];
        }
      }

      // Return when contact states stabilize.

      if (
        coils.every(
          p => next[p.id] === state[p.id]
        )
      ) {

        return {
          active,
          voltage,
          fault: false,

          message: reversed.length
            ? `Power ON — reversed polarity: ${
                reversed.join(', ')
              }`
            : 'Power ON'
        };
      }

      state = next;
    }

    return empty(
      'Relay evaluation limit reached — power tripped.',
      true
    );
  }

  return {
    library,
    key,
    solve
  };

})();
