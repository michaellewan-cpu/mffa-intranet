/* ============================================================
   MFFA INTRANET — main.js
   Shared utilities loaded on every page
   ============================================================ */

'use strict';

/* ── Active nav highlighting ─────────────────────────────────── */
(function highlightNav() {
  const path = window.location.pathname;
  const filename = path.split('/').pop() || 'index.html';

  document.querySelectorAll('.nav-link').forEach(link => {
    const href = link.getAttribute('href');
    const linkFile = href.split('/').pop();

    const isHome = (filename === 'index.html' || filename === '') && linkFile === 'index.html';
    const isMatch = linkFile === filename;

    if (isHome || isMatch) {
      link.classList.add('active');
      link.setAttribute('aria-current', 'page');
    }
  });
})();

/* ── Sidebar year ────────────────────────────────────────────── */
const yearEl = document.getElementById('sidebar-year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

/* ── Mobile sidebar toggle ───────────────────────────────────── */
(function initSidebar() {
  const sidebar = document.getElementById('sidebar');
  const toggle  = document.getElementById('menu-toggle');
  if (!sidebar || !toggle) return;

  let overlay = null;

  function openSidebar() {
    sidebar.classList.add('open');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.className = 'sidebar-overlay';
      document.body.appendChild(overlay);
      overlay.addEventListener('click', closeSidebar);
    }
    overlay.classList.add('visible');
    document.body.style.overflow = 'hidden';
  }

  function closeSidebar() {
    sidebar.classList.remove('open');
    if (overlay) overlay.classList.remove('visible');
    document.body.style.overflow = '';
  }

  toggle.addEventListener('click', openSidebar);

  // Close on nav link click (mobile)
  sidebar.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', closeSidebar);
  });
})();

/* ── Shared utilities ────────────────────────────────────────── */

/**
 * Fetch JSON from a path. Returns parsed data or throws.
 */
async function fetchJSON(path) {
  const res = await fetch(path);
  if (!res.ok) throw new Error(`Failed to load ${path} (${res.status})`);
  return res.json();
}

/**
 * Debounce a function call.
 */
function debounce(fn, delay = 220) {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
}

/**
 * Escape HTML entities to prevent XSS when inserting JSON data into innerHTML.
 */
function escapeHTML(str) {
  if (str == null) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/**
 * Normalise a string for search comparison.
 */
function normalise(str) {
  return String(str || '').toLowerCase().trim();
}
