/* ============================================================
   MFFA INTRANET — members.js
   Member directory: load, render, search, sort
   ============================================================ */

'use strict';

let allMembers = [];

async function init() {
  const grid      = document.getElementById('members-grid');
  const searchEl  = document.getElementById('member-search');
  const sortEl    = document.getElementById('member-sort');
  const countEl   = document.getElementById('result-count');

  try {
    allMembers = await fetchJSON('data/members.json');
  } catch (e) {
    grid.innerHTML = `<div class="empty-state">
      <span class="empty-state__icon">⚠️</span>
      Could not load member data. Please try again.
    </div>`;
    return;
  }

  function render(list) {
    countEl.textContent = `${list.length} ${list.length === 1 ? 'member' : 'members'}`;

    if (list.length === 0) {
      grid.innerHTML = `<div class="empty-state">
        <span class="empty-state__icon">🔍</span>
        No members match your search. Try a different term.
      </div>`;
      return;
    }

    grid.innerHTML = list.map(m => {
      const contacts = m.contacts.filter(c => c.email);
      return `
        <article class="card member-card">
          <header class="member-card__header">
            <div>
              <h2 class="member-card__name">${escapeHTML(m.name)}</h2>
              <span class="badge badge--${normalise(m.tier)}">${escapeHTML(m.tier)}</span>
            </div>
            <div class="member-card__meta">
              ${m.website ? `<a href="${escapeHTML(m.website)}" target="_blank" rel="noopener" class="member-card__website">Website ↗</a>` : ''}
            </div>
          </header>

          <div class="member-card__contacts">
            ${contacts.map(c => `
              <div class="contact-row">
                <span class="contact-row__name">${escapeHTML(c.name || '—')}</span>
                <a href="mailto:${escapeHTML(c.email)}" class="contact-row__email">${escapeHTML(c.email)}</a>
              </div>
            `).join('')}
          </div>
        </article>
      `;
    }).join('');
  }

  function filterAndSort() {
    const q      = normalise(searchEl.value);
    const sortBy = sortEl.value;

    let result = allMembers.filter(m => {
      if (!q) return true;
      const hay = [
        m.name,
        m.tier,
        ...m.contacts.map(c => `${c.name} ${c.email}`)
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
