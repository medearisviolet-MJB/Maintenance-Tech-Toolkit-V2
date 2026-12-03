
'use strict';

// MTT V2 — collapsible Electrical calculators.
// Moves existing DOM nodes; does not recreate their controls.

function electricalAccordionInit() {
  const root = document.querySelector('#electricalCalculators');
  const grid = root && root.querySelector('.calcGrid');

  if (!grid || grid.dataset.mttAccordion === '1') return;

  const cards = Array.from(grid.children).filter(card => {
    if (!card.matches('div, article, section, form')) return false;
    
    const heading = card.querySelector(
      'h3, h4, h5, .calcTitle, .calc-title, .calculator-title'
    );

    const hasControls = card.querySelector(
      'input, select, button'
    );

    return Boolean(heading && hasControls);
  });

  // Do not alter unfamiliar layouts.
  if (cards.length < 3) {
    console.info(
      'Electrical accordion: calculator cards not recognized. No changes made.'
    );
    return;
  }

  cards.forEach((card, index) => {
    const heading = card.querySelector(
      'h3, h4, h5, .calcTitle, .calc-title, .calculator-title'
    );

    const title = heading.textContent
      .replace(/\s+/g, ' ')
      .trim();

    const details = document.createElement('details');
    details.className = 'mttCalcDetails';

    const summary = document.createElement('summary');
    summary.textContent =
      title || `Calculator ${index + 1}`;

    details.appendChild(summary);

    // Preserve existing calculator nodes and listeners.
    grid.insertBefore(details, card);
    details.appendChild(card);
  });

  grid.classList.add('mttCalcAccordion');
  grid.dataset.mttAccordion = '1';

  console.info(
    `Electrical accordion: ${cards.length} calculators made collapsible.`
  );
}
