/* ==========================================================================
   SARTORIA VALEN — Interactive Application Logic
   ========================================================================== */

import { SUIT_CATALOG, CATEGORIES } from './data.js';

const state = {
  mode: 'buy', // 'buy' | 'rent'
  category: 'all',
  bag: [],
  activeSuitId: null,
  selectedSize: '48',
  rentDays: 3, // 3 | 7
  eventDate: ''
};

const formatIDR = (num) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(num);

const els = {
  topBar: document.getElementById('topBar'),
  categoryStrip: document.getElementById('categoryStrip'),
  suitGrid: document.getElementById('suitGrid'),
  catalogHeading: document.getElementById('catalogHeading'),
  catalogNote: document.getElementById('catalogNote'),
  headerBagCount: document.getElementById('headerBagCount'),
  dockBagCount: document.getElementById('dockBagCount'),
  dockModeLabel: document.getElementById('dockModeLabel'),
  dockModeToggle: document.getElementById('dockModeToggle'),
  heroRentCta: document.getElementById('heroRentCta'),
  sheetBackdrop: document.getElementById('sheetBackdrop'),
  detailSheet: document.getElementById('detailSheet'),
  detailBody: document.getElementById('detailBody'),
  bagSheet: document.getElementById('bagSheet'),
  bagBody: document.getElementById('bagBody'),
  fittingSheet: document.getElementById('fittingSheet'),
  fittingForm: document.getElementById('fittingForm'),
  toast: document.getElementById('toast')
};

/* ---------- Toast ---------- */
let toastTimer;
function showToast(msg) {
  els.toast.textContent = msg;
  els.toast.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    els.toast.classList.remove('is-visible');
  }, 2600);
}

/* ---------- Mode & Category ---------- */
function setMode(nextMode) {
  state.mode = nextMode;

  document.querySelectorAll('.mode-btn').forEach((btn) => {
    const active = btn.dataset.mode === nextMode;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-selected', String(active));
  });

  if (nextMode === 'buy') {
    els.catalogHeading.textContent = 'Koleksi Kepemilikan & Bespoke';
    els.catalogNote.textContent =
      'Setiap setelan dibuat dari wol Biella & Como dengan penyesuaian ukuran gratis di atelier kami.';
    els.dockModeLabel.textContent = 'Mode: Beli';
  } else {
    els.catalogHeading.textContent = 'Koleksi Sewa Eksklusif';
    els.catalogNote.textContent =
      'Harga sewa 3 hari sudah termasuk 1x private fitting, dry-cleaning ozon, dan garment bag.';
    els.dockModeLabel.textContent = 'Mode: Sewa';
  }

  renderCatalog();
}

function renderCategories() {
  els.categoryStrip.innerHTML = CATEGORIES.map(
    (cat) => `
      <button
        type="button"
        role="tab"
        class="cat-pill ${state.category === cat.id ? 'is-active' : ''}"
        data-cat="${cat.id}"
        aria-selected="${state.category === cat.id}"
      >
        ${cat.label}
      </button>
    `
  ).join('');

  els.categoryStrip.querySelectorAll('.cat-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.category = btn.dataset.cat;
      renderCategories();
      renderCatalog();
    });
  });
}

/* ---------- Catalog Grid ---------- */
function renderCatalog() {
  const items =
    state.category === 'all'
      ? SUIT_CATALOG
      : SUIT_CATALOG.filter((s) => s.category === state.category);

  els.suitGrid.innerHTML = items
    .map((suit) => {
      const isRent = state.mode === 'rent';
      const priceLabel = isRent ? 'Sewa 3 Hari · Termasuk Fitting' : 'Bespoke & Ready-to-Wear';
      const priceValue = isRent ? formatIDR(suit.rent3Price) : formatIDR(suit.buyPrice);
      const ctaText = isRent ? 'Reservasi Sewa' : 'Detail & Beli';

      return `
        <article class="suit-item">
          <div class="suit-figure" data-open-suit="${suit.id}" role="button" tabindex="0" aria-label="Lihat detail ${suit.name}">
            <img src="${suit.image}" alt="${suit.name} — ${suit.subtitle}" width="600" height="800" loading="lazy">
            <span class="suit-badge">${suit.badge}</span>
            <span class="suit-index">${suit.index} / 06</span>
          </div>

          <div class="suit-meta-top">
            <span class="suit-fabric">${suit.fabric}</span>
          </div>

          <h3 class="suit-name">${suit.name}</h3>
          <p class="suit-subtitle">${suit.subtitle}</p>

          <div class="suit-footer">
            <div class="price-block">
              <span class="price-mode-label">${priceLabel}</span>
              <span class="price-value">${priceValue}</span>
            </div>

            <div class="suit-actions">
              <button type="button" class="btn-outline-sm" data-open-suit="${suit.id}">
                ${ctaText}
              </button>
            </div>
          </div>
        </article>
      `;
    })
    .join('');

  els.suitGrid.querySelectorAll('[data-open-suit]').forEach((el) => {
    el.addEventListener('click', () => openSuitDetail(el.dataset.openSuit));
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openSuitDetail(el.dataset.openSuit);
      }
    });
  });
}

/* ---------- Sheet Management ---------- */
function closeAllSheets() {
  els.sheetBackdrop.classList.remove('is-open');
  [els.detailSheet, els.bagSheet, els.fittingSheet].forEach((sheet) => {
    sheet.classList.remove('is-open');
    setTimeout(() => {
      if (!sheet.classList.contains('is-open')) sheet.hidden = true;
    }, 320);
  });
  document.body.style.overflow = '';
}

function openSheet(sheetEl) {
  [els.detailSheet, els.bagSheet, els.fittingSheet].forEach((s) => {
    if (s !== sheetEl) {
      s.classList.remove('is-open');
      s.hidden = true;
    }
  });
  sheetEl.hidden = false;
  els.sheetBackdrop.classList.add('is-open');
  requestAnimationFrame(() => {
    sheetEl.classList.add('is-open');
  });
  document.body.style.overflow = 'hidden';
}

/* ---------- Suit Detail Configurator ---------- */
function openSuitDetail(suitId) {
  const suit = SUIT_CATALOG.find((s) => s.id === suitId);
  if (!suit) return;

  state.activeSuitId = suitId;
  state.selectedSize = suit.sizes.includes('48') ? '48' : suit.sizes[0];
  state.rentDays = 3;

  renderDetailBody(suit);
  openSheet(els.detailSheet);
}

function renderDetailBody(suit) {
  const isRent = state.mode === 'rent';
  const activePrice = isRent
    ? state.rentDays === 7
      ? suit.rent7Price
      : suit.rent3Price
    : suit.buyPrice;

  els.detailBody.innerHTML = `
    <div class="detail-preview">
      <img src="${suit.image}" alt="${suit.name}" width="216" height="288">
      <div>
        <p class="caps-label" style="color: var(--brass); margin-bottom: 4px;">${suit.categoryLabel}</p>
        <h2 id="detailTitle" class="suit-name" style="font-size: 1.5rem; margin-bottom: 4px;">${suit.name}</h2>
        <p style="font-size: var(--text-xs); color: var(--ink-secondary); margin-bottom: 8px;">${suit.fabric}</p>
        <p class="price-value" style="font-size: 1.2rem;">${formatIDR(activePrice)}</p>
      </div>
    </div>

    <p style="font-size: var(--text-sm); color: var(--ink-secondary); margin-bottom: 16px;">${suit.description}</p>

    <div class="option-group">
      <span class="option-label">Pilih Layanan</span>
      <div class="mode-segmented" style="max-width: 100%;">
        <button type="button" class="mode-btn ${!isRent ? 'is-active' : ''}" data-detail-mode="buy">Beli / Miliki</button>
        <button type="button" class="mode-btn ${isRent ? 'is-active' : ''}" data-detail-mode="rent">Sewa Eksklusif</button>
      </div>
    </div>

    ${
      isRent
        ? `
      <div class="option-group">
        <span class="option-label">Durasi Sewa</span>
        <div class="size-grid" style="grid-template-columns: 1fr 1fr;">
          <button type="button" class="size-btn ${state.rentDays === 3 ? 'is-selected' : ''}" data-rent-days="3">
            3 Hari (${formatIDR(suit.rent3Price)})
          </button>
          <button type="button" class="size-btn ${state.rentDays === 7 ? 'is-selected' : ''}" data-rent-days="7">
            7 Hari (${formatIDR(suit.rent7Price)})
          </button>
        </div>
        <p style="font-size: 11px; color: var(--ink-tertiary); margin-top: 6px;">
          Deposit jaminan ${formatIDR(suit.deposit)} dikembalikan penuh setelah pengembalian.
        </p>
      </div>

      <div class="option-group">
        <label class="option-label" for="detailEventDate">Tanggal Acara</label>
        <input class="input-field" id="detailEventDate" type="date" value="${state.eventDate}">
      </div>
    `
        : ''
    }

    <div class="option-group">
      <span class="option-label">Ukuran (EU / Italia)</span>
      <div class="size-grid">
        ${suit.sizes
          .map(
            (sz) => `
          <button type="button" class="size-btn ${state.selectedSize === sz ? 'is-selected' : ''}" data-size="${sz}">
            ${sz}
          </button>
        `
          )
          .join('')}
      </div>
    </div>

    <ul class="comparison-list" style="margin-bottom: 22px;">
      ${suit.highlights.map((h) => `<li>${h}</li>`).join('')}
    </ul>

    <button type="button" class="btn-primary btn-primary-dark" id="addToBagBtn" style="width: 100%;">
      ${isRent ? 'Tambahkan Reservasi Sewa' : 'Tambahkan ke Tas'} — ${formatIDR(activePrice)}
    </button>
  `;

  els.detailBody.querySelectorAll('[data-detail-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      setMode(btn.dataset.detailMode);
      renderDetailBody(suit);
    });
  });

  els.detailBody.querySelectorAll('[data-rent-days]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.rentDays = Number(btn.dataset.rentDays);
      renderDetailBody(suit);
    });
  });

  els.detailBody.querySelectorAll('[data-size]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.selectedSize = btn.dataset.size;
      renderDetailBody(suit);
    });
  });

  const dateInput = document.getElementById('detailEventDate');
  if (dateInput) {
    dateInput.addEventListener('change', (e) => {
      state.eventDate = e.target.value;
    });
  }

  document.getElementById('addToBagBtn').addEventListener('click', () => {
    if (state.mode === 'rent' && !state.eventDate) {
      showToast('Pilih tanggal acara terlebih dahulu');
      dateInput?.focus();
      return;
    }

    state.bag.push({
      uid: Date.now(),
      suit,
      mode: state.mode,
      size: state.selectedSize,
      rentDays: state.mode === 'rent' ? state.rentDays : null,
      eventDate: state.mode === 'rent' ? state.eventDate : null,
      price: activePrice
    });

    updateBagCounts();
    closeAllSheets();
    showToast(`${suit.name} ditambahkan ke tas`);
  });
}

/* ---------- Bag & Concierge Checkout ---------- */
function updateBagCounts() {
  const count = state.bag.length;
  els.headerBagCount.textContent = count;
  els.dockBagCount.textContent = count;
}

function renderBag() {
  if (state.bag.length === 0) {
    els.bagBody.innerHTML = `
      <div style="padding-block: 48px; text-align: center;">
        <p class="suit-name" style="font-size: 1.4rem; margin-bottom: 8px;">Tas Anda Masih Kosong</p>
        <p style="font-size: var(--text-sm); color: var(--ink-secondary); margin-bottom: 24px;">
          Pilih setelan untuk dimiliki atau disewa dari kurasi koleksi kami.
        </p>
        <button type="button" class="btn-primary btn-primary-dark" data-close-sheet>Lihat Koleksi</button>
      </div>
    `;
    els.bagBody.querySelector('[data-close-sheet]').addEventListener('click', closeAllSheets);
    return;
  }

  const total = state.bag.reduce((sum, item) => sum + item.price, 0);

  els.bagBody.innerHTML = `
    <div>
      ${state.bag
        .map(
          (item) => `
        <div class="bag-item">
          <img src="${item.suit.image}" alt="${item.suit.name}" width="144" height="192">
          <div>
            <p class="caps-label" style="color: var(--brass);">${
              item.mode === 'rent' ? `Sewa ${item.rentDays} Hari` : 'Beli / Bespoke'
            }</p>
            <h3 class="suit-name" style="font-size: 1.15rem;">${item.suit.name}</h3>
            <p style="font-size: 12px; color: var(--ink-secondary);">
              Ukuran: ${item.size}${item.eventDate ? ` · Acara: ${item.eventDate}` : ''}
            </p>
            <p class="price-value" style="font-size: 0.95rem; margin-top: 4px;">${formatIDR(item.price)}</p>
          </div>
          <button type="button" class="sheet-close" data-remove-uid="${item.uid}" aria-label="Hapus item" style="font-size: 16px;">&times;</button>
        </div>
      `
        )
        .join('')}
    </div>

    <div style="display: flex; justify-content: space-between; align-items: baseline; padding-block: 18px; border-bottom: 1px solid var(--border);">
      <span class="caps-label">Total Estimasi</span>
      <span class="price-value" style="font-size: 1.25rem;">${formatIDR(total)}</span>
    </div>

    <form id="checkoutForm" style="margin-top: 18px;">
      <div class="option-group">
        <label class="option-label" for="custName">Nama Pemesan</label>
        <input class="input-field" id="custName" type="text" autocomplete="name" placeholder="Nama lengkap…" required>
      </div>
      <div class="option-group">
        <label class="option-label" for="custWa">Nomor WhatsApp</label>
        <input class="input-field" id="custWa" type="tel" inputmode="tel" autocomplete="tel" placeholder="0812-xxxx-xxxx…" required>
      </div>
      <button type="submit" class="btn-primary btn-primary-dark" style="width: 100%;">
        Kirim Reservasi ke Concierge
      </button>
    </form>
  `;

  els.bagBody.querySelectorAll('[data-remove-uid]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const uid = Number(btn.dataset.removeUid);
      state.bag = state.bag.filter((i) => i.uid !== uid);
      updateBagCounts();
      renderBag();
    });
  });

  document.getElementById('checkoutForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const code = `SV-${Math.floor(1000 + Math.random() * 9000)}`;
    state.bag = [];
    updateBagCounts();
    closeAllSheets();
    showToast(`Reservasi ${code} diterima oleh Concierge`);
  });
}

/* ---------- Init & Event Listeners ---------- */
function init() {
  renderCategories();
  renderCatalog();

  // Mode buttons
  document.querySelectorAll('.mode-btn[data-mode]').forEach((btn) => {
    btn.addEventListener('click', () => setMode(btn.dataset.mode));
  });

  els.dockModeToggle.addEventListener('click', () => {
    setMode(state.mode === 'buy' ? 'rent' : 'buy');
    showToast(state.mode === 'rent' ? 'Mode Sewa Eksklusif aktif' : 'Mode Beli / Bespoke aktif');
  });

  els.heroRentCta.addEventListener('click', () => {
    setMode('rent');
    document.getElementById('koleksi').scrollIntoView({ behavior: 'smooth' });
  });

  // Bag triggers
  document.getElementById('headerBagBtn').addEventListener('click', () => {
    renderBag();
    openSheet(els.bagSheet);
  });
  document.getElementById('dockBagBtn').addEventListener('click', () => {
    renderBag();
    openSheet(els.bagSheet);
  });

  // Fitting triggers
  document.querySelectorAll('[data-open-fitting]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openSheet(els.fittingSheet);
    });
  });

  els.fittingForm.addEventListener('submit', (e) => {
    e.preventDefault();
    els.fittingForm.reset();
    closeAllSheets();
    showToast('Jadwal Private Fitting Anda telah dikonfirmasi');
  });

  // Close sheet triggers
  els.sheetBackdrop.addEventListener('click', closeAllSheets);
  document.querySelectorAll('[data-close-sheet]').forEach((btn) => {
    btn.addEventListener('click', closeAllSheets);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeAllSheets();
  });

  // Sticky top-bar scroll state
  const onScroll = () => {
    els.topBar.classList.toggle('is-scrolled', window.scrollY > 40);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Scroll Reveal Observer
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));
}

init();
