/* ============================================================
   MFFA INTRANET — resources.js
   Shared resources: load, render by category, search
   ============================================================ */

'use strict';

const FILE_ICONS = {
  pdf:    '📄',
  docx:   '📝',
  doc:    '📝',
  xlsx:   '📊',
  xls:    '📊',
  pptx:   '📊',
  ppt:    '📊',
  video:  '🎬',
  link:   '🔗',
};

function getIcon(fileType) {
  return FILE_ICONS[(fileType || '').toLowerCase()] || '📁';
}

async function init() {
  const container = document.getElementById('resources-container');
  const searchEl  = document.getElementById('resource-search');

  let categories;
  try {
    categories = await fetchJSON('data/resources.json');
  } catch (e) {
    container.innerHTML = `<div class="empty-state">
      <span class="empty-state__icon">⚠️</span>
      Could not load resources. Please try again.
    </div>`;
    return;
  }

  function render(query = '') {
    const q = normalise(query);

    const filtered = categories.map(cat => ({
      ...cat,
      resources: cat.resources.filter(r =>
        !q ||
        normalise(r.title).includes(q) ||
        normalise(r.description).includes(q)
      )
    })).filter(cat => cat.resources.length > 0);

    if (filtered.length === 0) {
      container.innerHTML = `<div class="empty-state">
        <span class="empty-state__icon">🔍</span>
        No resources match your search.
      </div>`;
      return;
    }

    container.innerHTML = filtered.map(cat => `
      <section class="resource-category">
        <h2 class="resource-category__title">${escapeHTML(cat.name)}</h2>
        <div class="resource-list">
          ${cat.resources.map(r => {
            const isPlaceholder = !r.url || r.url === '#';
            const tag = isPlaceholder ? 'div' : 'a';
            const href = isPlaceholder ? '' : `href="${escapeHTML(r.url)}" target="_blank" rel="noopener"`;
            return `
              <${tag} ${href} class="resource-item${isPlaceholder ? ' resource-item--placeholder' : ''}">
                <span class="resource-item__icon">${getIcon(r.fileType)}</span>
                <div class="resource-item__body">
                  <strong class="resource-item__title">${escapeHTML(r.title)}</strong>
                  <p class="resource-item__desc">${escapeHTML(r.description)}</p>
                  <span class="resource-item__meta">
                    Added ${escapeHTML(r.dateAdded)}${r.fileType ? ' · ' + escapeHTML(r.fileType.toUpperCase()) : ''}
                    ${isPlaceholder ? ' · <em>Link coming soon</em>' : ''}
                  </span>
                </div>
                <span class="resource-item__arrow">${isPlaceholder ? '' : '↗'}</span>
              </${tag}>
            `;
          }).join('')}
        </div>
      </section>
    `).join('');
  }

  searchEl.addEventListener('input', debounce(e => render(e.target.value)));
  render();
}

document.addEventListener('DOMContentLoaded', init);
