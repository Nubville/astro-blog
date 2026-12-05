// <ability-dice> turns the character sheet's ability scores into d20 checks.
// Without JavaScript they stay plain scores, so no button is ever left dead.
customElements.define(
  'ability-dice',
  class extends HTMLElement {
    connectedCallback() {
      if (this.dataset.ready) return;
      this.dataset.ready = 'true';
      const status = this.querySelector('[role="status"]');

      for (const item of this.querySelectorAll('[data-ability]')) {
        const { ability, modifier } = item.dataset;
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'ability-button';
        // The name comes from the content, so what's read starts with what's
        // seen; the hidden text adds what the button does.
        const purpose = document.createElement('span');
        purpose.className = 'visually-hidden';
        purpose.textContent = `Roll a d20 ${ability} check`;
        button.append(...item.childNodes, purpose);
        button.addEventListener('click', () => {
          const roll = 1 + Math.floor(Math.random() * 20);
          const note = roll === 20 ? ' Natural 20!' : roll === 1 ? ' Natural 1.' : '';
          status.textContent = `${ability} check: ${roll} ${signed(modifier)} = ${roll + Number(modifier)}.${note}`;
        });
        item.append(button);
      }

      const hint = this.querySelector('[data-roll-hint]');
      if (hint) hint.hidden = false;
    }
  }
);

function signed(value) {
  return Number(value) < 0 ? `${value}` : `+${value}`;
}
