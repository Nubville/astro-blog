/**
 * Filters the consumables table by type and role. The page already shows every row, so this only hides
 * rows: with no box ticked in a group, everything in that group shows. Types and roles combine with AND
 * between the groups and OR inside one. The result count sits in a live region so a screen reader hears it.
 */
class ConsumableFilter extends HTMLElement {
  connectedCallback() {
    this.form = this.querySelector('form');
    this.rows = [...this.querySelectorAll('tbody tr')];
    this.count = this.querySelector('[data-count]');
    this.empty = this.querySelector('[data-empty]');
    if (!this.form || !this.count) return;
    this.form.hidden = false;
    this.form.addEventListener('change', () => this.apply());
    // The boxes clear after the reset event, so look at them on the next turn.
    this.form.addEventListener('reset', () => setTimeout(() => this.apply(), 0));
    this.apply();
  }

  chosen(name) {
    return [...this.form.querySelectorAll(`input[name="${name}"]:checked`)].map((box) => box.value);
  }

  apply() {
    const types = this.chosen('type');
    const roles = this.chosen('role');
    let shown = 0;
    for (const row of this.rows) {
      const rowRoles = (row.dataset.roles || '').split(' ');
      const show =
        (!types.length || types.includes(row.dataset.type)) &&
        (!roles.length || roles.some((role) => rowRoles.includes(role)));
      row.hidden = !show;
      if (show) shown += 1;
    }
    const total = this.rows.length;
    this.count.textContent =
      shown === total ? `Showing all ${total} items` : `Showing ${shown} of ${total} items`;
    if (this.empty) this.empty.hidden = shown > 0;
  }
}

customElements.define('consumable-filter', ConsumableFilter);
