// <sheet-fold> lets the long character sheet be folded away on narrow screens,
// so a phone reaches the posts quickly. CSS decides when the toggle shows;
// without JavaScript the sheet is simply always open.
customElements.define(
  'sheet-fold',
  class extends HTMLElement {
    connectedCallback() {
      const toggle = this.querySelector('[data-fold-toggle]');
      if (!toggle || this.dataset.ready) return;
      this.dataset.ready = 'true';
      toggle.hidden = false;

      toggle.addEventListener('click', () => {
        const open = this.toggleAttribute('data-open');
        toggle.setAttribute('aria-expanded', String(open));
      });
    }
  }
);
