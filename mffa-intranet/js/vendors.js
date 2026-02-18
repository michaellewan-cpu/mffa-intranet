/* ============================================================
   MFFA INTRANET — vendors.js
   Vendor directory: load, render, search, category filter
   ============================================================ */

'use strict';

let allVendors = [];

async function init() {
  const grid     = document.getElementById('vendors-grid');
  const chipBar  = document.getElementById('category-chips');
  const searchEl = document.getElementById('vendor-search');
  const sortEl   = document.getElementById('vendor-sort');
  const countEl  = document.getElementById('result-count');

  try {
    allVendors = await fetchJSON('data/vendors.json');
  } catch (e) {
    grid.innerHTML = `<div class="empty-state">
      <span class="empty-state__icon">⚠️</span>
      Could not load vendor data. Please try again.
    </div>`;
    return;
  }

  // Build category chips
  const categories = ['All', ...new Set(allVendors.map(v => v.category).sort())];
  chipBar.innerHTML = categories.map(cat => `
    <button class="chip${cat === 'All' ? ' chip--active' : ''}" data-cat="${escapeHTML(cat)}">
      ${escapeHTML(cat)}
    </button>
  `).join('');

  chipBar.querySelectorAll('.chip').forEach(btn => {
    btn.addEventListener('click', () => {
      chipBar.querySelectorAll('.chip').forEach(c => c.classList.remove('chip--active'));
      btn.classList.add('chip--active');
      filterAndSort();
    });
  });

  function getActiveCategory() {
    const active = chipBar.querySelector('.chip--active');
    return active ? active.dataset.cat : 'All';
  }

  function render(list) {
    countEl.textContent = `${list.length} ${list.length === 1 ? 'partner' : 'partners'}`;

    if (list.length === 0) {
      grid.innerHTML = `<div class="empty-state">
        <span class="empty-state__icon">🔍</span>
        No vendors match your search.
      </div>`;
      return;
    }

    grid.innerHTML = list.map(v => {
      const contacts = v.contacts.filter(c => c.email);
      return `
        <article class="card member-card">
          <header class="member-card__header">
            <div>
              <h2 class="member-card__name">${escapeHTML(v.name)}</h2>
              <span class="badge badge--partner">${escapeHTML(v.category)}</span>
            </div>
            <div class="member-card__meta">
              ${v.website ? `<a href="${escapeHTML(v.website)}" target="_blank" rel="noopener" class="member-card__website">Website ↗</a>` : ''}
            </div>
          </header>

          ${v.description ? `<p class="vendor-card__desc">${escapeHTML(v.description)}</p>` : ''}

          <div class="member-card__contacts">
            ${contacts.map(c => `
              <div class="contact-row">
                <div>
                  <span class="contact-row__name">${escapeHTML(c.name || '—')}</span>
                  ${c.phone ? `<span class="contact-row__phone">${escapeHTML(c.phone)}</span>` : ''}
                </div>
                <a href="mailto:${escapeHTML(c.email)}" class="contact-row__email">${escapeHTML(c.email)}</a>
              </div>
            `).join('')}
          </div>
        </article>
      `;
    }).join('');
  }

  function filterAndSort() {
    const q   = normalise(searchEl.value);
    const cat = getActiveCategory();
    const sortBy = sortEl.value;

    let result = allVendors.filter(v => {
      const matchCat    = cat === 'All' || v.category === cat;
      if (!matchCat) return false;
      if (!q) return true;
      const hay = [
        v.name, v.category, v.description,
        ...v.contacts.map(c => `${c.name} ${c.email}`)
      ].join(' ');
      return normalise(hay).includes(q);
    });

    if (sortBy === 'name-asc')  result.sort((a, b) => a.name.localeCompare(b.name));
    if (sortBy === 'name-desc') result.sort((a, b) => b.name.localeCompare(a.name));

    render(result);
  }

  searchEl.addEventListener('input', debounce(filterAndSort));
  sortEl.addEventListener('change', filterAndSort);

  filterAndSort();
}

document.addEventListener('DOMContentLoaded', init);
