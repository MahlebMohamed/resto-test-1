document.addEventListener('DOMContentLoaded', () => {
  buildMenu();
  initAccordion();
  initStickyNav();
  initSearch();
});

function buildMenu() {
  const container = document.getElementById('menu-sections');
  container.innerHTML = MENU.map((cat, i) => `
    <section class="cat-section" id="${cat.id}" aria-label="${cat.title}">
      <button class="cat-header" aria-expanded="${i === 0}" aria-controls="cat-body-${cat.id}">
        <div class="cat-header__left">
          <span class="cat-ornament">◆</span>
          <h2 class="cat-title">${cat.title}</h2>
        </div>
        <div class="cat-header__right">
          <span class="cat-count">${cat.items.length}</span>
          <span class="cat-arrow" aria-hidden="true"></span>
        </div>
      </button>
      <div class="cat-body" id="cat-body-${cat.id}" ${i === 0 ? '' : 'hidden'}>
        <ul class="item-list" role="list">
          ${cat.items.map(item => `
            <li class="item-row">
              <div class="item-main">
                <span class="item-name">${item.name}</span>
                <span class="item-dots" aria-hidden="true"></span>
                <span class="item-price">${typeof item.price === 'number' ? item.price.toLocaleString('fr-FR') : item.price} Da</span>
              </div>
              ${item.desc ? `<p class="item-desc">${item.desc}</p>` : ''}
            </li>
          `).join('')}
        </ul>
        ${cat.note ? `<p class="cat-note">N.B. ${cat.note}</p>` : ''}
      </div>
    </section>
  `).join('');
}

function initAccordion() {
  document.getElementById('menu-sections').addEventListener('click', e => {
    const btn = e.target.closest('.cat-header');
    if (!btn) return;

    const isExpanded = btn.getAttribute('aria-expanded') === 'true';
    const body = document.getElementById(btn.getAttribute('aria-controls'));

    // Close all
    document.querySelectorAll('.cat-header[aria-expanded="true"]').forEach(b => {
      b.setAttribute('aria-expanded', 'false');
      const bd = document.getElementById(b.getAttribute('aria-controls'));
      collapseBody(bd);
    });

    // Open clicked if it was closed
    if (!isExpanded) {
      btn.setAttribute('aria-expanded', 'true');
      expandBody(body);

      // Scroll into view after animation
      setTimeout(() => {
        btn.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 50);
    }
  });
}

function expandBody(el) {
  el.removeAttribute('hidden');
  el.style.maxHeight = '0';
  el.style.overflow = 'hidden';
  el.style.transition = 'max-height 0.35s cubic-bezier(0.4, 0, 0.2, 1)';
  requestAnimationFrame(() => {
    el.style.maxHeight = el.scrollHeight + 'px';
  });
  el.addEventListener('transitionend', () => {
    el.style.maxHeight = '';
    el.style.overflow = '';
    el.style.transition = '';
  }, { once: true });
}

function collapseBody(el) {
  el.style.maxHeight = el.scrollHeight + 'px';
  el.style.overflow = 'hidden';
  el.style.transition = 'max-height 0.3s cubic-bezier(0.4, 0, 0.2, 1)';
  requestAnimationFrame(() => {
    el.style.maxHeight = '0';
  });
  el.addEventListener('transitionend', () => {
    el.setAttribute('hidden', '');
    el.style.maxHeight = '';
    el.style.overflow = '';
    el.style.transition = '';
  }, { once: true });
}

function initStickyNav() {
  const nav = document.getElementById('category-nav');
  const menuSections = document.getElementById('menu-sections');

  if (!nav || !menuSections) return;

  // Populate nav pills
  nav.innerHTML = MENU.map((cat, i) => `
    <a href="#${cat.id}" class="nav-pill${i === 0 ? ' active' : ''}" data-cat="${cat.id}">
      ${cat.title}
    </a>
  `).join('');

  nav.addEventListener('click', e => {
    const pill = e.target.closest('.nav-pill');
    if (!pill) return;
    e.preventDefault();

    const catId = pill.dataset.cat;
    // Open that accordion
    const btn = document.querySelector(`#${catId} .cat-header`);
    if (btn && btn.getAttribute('aria-expanded') === 'false') {
      btn.click();
    }

    nav.querySelectorAll('.nav-pill').forEach(p => p.classList.remove('active'));
    pill.classList.add('active');

    // Scroll pill into view in nav
    pill.scrollIntoView({ inline: 'center', behavior: 'smooth' });
  });
}

function initSearch() {
  const btn = document.getElementById('search-btn');
  const overlay = document.getElementById('search-overlay');
  const input = document.getElementById('search-input');
  const results = document.getElementById('search-results');
  const closeBtn = document.getElementById('search-close');

  if (!btn || !overlay) return;

  btn.addEventListener('click', () => {
    overlay.classList.add('active');
    input.focus();
  });

  closeBtn.addEventListener('click', closeSearch);
  overlay.addEventListener('click', e => {
    if (e.target === overlay) closeSearch();
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeSearch();
  });

  input.addEventListener('input', () => {
    const q = input.value.trim().toLowerCase();
    if (q.length < 2) { results.innerHTML = ''; return; }

    const hits = [];
    MENU.forEach(cat => {
      cat.items.forEach(item => {
        if (item.name.toLowerCase().includes(q) || (item.desc && item.desc.toLowerCase().includes(q))) {
          hits.push({ ...item, category: cat.title, catId: cat.id });
        }
      });
    });

    if (hits.length === 0) {
      results.innerHTML = '<p class="search-empty">Aucun résultat</p>';
      return;
    }

    results.innerHTML = hits.map(h => `
      <a href="#${h.catId}" class="search-result" data-cat="${h.catId}">
        <div class="search-result__main">
          <span class="search-result__name">${highlight(h.name, q)}</span>
          <span class="search-result__price">${typeof h.price === 'number' ? h.price.toLocaleString('fr-FR') : h.price} Da</span>
        </div>
        <span class="search-result__cat">${h.category}</span>
        ${h.desc ? `<span class="search-result__desc">${h.desc}</span>` : ''}
      </a>
    `).join('');

    results.querySelectorAll('.search-result').forEach(r => {
      r.addEventListener('click', () => {
        closeSearch();
        const btn = document.querySelector(`#${r.dataset.cat} .cat-header`);
        if (btn && btn.getAttribute('aria-expanded') === 'false') btn.click();
      });
    });
  });

  function closeSearch() {
    overlay.classList.remove('active');
    input.value = '';
    results.innerHTML = '';
  }
}

function highlight(text, query) {
  const re = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
  return text.replace(re, '<mark>$1</mark>');
}
