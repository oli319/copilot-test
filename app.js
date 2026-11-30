const app = document.querySelector('#app');
const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const state = { search: '', location: '', condition: '' };
let artworks = [];

const escapeHTML = value => String(value).replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[character]);

const conservationNeeded = artwork => ['Fair', 'Poor'].includes(artwork.condition);
const formatNumber = number => String(number).padStart(2, '0');
const placeholder = (index, extraClass = '') => `<div class="art-placeholder tone-${index % 8} ${extraClass}" aria-hidden="true"><span>✳</span></div>`;

function card(artwork) {
  const index = artworks.indexOf(artwork);
  return `<a class="art-card" href="#artwork/${encodeURIComponent(artwork.id)}">
    ${placeholder(index)}
    <div class="card-meta"><span>NO. ${formatNumber(index + 1)}</span><span>${escapeHTML(artwork.year)}</span></div>
    <h3>${escapeHTML(artwork.title)}</h3>
    <p class="artist">${escapeHTML(artwork.artist)}</p>
    <div class="card-bottom"><span>${escapeHTML(artwork.medium)}</span><span aria-hidden="true">↗</span></div>
  </a>`;
}

function options(values, selected, label) {
  return `<option value="">All ${label}</option>` + values.map(value =>
    `<option value="${escapeHTML(value)}"${value === selected ? ' selected' : ''}>${escapeHTML(value)}</option>`
  ).join('');
}

function collection() {
  app.innerHTML = `
    <div class="breadcrumb">YOUR COLLECTION <span>/</span> <b>ALL WORKS</b></div>
    <section class="page-heading">
      <div><p class="eyebrow"><span></span> THE COLLECTION</p><h1>Art, thoughtfully<br><em>kept.</em></h1>
      <p class="intro">A personal catalogue of the works you hold close.<br class="desktop-only"> All in one beautifully considered place.</p></div>
      <div class="heading-note"><span class="heading-star">✳</span><p>A LITTLE SPACE FOR<br><strong>EXTRAORDINARY THINGS.</strong></p></div>
    </section>
    <section class="collection-section" aria-labelledby="collection-title">
      <div class="section-heading"><div><p class="eyebrow">EXPLORE THE ARCHIVE</p><h2 id="collection-title">All artworks <span class="count-pill">${formatNumber(artworks.length)}</span></h2></div><p>YOUR COLLECTION, AT A GLANCE</p></div>
      <div class="toolbar">
        <label class="search-wrap"><span aria-hidden="true">⌕</span><span class="sr-only">Search by title or artist</span><input id="search" type="search" placeholder="Search by artist or title..." value="${escapeHTML(state.search)}"></label>
        <div class="filters">
          <label><span class="sr-only">Filter by location</span><select id="location">${options([...new Set(artworks.map(a => a.location))].sort(), state.location, 'locations')}</select></label>
          <label><span class="sr-only">Filter by condition</span><select id="condition">${options(['Excellent', 'Good', 'Fair', 'Poor'], state.condition, 'conditions')}</select></label>
        </div>
      </div>
      <div class="results-bar"><span id="results-count" aria-live="polite"></span><span>CURATED WITH CARE <span class="small-star">✳</span></span></div>
      <div id="art-grid" class="art-grid"></div>
      <p id="empty-state" class="empty-state" hidden>No artworks found. Try a different search or filter.</p>
    </section>`;

  const update = () => {
    const query = state.search.trim().toLocaleLowerCase();
    const filtered = artworks.filter(artwork =>
      (!query || `${artwork.title} ${artwork.artist}`.toLocaleLowerCase().includes(query)) &&
      (!state.location || artwork.location === state.location) &&
      (!state.condition || artwork.condition === state.condition)
    );
    document.querySelector('#art-grid').innerHTML = filtered.map(card).join('');
    document.querySelector('#results-count').textContent = `SHOWING ${filtered.length} OF ${artworks.length} WORKS`;
    document.querySelector('#empty-state').hidden = filtered.length !== 0;
  };
  document.querySelector('#search').addEventListener('input', event => { state.search = event.target.value; update(); });
  document.querySelector('#location').addEventListener('change', event => { state.location = event.target.value; update(); });
  document.querySelector('#condition').addEventListener('change', event => { state.condition = event.target.value; update(); });
  update();
}

function detail(id) {
  const artwork = artworks.find(item => item.id === id);
  if (!artwork) {
    app.innerHTML = `<div class="message"><p class="eyebrow">NOT FOUND</p><h1>Artwork not found.</h1><p>This work isn’t in the collection.</p><a class="text-link" href="#collection">← Back to collection</a></div>`;
    return;
  }
  const index = artworks.indexOf(artwork);
  document.title = `${artwork.title} — The Private Collection`;
  app.innerHTML = `
    <div class="breadcrumb"><a href="#collection">YOUR COLLECTION</a> <span>/</span> <b>${escapeHTML(artwork.title.toUpperCase())}</b></div>
    <a class="back-link" href="#collection">← <span>BACK TO COLLECTION</span></a>
    <section class="detail-layout">
      <div>${placeholder(index, 'detail-placeholder')}<div class="placeholder-caption"><span>ARTWORK NO. ${formatNumber(index + 1)}</span><span>IMAGE PLACEHOLDER</span></div></div>
      <div class="detail-content">
        <p class="eyebrow"><span></span> THE COLLECTION / ${formatNumber(index + 1)}</p>
        <h1>${escapeHTML(artwork.title)}</h1><p class="detail-artist">by ${escapeHTML(artwork.artist)}</p>
        <p class="detail-note">${escapeHTML(artwork.note)}</p>
        <h2 class="detail-section-title">Artwork details</h2>
        <dl class="details-list">
          <div><dt>Artist</dt><dd>${escapeHTML(artwork.artist)}</dd></div>
          <div><dt>Year</dt><dd>${escapeHTML(artwork.year)}</dd></div>
          <div><dt>Medium</dt><dd>${escapeHTML(artwork.medium)}</dd></div>
          <div><dt>Size</dt><dd>${escapeHTML(artwork.size)}</dd></div>
          <div><dt>Storage location</dt><dd>${escapeHTML(artwork.location)}</dd></div>
          <div><dt>Condition</dt><dd><span class="condition ${conservationNeeded(artwork) ? 'needs-care' : ''}">${escapeHTML(artwork.condition)}</span></dd></div>
          <div><dt>Insured value</dt><dd>${currency.format(artwork.insuredValue)}</dd></div>
        </dl>
      </div>
    </section>`;
}

function summary() {
  const total = artworks.reduce((sum, artwork) => sum + artwork.insuredValue, 0);
  const locations = [...new Set(artworks.map(artwork => artwork.location))].sort();
  const needsCare = artworks.filter(conservationNeeded);
  document.title = 'Overview — The Private Collection';
  app.innerHTML = `
    <div class="breadcrumb">YOUR COLLECTION <span>/</span> <b>OVERVIEW</b></div>
    <section class="summary-heading"><p class="eyebrow"><span></span> COLLECTION OVERVIEW</p><h1>The bigger <em>picture.</em></h1><p class="intro">A thoughtful overview of your collection, all in one place.</p></section>
    <section class="summary-stats" aria-label="Collection statistics">
      <div class="stat-feature"><p class="eyebrow">TOTAL INSURED VALUE</p><strong>${currency.format(total)}</strong><p>Across your entire collection</p><span aria-hidden="true">✳</span></div>
      <div class="stat"><p class="eyebrow">ARTWORKS</p><strong>${formatNumber(artworks.length)}</strong><p>Works in your collection</p></div>
      <div class="stat"><p class="eyebrow">NEEDING ATTENTION</p><strong>${formatNumber(needsCare.length)}</strong><p>Works to review</p></div>
    </section>
    <div class="summary-columns">
      <section class="summary-panel"><p class="eyebrow">THE COLLECTION</p><h2>Value by location</h2><p class="panel-intro">Where your collection is kept.</p>
        <div class="location-list">${locations.map(location => {
          const works = artworks.filter(artwork => artwork.location === location);
          const value = works.reduce((sum, artwork) => sum + artwork.insuredValue, 0);
          return `<div class="location-row"><div><strong>${escapeHTML(location)}</strong><small>${works.length} ${works.length === 1 ? 'work' : 'works'}</small></div><span>${currency.format(value)}</span></div>`;
        }).join('')}</div>
      </section>
      <section class="summary-panel"><p class="eyebrow">CARE &amp; CONSERVATION</p><h2>Works to look after</h2><p class="panel-intro">Works in fair or poor condition that may need attention.</p>
        <div class="care-list">${needsCare.length ? needsCare.map(artwork => `<a href="#artwork/${encodeURIComponent(artwork.id)}" class="care-row">${placeholder(artworks.indexOf(artwork))}<div><strong>${escapeHTML(artwork.title)}</strong><small>${escapeHTML(artwork.artist)}</small></div><span class="condition needs-care">${escapeHTML(artwork.condition)}</span><span aria-hidden="true">↗</span></a>`).join('') : '<p>No works currently need conservation.</p>'}</div>
      </section>
    </div>`;
}

function render() {
  const hash = window.location.hash.slice(1) || 'collection';
  const isSummary = hash === 'summary';
  document.querySelectorAll('[data-nav]').forEach(link => {
    const active = link.dataset.nav === (isSummary ? 'summary' : 'collection');
    if (active) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  document.title = 'Collection — The Private Collection';
  if (isSummary) summary();
  else if (hash.startsWith('artwork/')) {
    let id;
    try { id = decodeURIComponent(hash.slice(8)); } catch { id = ''; }
    detail(id);
  } else collection();
  window.scrollTo(0, 0);
}

fetch('artworks.json')
  .then(response => {
    if (!response.ok) throw new Error('Unable to load collection');
    return response.json();
  })
  .then(data => {
    artworks = data;
    window.addEventListener('hashchange', render);
    render();
  })
  .catch(() => {
    app.innerHTML = '<div class="message"><p class="eyebrow">COLLECTION UNAVAILABLE</p><h1>Something went wrong.</h1><p>We couldn’t load the artwork data. Please try refreshing the page.</p></div>';
  });
