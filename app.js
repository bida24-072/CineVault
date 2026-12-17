const WATCHLIST_KEY = 'cinevault_watchlist_v2';
const CUSTOM_KEY = 'cinevault_custom_v2';
const HISTORY_KEY = 'cinevault_history_v1';
const MAX_HISTORY = 6;
const CLASSIC_GENRES = ['All', 'Horror', 'Sci-Fi', 'Comedy', 'Classic TV', 'Animation'];

// State
let watchlist = JSON.parse(localStorage.getItem(WATCHLIST_KEY) || '[]');
let customItems = JSON.parse(localStorage.getItem(CUSTOM_KEY) || '[]');
let watchHistory = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
let activeTab = 'home';
let activeGenre = 'All';
let searchQuery = '';
let activeItemId = null;

// DOM Elements
const heroSection = document.getElementById('heroSection');
const heroTrailerBtn = document.getElementById('heroTrailerBtn');
const heroWatchlistBtn = document.getElementById('heroWatchlistBtn');
const filteredSection = document.getElementById('filteredSection');
const filteredHeading = document.getElementById('filteredHeading');
const genreFilters = document.getElementById('genreFilters');
const filteredGrid = document.getElementById('filteredGrid');
const emptyState = document.getElementById('emptyState');
const resetFilterBtn = document.getElementById('resetFilterBtn');

const sectionContinue = document.getElementById('sectionContinue');
const continueGrid = document.getElementById('continueGrid');
const clearHistoryBtn = document.getElementById('clearHistoryBtn');

const sectionMovies = document.getElementById('sectionMovies');
const sectionSeries = document.getElementById('sectionSeries');
const sectionClassics = document.getElementById('sectionClassics');
const sectionCustom = document.getElementById('sectionCustom');

const moviesGrid = document.getElementById('moviesGrid');
const seriesGrid = document.getElementById('seriesGrid');
const classicsGrid = document.getElementById('classicsGrid');
const customGrid = document.getElementById('customGrid');

const searchInput = document.getElementById('searchInput');
const brandLink = document.getElementById('brandLink');
const watchlistCountDesktop = document.getElementById('watchlistCountDesktop');
const watchlistCountMobile = document.getElementById('watchlistCountMobile');

const playerModal = document.getElementById('playerModal');
const closePlayerBtn = document.getElementById('closePlayerBtn');
const mediaContainer = document.getElementById('mediaContainer');
const modalType = document.getElementById('modalType');
const modalYear = document.getElementById('modalYear');
const modalRuntime = document.getElementById('modalRuntime');
const modalTitle = document.getElementById('modalTitle');
const modalRating = document.getElementById('modalRating');
const modalSynopsis = document.getElementById('modalSynopsis');
const modalDirector = document.getElementById('modalDirector');
const modalCast = document.getElementById('modalCast');
const modalWatchlistBtn = document.getElementById('modalWatchlistBtn');
const modalDeleteBtn = document.getElementById('modalDeleteBtn');
const modalWhereWrap = document.getElementById('modalWhereWrap');
const modalWhereLinks = document.getElementById('modalWhereLinks');

const addModal = document.getElementById('addModal');
const openAddModalBtn = document.getElementById('openAddModalBtn');
const closeAddModalBtn = document.getElementById('closeAddModalBtn');
const cancelAddBtn = document.getElementById('cancelAddBtn');
const addUrlForm = document.getElementById('addUrlForm');
const toast = document.getElementById('toast');

function saveWatchlist() {
  localStorage.setItem(WATCHLIST_KEY, JSON.stringify(watchlist));
  updateWatchlistCounts();
  updateHeroWatchlistButton();
}

function saveCustomItems() {
  localStorage.setItem(CUSTOM_KEY, JSON.stringify(customItems));
}

function saveWatchHistory() {
  localStorage.setItem(HISTORY_KEY, JSON.stringify(watchHistory));
}

function recordWatched(id) {
  if (!id) return;
  watchHistory = [id, ...watchHistory.filter(itemId => itemId !== id)].slice(0, MAX_HISTORY);
  saveWatchHistory();
}

function getContinueItems() {
  return watchHistory.map(id => findItemById(id)).filter(Boolean);
}

function getAllItems() {
  return [...CATALOG, ...customItems];
}

function findItemById(id) {
  return getAllItems().find(item => item.id === id) || null;
}

function isInWatchlist(id) {
  return watchlist.includes(id);
}

function toggleWatchlist(id) {
  if (!id) return;
  if (isInWatchlist(id)) {
    watchlist = watchlist.filter(itemId => itemId !== id);
    showToast('Removed from Watchlist');
  } else {
    watchlist.push(id);
    showToast('Saved to Watchlist');
  }
  saveWatchlist();
  renderAll();
  if (activeItemId === id) {
    updateModalWatchlistButton(id);
  }
}

function updateWatchlistCounts() {
  const text = `(${watchlist.length})`;
  if (watchlistCountDesktop) watchlistCountDesktop.textContent = text;
  if (watchlistCountMobile) watchlistCountMobile.textContent = text;
}

function updateHeroWatchlistButton() {
  if (!heroWatchlistBtn) return;
  const saved = isInWatchlist('dune-part-two');
  heroWatchlistBtn.textContent = saved ? 'In Watchlist' : '+ Watchlist';
}

function showToast(message) {
  if (!toast) return;
  toast.textContent = message;
  toast.classList.remove('hidden');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => {
    toast.classList.add('hidden');
  }, 2000);
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function parseYouTubeId(url) {
  if (!url) return null;
  const match = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  return match ? match[1] : null;
}

function renderGenrePills() {
  if (!genreFilters) return;
  genreFilters.innerHTML = '';
  CLASSIC_GENRES.forEach(genre => {
    const btn = document.createElement('button');
    const isActive = activeGenre === genre;
    btn.type = 'button';
    btn.textContent = genre;
    btn.className = `px-3 py-1.5 text-[12px] font-medium rounded-[3px] border transition cursor-pointer ${
      isActive
        ? 'bg-[#f4f4f5] text-[#0b0b0d] border-[#f4f4f5]'
        : 'bg-[#121216] text-[#a1a1aa] border-[#222226] hover:text-[#f4f4f5] hover:border-[#52525b]'
    }`;
    btn.addEventListener('click', () => {
      activeGenre = genre;
      renderAll();
    });
    genreFilters.appendChild(btn);
  });
}

function createPosterCard(item) {
  const card = document.createElement('article');
  card.className = 'poster-card flex flex-col cursor-pointer overflow-hidden group';

  const bg = item.posterTone || '#141418';
  const accent = item.posterAccent || '#d4d4d8';
  const code = item.posterCode || (item.mediaType === 'mp4' ? 'MP4' : item.mediaType === 'embed' ? 'PD' : 'YT');
  const saved = isInWatchlist(item.id);
  const badgeLabel = item.mediaType === 'mp4'
    ? 'Play MP4'
    : item.mediaType === 'embed'
      ? 'Archive'
      : (item.type === 'Series' ? 'Series' : 'Trailer');

  card.innerHTML = `
    <div class="relative aspect-[2/3] w-full p-4 flex flex-col justify-between border-b border-[#222226]" style="background-color: ${escapeHtml(bg)};">
      <div class="flex items-center justify-between text-[10px] uppercase tracking-[0.14em] text-[#8e8e93]">
        <span>${escapeHtml(code)}</span>
        <span>${escapeHtml(String(item.year || ''))}</span>
      </div>

      <div class="my-auto py-2">
        <div class="w-6 h-[1px] mb-3 opacity-60" style="background-color: ${escapeHtml(accent)};"></div>
        <h3 class="text-[15px] sm:text-[16px] font-semibold leading-snug tracking-tight clamp-2" style="color: ${escapeHtml(accent)};">
          ${escapeHtml(item.title)}
        </h3>
        <p class="text-[11px] text-[#8e8e93] mt-1.5 truncate">
          ${escapeHtml(item.director || item.type)}
        </p>
      </div>

      <div class="flex items-center justify-between text-[10px] uppercase tracking-[0.12em] text-[#a1a1aa] pt-2 border-t border-white/10">
        <span>${escapeHtml(badgeLabel)}</span>
        <button
          type="button"
          data-watchlist-id="${escapeHtml(item.id)}"
          class="watchlist-btn text-[11px] font-medium px-1.5 py-0.5 rounded-[2px] border transition cursor-pointer ${
            saved
              ? 'border-[#f4f4f5]/50 text-[#f4f4f5] bg-white/10'
              : 'border-white/15 text-[#a1a1aa] hover:text-[#f4f4f5] hover:border-white/40'
          }"
        >
          ${saved ? 'Saved' : '+ List'}
        </button>
      </div>
    </div>

    <div class="p-3 bg-[#121216] flex items-center justify-between gap-2">
      <span class="text-[12px] font-medium text-[#e4e4e7] truncate">${escapeHtml(item.title)}</span>
      <span class="text-[11px] text-[#8e8e93] shrink-0 tabular-nums">${escapeHtml(item.rating || '')}</span>
    </div>
  `;

  const wlBtn = card.querySelector('.watchlist-btn');
  if (wlBtn) {
    wlBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleWatchlist(item.id);
    });
  }

  card.addEventListener('click', () => {
    openPlayerModal(item.id);
  });

  return card;
}

function renderGrid(container, items) {
  if (!container) return;
  container.innerHTML = '';
  items.forEach(item => container.appendChild(createPosterCard(item)));
}

function updateNavActiveState() {
  document.querySelectorAll('.nav-tab').forEach(btn => {
    const isCurrent = !searchQuery && btn.dataset.tab === activeTab;
    btn.classList.toggle('text-[#f4f4f5]', isCurrent);
    btn.classList.toggle('text-[#8e8e93]', !isCurrent);
  });
}

function renderAll() {
  updateWatchlistCounts();
  updateHeroWatchlistButton();
  updateNavActiveState();

  const allItems = getAllItems();
  const q = searchQuery.trim().toLowerCase();

  if (customItems.length > 0 && !q && activeTab === 'home') {
    sectionCustom?.classList.remove('hidden');
    renderGrid(customGrid, customItems);
  } else {
    sectionCustom?.classList.add('hidden');
  }

  if (q || activeTab !== 'home') {
    heroSection?.classList.add('hidden');
    sectionContinue?.classList.add('hidden');
    sectionMovies?.classList.add('hidden');
    sectionSeries?.classList.add('hidden');
    sectionClassics?.classList.add('hidden');
    sectionCustom?.classList.add('hidden');
    filteredSection?.classList.remove('hidden');

    let matches = allItems;
    if (activeTab === 'movies') matches = allItems.filter(i => i.section === 'movies' || i.type === 'Movie');
    if (activeTab === 'series') matches = allItems.filter(i => i.section === 'series' || i.type === 'Series');
    if (activeTab === 'watchlist') matches = allItems.filter(i => isInWatchlist(i.id));

    if (activeTab === 'classics') {
      matches = allItems.filter(i => i.section === 'classics' || i.type === 'Free Classic');
      if (genreFilters) {
        genreFilters.classList.remove('hidden');
        genreFilters.classList.add('flex');
        renderGenrePills();
      }
      if (activeGenre !== 'All') {
        matches = matches.filter(i => (i.genre || '') === activeGenre);
      }
    } else if (genreFilters) {
      genreFilters.classList.add('hidden');
      genreFilters.classList.remove('flex');
    }

    if (q) {
      matches = matches.filter(i =>
        (i.title || '').toLowerCase().includes(q) ||
        (i.director || '').toLowerCase().includes(q) ||
        (i.cast || '').toLowerCase().includes(q) ||
        (i.type || '').toLowerCase().includes(q) ||
        (i.genre || '').toLowerCase().includes(q)
      );
    }

    if (filteredHeading) {
      if (q) {
        filteredHeading.textContent = `Search: "${searchQuery.trim()}" (${matches.length})`;
      } else {
        const labels = {
          movies: 'Movies',
          series: 'Series',
          classics: 'Free Full-Length Classics & Archive',
          watchlist: 'Your Watchlist'
        };
        filteredHeading.textContent = labels[activeTab] || 'Results';
      }
    }

    if (matches.length === 0) {
      filteredGrid?.classList.add('hidden');
      emptyState?.classList.remove('hidden');
    } else {
      emptyState?.classList.add('hidden');
      filteredGrid?.classList.remove('hidden');
      renderGrid(filteredGrid, matches);
    }
  } else {
    filteredSection?.classList.add('hidden');
    if (genreFilters) {
      genreFilters.classList.add('hidden');
      genreFilters.classList.remove('flex');
    }
    heroSection?.classList.remove('hidden');
    sectionMovies?.classList.remove('hidden');
    sectionSeries?.classList.remove('hidden');
    sectionClassics?.classList.remove('hidden');

    const continueItems = getContinueItems();
    if (continueItems.length > 0 && sectionContinue) {
      sectionContinue.classList.remove('hidden');
      renderGrid(continueGrid, continueItems);
    } else {
      sectionContinue?.classList.add('hidden');
    }

    renderGrid(moviesGrid, CATALOG.filter(i => i.section === 'movies'));
    renderGrid(seriesGrid, CATALOG.filter(i => i.section === 'series'));
    renderGrid(classicsGrid, CATALOG.filter(i => i.section === 'classics'));
  }
}

function updateModalWatchlistButton(id) {
  if (!modalWatchlistBtn) return;
  const saved = isInWatchlist(id);
  modalWatchlistBtn.textContent = saved ? 'Remove from Watchlist' : '+ Add to Watchlist';
}

function openPlayerModal(id) {
  const item = findItemById(id);
  if (!item) return;

  activeItemId = id;
  recordWatched(id);

  modalType.textContent = item.type || 'Title';
  modalYear.textContent = item.year || '';
  modalRuntime.textContent = item.runtime || '';
  modalTitle.textContent = item.title;
  modalRating.textContent = item.rating ? `Rating: ${item.rating}` : '';
  modalSynopsis.textContent = item.synopsis || 'No synopsis provided.';
  modalDirector.textContent = item.director || '—';
  modalCast.textContent = item.cast || '—';

  updateModalWatchlistButton(id);

  const isCustom = customItems.some(c => c.id === id);
  modalDeleteBtn?.classList.toggle('hidden', !isCustom);

  if (Array.isArray(item.whereToWatch) && item.whereToWatch.length > 0) {
    modalWhereWrap.classList.remove('hidden');
    modalWhereLinks.innerHTML = '';
    item.whereToWatch.forEach(platform => {
      const link = document.createElement('a');
      link.href = platform.url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.className = 'btn-secondary px-3 py-1.5 text-[12px] inline-flex items-center gap-1.5';
      link.innerHTML = `<span>${escapeHtml(platform.name)}</span><span class="text-[#8e8e93]">&#8599;</span>`;
      modalWhereLinks.appendChild(link);
    });
  } else {
    modalWhereWrap.classList.add('hidden');
    modalWhereLinks.innerHTML = '';
  }

  mediaContainer.innerHTML = '';
  if (item.mediaType === 'mp4' && item.mp4Url) {
    const video = document.createElement('video');
    video.src = item.mp4Url;
    video.controls = true;
    video.autoplay = true;
    video.playsInline = true;
    video.className = 'w-full h-full object-contain bg-black';
    mediaContainer.appendChild(video);
  } else if (item.mediaType === 'youtube' && item.youtubeId) {
    const iframe = document.createElement('iframe');
    iframe.src = `https://www.youtube.com/embed/${encodeURIComponent(item.youtubeId)}?autoplay=1&rel=0&modestbranding=1`;
    iframe.title = `${item.title} Player`;
    iframe.className = 'w-full h-full border-0';
    iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
    iframe.allowFullscreen = true;
    mediaContainer.appendChild(iframe);
  } else if (item.mediaType === 'embed' && item.embedUrl) {
    const iframe = document.createElement('iframe');
    iframe.src = item.embedUrl;
    iframe.title = `${item.title} Player`;
    iframe.className = 'w-full h-full border-0';
    iframe.allow = 'autoplay; fullscreen; picture-in-picture';
    iframe.allowFullscreen = true;
    mediaContainer.appendChild(iframe);
  } else {
    mediaContainer.innerHTML = '<div class="w-full h-full flex items-center justify-center text-[13px] text-[#8e8e93]">No playable stream attached.</div>';
  }

  playerModal.classList.remove('hidden');
  playerModal.classList.add('flex');
  document.body.style.overflow = 'hidden';
}

function closePlayerModal() {
  mediaContainer.innerHTML = '';
  activeItemId = null;
  playerModal.classList.add('hidden');
  playerModal.classList.remove('flex');
  if (addModal.classList.contains('hidden')) {
    document.body.style.overflow = '';
  }
  renderAll();
}

function openAddModal() {
  addModal.classList.remove('hidden');
  addModal.classList.add('flex');
  document.body.style.overflow = 'hidden';
  document.getElementById('inputTitle')?.focus();
}

function closeAddModal() {
  addModal.classList.add('hidden');
  addModal.classList.remove('flex');
  if (playerModal.classList.contains('hidden')) {
    document.body.style.overflow = '';
  }
}

document.querySelectorAll('.nav-tab').forEach(btn => {
  btn.addEventListener('click', () => {
    activeTab = btn.dataset.tab;
    activeGenre = 'All';
    renderAll();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
});

brandLink?.addEventListener('click', (e) => {
  e.preventDefault();
  activeTab = 'home';
  activeGenre = 'All';
  searchQuery = '';
  if (searchInput) searchInput.value = '';
  renderAll();
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

searchInput?.addEventListener('input', (e) => {
  searchQuery = e.target.value;
  renderAll();
});

resetFilterBtn?.addEventListener('click', () => {
  activeTab = 'home';
  activeGenre = 'All';
  searchQuery = '';
  if (searchInput) searchInput.value = '';
  renderAll();
});

clearHistoryBtn?.addEventListener('click', () => {
  watchHistory = [];
  saveWatchHistory();
  renderAll();
  showToast('Watch history cleared');
});

heroTrailerBtn?.addEventListener('click', () => openPlayerModal('dune-part-two'));
heroWatchlistBtn?.addEventListener('click', () => toggleWatchlist('dune-part-two'));

modalWatchlistBtn?.addEventListener('click', () => {
  if (activeItemId) toggleWatchlist(activeItemId);
});

modalDeleteBtn?.addEventListener('click', () => {
  if (!activeItemId) return;
  customItems = customItems.filter(item => item.id !== activeItemId);
  watchlist = watchlist.filter(id => id !== activeItemId);
  watchHistory = watchHistory.filter(id => id !== activeItemId);
  saveCustomItems();
  saveWatchlist();
  saveWatchHistory();
  closePlayerModal();
  renderAll();
  showToast('Removed from library');
});

closePlayerBtn?.addEventListener('click', closePlayerModal);
playerModal?.addEventListener('click', (e) => {
  if (e.target === playerModal) closePlayerModal();
});

openAddModalBtn?.addEventListener('click', openAddModal);
closeAddModalBtn?.addEventListener('click', closeAddModal);
cancelAddBtn?.addEventListener('click', closeAddModal);
addModal?.addEventListener('click', (e) => {
  if (e.target === addModal) closeAddModal();
});

addUrlForm?.addEventListener('submit', (e) => {
  e.preventDefault();
  const title = document.getElementById('inputTitle').value.trim();
  const rawUrl = document.getElementById('inputUrl').value.trim();
  const type = document.getElementById('inputType').value;
  const year = parseInt(document.getElementById('inputYear').value, 10) || 2026;
  const synopsis = document.getElementById('inputSynopsis').value.trim();

  if (!title || !rawUrl) return;

  const ytId = parseYouTubeId(rawUrl);
  const newItem = {
    id: 'custom-' + Date.now(),
    section: 'custom',
    type,
    title,
    year,
    runtime: ytId ? 'YouTube' : 'Direct MP4',
    rating: 'Custom',
    director: 'User Added',
    cast: '—',
    synopsis: synopsis || 'Added directly via URL.',
    mediaType: ytId ? 'youtube' : 'mp4',
    youtubeId: ytId || undefined,
    mp4Url: ytId ? undefined : rawUrl,
    posterTone: '#151519',
    posterAccent: '#e4e4e7',
    posterCode: ytId ? 'YT' : 'MP4'
  };

  customItems.unshift(newItem);
  saveCustomItems();
  addUrlForm.reset();
  document.getElementById('inputYear').value = '2026';
  closeAddModal();
  renderAll();
  showToast('Added to library');
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (playerModal && !playerModal.classList.contains('hidden')) closePlayerModal();
    else if (addModal && !addModal.classList.contains('hidden')) closeAddModal();
  }
});

renderAll();
