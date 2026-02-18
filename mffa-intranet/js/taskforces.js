/* ============================================================
   MFFA INTRANET — taskforces.js
   Task forces & committees: load and render cards
   ============================================================ */

'use strict';

async function init() {
  const container = document.getElementById('taskforces-container');

  let groups;
  try {
    groups = await fetchJSON('data/taskforces.json');
  } catch (e) {
    container.innerHTML = `<div class="empty-state">
      <span class="empty-state__icon">⚠️</span>
      Could not load task force data.
    </div>`;
    return;
  }

  const taskForces  = groups.filter(g => g.type === 'task-force');
  const committees  = groups.filter(g => g.type === 'committee');

  function renderGroup(list) {
    if (list.length === 0) return `<p class="empty-state">None listed yet.</p>`;
    return `<div class="card-grid">${list.map(g => `
      <article class="card tf-card">
        <div>
          <span class="badge badge--${g.type === 'task-force' ? 'taskforce' : 'committee'}">
            ${g.type === 'task-force' ? 'Task Force' : 'Committee'}
          </span>
        </div>
        <h3 class="tf-card__name">${escapeHTML(g.name)}</h3>
        <p class="tf-card__desc">${escapeHTML(g.description)}</p>

        ${g.chair && g.chair !== 'TBD' ? `
        <div class="tf-card__chair">
          <strong>Chair:</strong> ${escapeHTML(g.chair)}
        </div>` : ''}

        ${g.focusAreas && g.focusAreas.length ? `
        <div class="tf-card__focus">
          ${g.focusAreas.map(f => `<span class="tag">${escapeHTML(f)}</span>`).join('')}
        </div>` : ''}

        ${g.members && g.members.length ? `
        <div class="tf-card__members">
          <p class="tf-card__members-title">Members (${g.members.length})</p>
          <ul class="tf-card__member-list">
            ${g.members.map(m => `<li>• ${escapeHTML(m)}</li>`).join('')}
          </ul>
        </div>` : ''}
      </article>
    `).join('')}</div>`;
  }

  container.innerHTML = `
    <section class="tf-section" style="margin-bottom: 2.5rem;">
      <h2 class="section-heading">Task Forces</h2>
      ${renderGroup(taskForces)}
    </section>
    <section class="tf-section">
      <h2 class="section-heading">Committees</h2>
      ${renderGroup(committees)}
    </section>
  `;
}

document.addEventListener('DOMContentLoaded', init);
