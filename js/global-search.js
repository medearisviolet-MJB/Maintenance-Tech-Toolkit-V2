
'use strict';

/* ==========================================
   MTT V2 — GLOBAL SEARCH ENGINE
========================================== */

(() => {
    const container = document.getElementById('mttGlobalSearch');
    const input = document.getElementById('globalSearchInput');
    const clear = document.getElementById('globalSearchClear');
    const results = document.getElementById('globalSearchResults');
    const count = document.getElementById('globalSearchCount');
    const list = document.getElementById('globalSearchList');
    if (!container || !input || !clear ||
        !results || !count || !list) return;

    /* SECTION ICONS */

    const icons = {
        electrical: '⚡',
        plc: '▤',
        vfd: '◉',
        servo: '◎',
        maintenance: '⚙',
        robotics: '🤖',
        reference: '▣'
    };

    /* TECHNICAL SEARCH KEYWORDS */

    const keywords = {

        'Electrical Calculators':
            'ohm ohms law voltage current amps amperage resistance watts power horsepower hp transformer overload voltage drop power factor heater 4-20 mA analog scaling',
        'Motor Wiring Diagrams':
            'three phase motor 3 phase single phase delta wye star nine lead twelve lead connections high low voltage',
        'Industrial Control Diagrams':
            'contactor relay starter overload control circuit sensors proximity photoeye pnp npn safety switch',
        'Conduit & Wire Sizing':
            'emt conduit bending offset multiplier saddle ampacity awg conductor cable sizing wire gauge',
        'NEC Code Reference':
            'national electrical code nfpa 70 articles grounding bonding electrical installation',
        'Electrical Troubleshooting':
            'short circuit open circuit fuse breaker voltage continuity ground fault',
        'Advanced Electrical Diagnostics':
            'multimeter resistance insulation phase loss measurements diagnostic testing',
        'Electrical Troubleshooting Simulator':
            'sensor heater reversing motor starter analog safety circuit electrical training fault simulation',
        'Industrial Wiring Lab':
            'wire wiring bench circuit components relay contactor power supply virtual',
        'Sequential Logic Simulator':
            'sequence conveyor photoeye PE1 cylinder studio 5000 machine training',
        'Timers & Counters':
            'TON TOF RTO CTU CTD timer counter on delay off delay retentive accumulator preset done bit',
        'Ladder Logic Builder':
            'XIC XIO OTE OTL OTU rung contacts coil ladder programming tags logic',
        'PLC Troubleshooting':
            'processor fault input output io module communication diagnostics plc',
        'Programming & Communications':
            'studio 5000 rslogix rslinx ethernet ip upload download online programming allen bradley',
        'PLC Wiring Diagrams':
            'digital input output analog sourcing sinking pnp npn wiring 24v',
        'PowerFlex Fault Library':
            'allen bradley rockwell powerflex 525 753 drive fault error code',
        'Drive Diagnostics':
            'vfd drive troubleshooting overcurrent overvoltage undervoltage motor faults',
        'Motor & VFD Calculators':
            'rpm speed frequency hertz hz slip motor poles synchronous speed',
        'Drive Wiring Diagrams':
            'vfd terminals input output analog start stop motor wiring',
        'VFD Control Circuit Simulator':
            'drive start stop relay speed control circuit simulation',
        'Servo Position Simulator':
            'axis travel position velocity acceleration servo motion',
        'Kinetix Fault Finder':
            'rockwell allen bradley kinetix servo error alarm fault codes',
        'Feedback & Encoders':
            'encoder resolver incremental absolute feedback quadrature position signals',
        'Holding Brakes':
            'servo brake holding motor brake release',
        'Motion Programming':
            'motion axis positioning homing jog move programming',
        'Equipment Troubleshooting':
            'machine failure maintenance motor equipment conveyor diagnostics',
        'Mechanical Reference':
            'bearing gearbox belt chain coupling alignment lubrication mechanical',
        'Pneumatics':
            'air cylinder solenoid valve pressure psi regulator pneumatic actuator',
        'Safety & LOTO':
            'lockout tagout loto electrical safety ppe isolation stored energy osha',
        'Robot Arm Simulator':
            'robot gripper pick place joint arm simulation',
        'PLC ⇄ Robot Handshake':
            'handshake signals communications robot plc ready busy complete',
        'Robot Fault Finder':
            'robot fault error alarm diagnostics',
        'Robot I/O Diagnostics':
            'robot input output io signals troubleshooting',
        'Robot Safety Basics':
            'robot safety guarding interlock emergency stop',
        'Robot Programming & Coordinates':
            'robot programming coordinates tcp tool frame axes',
        'NEC Code Index':
            'national electrical code nfpa 70 article grounding bonding electrical installation',
        'Electrical Symbols':
            'schematic symbols relay contactor resistor fuse diagram',
        'Wiring Color Codes':
            'wire colors conductor identification phase neutral ground',
        'Schematic Reading':
            'schematic blueprint electrical diagram reading drawing',
        'Field Notes':
            'notes observations maintenance records'
    };

    /* NORMALIZE SEARCH TEXT */

    function normalize(value) {
        return String(value)
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, ' ')
            .trim();
    }

    /* BUILD INDEX FROM EXISTING APP REGISTRY */

    function buildIndex() {
        return Object.entries(modules).flatMap(
            ([section, module]) =>
                module.tools.map(tool => ({
                    section: section,
                    title: module.title,
                    tool: tool,
                    icon: icons[section] || '▣',
                    searchable: normalize(
                        tool + ' ' +
                        module.title + ' ' +
                        (keywords[tool] || '')
                    )
                }))
        );
    }

    /* SEARCH RANKING */

    function searchTools(query) {
        const normalized = normalize(query);
        if (!normalized) return [];
        const words = normalized.split(/\s+/);
        const index = buildIndex();
        const matches = index
            .map(item => {
                const searchableWords =
                    item.searchable.split(/\s+/);
                const matchesAll = words.every(word =>
                    word.length <= 3
                        ? searchableWords.some(
                            value => value.startsWith(word)
                        )
                        : item.searchable.includes(word)
                );
                if (!matchesAll) return null;
                const name = normalize(item.tool);
                let score = 0;
                if (name === normalized) score += 100;
                if (name.startsWith(normalized)) score += 50;
                if (name.includes(normalized)) score += 30;
                words.forEach(word => {
                    if (name.includes(word)) score += 5;
                });
                return { ...item, score };
            })
            .filter(Boolean)
            .sort((a, b) => b.score - a.score);

        /* ROUTE FAULT CODE SEARCHES TO LIBRARY */

        if (/^f\s*\d{2,4}$/i.test(query.trim())) {
            const faultLibrary = index.find(item =>
                item.section === 'vfd' &&
                item.tool === 'PowerFlex Fault Library'
            );
            if (faultLibrary) {
                return [{
                    ...faultLibrary,
                    hint: 'Open library to look up ' +
                        query.toUpperCase()
                }];
            }
        }

        /* ROUTE NEC ARTICLE SEARCHES */

        if (/^(?:(?:nec|article)\s*)?\d{3}(?:\.\d+)?$/i
            .test(query.trim())) {
            const necLibrary = index.find(item =>
                item.section === 'reference' &&
                item.tool === 'NEC Code Index'
            );
            if (necLibrary) {
                return [{
                    ...necLibrary,
                    hint: 'Open NEC index to look up ' + query
                }];
            }
        }
        return matches;
    }

    /* OPEN SELECTED TOOL */

    function openTool(item) {
        if (!modules[item.section] ||
            !modules[item.section].tools.includes(item.tool)) {
            return;
        }
        state.section = item.section;
        state.tool = item.tool;
        document.getElementById('searchTools').value = '';
        input.value = '';
        closeResults();
        clear.hidden = true;
        renderAll();
        const heading = document.getElementById('pageTitle');
        if (heading) {
            heading.setAttribute('tabindex', '-1');
            heading.focus({ preventScroll: true });
            heading.scrollIntoView({
                block: 'start'
            });
        }
    }

    /* CREATE SEARCH RESULT */

    function createResult(item) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'mttSearchResult';
        const icon = document.createElement('span');
        icon.className = 'mttSearchResultIcon';
        icon.textContent = item.icon;
        icon.setAttribute('aria-hidden', 'true');
        const text = document.createElement('span');
        text.className = 'mttSearchResultText';
        const title = document.createElement('strong');
        title.textContent = item.tool;
        const category = document.createElement('small');
        category.textContent = item.hint || item.title;
        const arrow = document.createElement('span');
        arrow.className = 'mttSearchArrow';
        arrow.textContent = '›';
        arrow.setAttribute('aria-hidden', 'true');
        text.append(title, category);
        button.append(icon, text, arrow);
        button.addEventListener('click', () => {
            openTool(item);
        });
        return button;
    }

    /* RENDER RESULTS */

    function renderResults() {
        const query = input.value.trim();
        clear.hidden = !query;
        list.replaceChildren();
        if (!query) {
            closeResults();
            return;
        }
        const matches = searchTools(query);
        results.hidden = false;
        count.textContent =
            matches.length + ' matching ' +
            (matches.length === 1 ? 'tool' : 'tools');
        if (!matches.length) {
            const empty = document.createElement('div');
            empty.className = 'mttSearchEmpty';
            empty.textContent =
                'No matching tools. Try another keyword.';
            list.appendChild(empty);
            return;
        }
        matches.forEach(item => {
            list.appendChild(createResult(item));
        });
    }
    function closeResults() {
        results.hidden = true;
    }

    /* EVENTS */

    input.addEventListener('input', renderResults);
    input.addEventListener('focus', renderResults);
    clear.addEventListener('click', () => {
        input.value = '';
        clear.hidden = true;
        closeResults();
        input.focus();
    });
    container.addEventListener('keydown', event => {
        if (event.key === 'Escape') {
            closeResults();
            return;
        }
        if (event.key === 'Enter' &&
            event.target === input &&
            !results.hidden) {
            const firstResult =
                list.querySelector('.mttSearchResult');
            if (firstResult) {
                event.preventDefault();
                firstResult.click();
            }
        }
    });
    document.addEventListener('click', event => {
        if (!container.contains(event.target)) {
            closeResults();
        }
    });
})();
