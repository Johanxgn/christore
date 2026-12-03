import { productos } from './productos.js';

const WHATSAPP_NUMBER = '584123556314';
const CART_STORAGE_KEY = 'christore_cart';

let currentCategory = 'todos';
let currentSearch = '';
let cart = loadCart();
let activeProduct = null;
let selectedModalVariant = '';

function loadCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveCart() {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  } catch {
    // Ignorar si localStorage no está disponible
  }
}

function formatPrice(usd) {
  return `$${Number(usd).toLocaleString('en-US')}`;
}

export function getSvgMarkup(tipo, nombre, marca) {
  switch (tipo) {
    case 'airpods':
      return `<svg viewBox="0 0 400 300" class="svg-product" role="img" aria-label="${escapeHtml(nombre)}">
        <rect width="400" height="300" fill="#F3F5F7" />
        <ellipse cx="200" cy="248" rx="84" ry="10" fill="#DFE4EA" />
        <rect x="132" y="96" width="136" height="142" rx="28" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="2" />
        <line x1="132" y1="142" x2="268" y2="142" stroke="#E2E8F0" stroke-width="2" />
        <rect x="180" y="137" width="40" height="5" rx="2.5" fill="#CBD5E1" />
        <circle cx="200" cy="176" r="5" fill="#10B981" />
        <rect x="160" y="54" width="22" height="56" rx="11" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="2" />
        <circle cx="171" cy="68" r="14" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="2" />
        <circle cx="166" cy="68" r="5" fill="#1E293B" />
        <rect x="218" y="54" width="22" height="56" rx="11" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="2" />
        <circle cx="229" cy="68" r="14" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="2" />
        <circle cx="234" cy="68" r="5" fill="#1E293B" />
      </svg>`;
    case 'powerbank':
      return `<svg viewBox="0 0 400 300" class="svg-product" role="img" aria-label="${escapeHtml(nombre)}">
        <rect width="400" height="300" fill="#F3F5F7" />
        <ellipse cx="200" cy="260" rx="74" ry="9" fill="#DFE4EA" />
        <rect x="142" y="42" width="116" height="208" rx="14" fill="#111827" stroke="#334155" stroke-width="2" />
        <rect x="158" y="64" width="84" height="38" rx="6" fill="#060A0C" />
        <text x="200" y="89" text-anchor="middle" fill="#10B981" font-size="16" font-family="monospace" font-weight="700">100%</text>
        <text x="200" y="196" text-anchor="middle" fill="#E2E8F0" font-size="30" font-family="sans-serif" font-weight="700">10</text>
        <text x="200" y="216" text-anchor="middle" fill="#94A3B8" font-size="10" font-family="monospace">10.000 mAh</text>
        <rect x="174" y="36" width="18" height="6" rx="2" fill="#475569" />
        <rect x="208" y="36" width="18" height="6" rx="2" fill="#475569" />
      </svg>`;
    case 'cargador':
      return `<svg viewBox="0 0 400 300" class="svg-product" role="img" aria-label="${escapeHtml(nombre)}">
        <rect width="400" height="300" fill="#F3F5F7" />
        <ellipse cx="198" cy="252" rx="100" ry="10" fill="#DFE4EA" />
        <rect x="194" y="64" width="96" height="148" rx="8" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="2" />
        <rect x="194" y="64" width="96" height="36" rx="8" fill="#FACC15" />
        <text x="242" y="88" text-anchor="middle" fill="#111315" font-size="14" font-family="sans-serif" font-weight="700">KTX</text>
        <rect x="102" y="138" width="66" height="74" rx="10" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="2" />
        <rect x="122" y="158" width="26" height="10" rx="3" fill="#10B981" />
        <path d="M126 232 C126 216, 224 216, 224 232 C224 246, 126 246, 126 232 Z" fill="none" stroke="#94A3B8" stroke-width="6" />
      </svg>`;
    case 'bolso-azul':
      return `<svg viewBox="0 0 400 300" class="svg-product" role="img" aria-label="${escapeHtml(nombre)}">
        <rect width="400" height="300" fill="#F3F5F7" />
        <ellipse cx="200" cy="264" rx="70" ry="9" fill="#DFE4EA" />
        <path d="M224 44 C264 70, 266 174, 240 220" fill="none" stroke="#1E293B" stroke-width="14" stroke-linecap="round" />
        <rect x="148" y="46" width="96" height="206" rx="30" fill="#2B4C7E" stroke="#1E3A5F" stroke-width="2" />
        <rect x="164" y="88" width="64" height="96" rx="14" fill="#243F69" />
        <line x1="168" y1="126" x2="224" y2="126" stroke="#94A3B8" stroke-width="2.5" />
        <rect x="234" y="138" width="12" height="22" rx="3" fill="#0F172A" />
        <circle cx="240" cy="149" r="2.5" fill="#10B981" />
      </svg>`;
    case 'bolso-negro':
      return `<svg viewBox="0 0 400 300" class="svg-product" role="img" aria-label="${escapeHtml(nombre)}">
        <rect width="400" height="300" fill="#F3F5F7" />
        <ellipse cx="200" cy="264" rx="70" ry="9" fill="#DFE4EA" />
        <path d="M224 44 C264 70, 266 174, 240 220" fill="none" stroke="#111827" stroke-width="14" stroke-linecap="round" />
        <rect x="148" y="46" width="96" height="206" rx="30" fill="#1F2937" stroke="#0F172A" stroke-width="2" />
        <rect x="164" y="88" width="64" height="96" rx="14" fill="#111827" />
        <line x1="168" y1="126" x2="224" y2="126" stroke="#64748B" stroke-width="2.5" />
        <rect x="234" y="138" width="12" height="22" rx="3" fill="#0F172A" />
        <circle cx="240" cy="149" r="2.5" fill="#10B981" />
      </svg>`;
    case 'smartwatch':
      return `<svg viewBox="0 0 400 300" class="svg-product" role="img" aria-label="${escapeHtml(nombre)}">
        <rect width="400" height="300" fill="#F3F5F7" />
        <ellipse cx="200" cy="264" rx="56" ry="8" fill="#DFE4EA" />
        <rect x="172" y="34" width="56" height="230" rx="16" fill="#1E293B" />
        <rect x="150" y="84" width="100" height="128" rx="22" fill="#0F172A" stroke="#475569" stroke-width="2" />
        <rect x="160" y="94" width="80" height="108" rx="14" fill="#060A0C" />
        <text x="200" y="144" text-anchor="middle" fill="#FFFFFF" font-size="22" font-family="monospace" font-weight="700">10:09</text>
        <text x="200" y="168" text-anchor="middle" fill="#10B981" font-size="11" font-family="monospace">BT READY</text>
        <rect x="250" y="120" width="8" height="24" rx="3" fill="#64748B" />
      </svg>`;
    default:
      return `<div class="product-fallback">
        <span class="fallback-brand">${escapeHtml(marca || 'CHRISTORE')}</span>
        <span class="fallback-title">${escapeHtml(nombre)}</span>
      </div>`;
  }
}

function escapeHtml(text) {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function createStageElement(product) {
  const stage = document.createElement('div');
  stage.className = 'product-stage';

  if (product.imagen) {
    const img = document.createElement('img');
    img.src = product.imagen;
    img.alt = product.nombre;
    img.loading = 'lazy';
    img.referrerPolicy = 'no-referrer';
    img.addEventListener('error', () => {
      stage.innerHTML = getSvgMarkup(product.svgTipo, product.nombre, product.marca);
    });
    stage.appendChild(img);
  } else {
    stage.innerHTML = getSvgMarkup(product.svgTipo, product.nombre, product.marca);
  }

  return stage;
}

function createProductCard(product) {
  const article = document.createElement('article');
  article.className = 'product-card';

  const stage = createStageElement(product);
  stage.addEventListener('click', () => openProductModal(product, stage));

  const body = document.createElement('div');
  body.className = 'product-body';

  const meta = document.createElement('p');
  meta.className = 'product-meta';
  meta.textContent = `${product.marca} · ${product.categoriaLabel}`;

  const title = document.createElement('h3');
  title.className = 'product-title';
  title.textContent = product.nombre;
  title.addEventListener('click', () => openProductModal(product, stage));

  const note = document.createElement('p');
  note.className = 'product-note';
  note.textContent = product.nota;

  const footer = document.createElement('div');
  footer.className = 'product-footer';

  const priceWrap = document.createElement('div');
  const priceEl = document.createElement('p');
  priceEl.className = 'product-price';
  priceEl.textContent = formatPrice(product.precio);

  const subnote = document.createElement('p');
  subnote.className = 'product-subnote';
  subnote.textContent = 'Cotiza por WhatsApp';

  priceWrap.append(priceEl, subnote);

  const addBtn = document.createElement('button');
  addBtn.type = 'button';
  addBtn.className = 'btn-add';
  addBtn.textContent = '+ Agregar';
  addBtn.addEventListener('click', () => {
    addToCart(product, product.varianteDefault, addBtn);
  });

  footer.append(priceWrap, addBtn);
  body.append(meta, title, note, footer);
  article.append(stage, body);

  return article;
}

function renderProductsList() {
  const featuredGrid = document.getElementById('featured-grid');
  if (featuredGrid) {
    featuredGrid.innerHTML = '';
    const destacados = productos.filter((p) => p.destacado);
    const list = destacados.length > 0 ? destacados.slice(0, 3) : productos.slice(0, 3);
    list.forEach((product) => {
      featuredGrid.appendChild(createProductCard(product));
    });
  }

  const catalogGrid = document.getElementById('product-grid');
  if (catalogGrid) {
    catalogGrid.innerHTML = '';
    const filtered = productos.filter((product) => {
      const matchesCat =
        currentCategory === 'todos' || product.categoria === currentCategory;
      const text =
        `${product.nombre} ${product.marca} ${product.categoriaLabel} ${product.nota}`.toLowerCase();
      const matchesSearch =
        !currentSearch || text.includes(currentSearch.toLowerCase());
      return matchesCat && matchesSearch;
    });

    filtered.forEach((product) => {
      catalogGrid.appendChild(createProductCard(product));
    });

    const emptyState = document.getElementById('empty-state');
    if (emptyState) {
      emptyState.classList.toggle('hidden', filtered.length > 0);
    }
  }
}

function buildWhatsAppMessage() {
  const nameInput = document.getElementById('wa-customer-name');
  const orderTypeSelect = document.getElementById('wa-order-type');
  const deliverySelect = document.getElementById('wa-delivery-mode');
  const cityInput = document.getElementById('wa-customer-city');

  const customerName = nameInput ? nameInput.value.trim() : '';
  const orderType = orderTypeSelect ? orderTypeSelect.value : 'Al Detal';
  const deliveryMode = deliverySelect ? deliverySelect.value : 'Envío nacional';
  const cityNote = cityInput ? cityInput.value.trim() : '';

  const lines = [];
  lines.push(`¡Hola CHRISTORE! Quiero cotizar y coordinar este pedido (${orderType}):`);
  lines.push('');

  let totalUsd = 0;
  cart.forEach((item, idx) => {
    const subtotal = item.precio * item.quantity;
    totalUsd += subtotal;
    lines.push(
      `${idx + 1}. ${item.nombre} (${item.variant}) × ${item.quantity} — $${subtotal.toLocaleString('en-US')}`,
    );
  });

  lines.push('');
  lines.push(`Total estimado: $${totalUsd.toLocaleString('en-US')}`);
  lines.push(`Modalidad: ${orderType} · ${deliveryMode}`);

  if (customerName) {
    lines.push(`Nombre: ${customerName}`);
  }
  if (cityNote) {
    lines.push(`Ciudad / Nota: ${cityNote}`);
  }

  return lines.join('\n');
}

function updateWhatsAppPreview() {
  const preview = document.getElementById('wa-message-preview');
  const sendLink = document.getElementById('wa-send-link');
  const message = buildWhatsAppMessage();

  if (preview) {
    preview.textContent = message;
  }
  if (sendLink) {
    sendLink.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  }
}

function addToCart(product, chosenVariant, triggerBtn) {
  const variant = chosenVariant || product.varianteDefault || 'Estándar';

  const existing = cart.find(
    (item) => item.id === product.id && item.variant === variant,
  );
  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({
      id: product.id,
      nombre: product.nombre,
      precio: Number(product.precio) || 0,
      variant,
      quantity: 1,
    });
  }

  if (triggerBtn) {
    triggerBtn.textContent = '✓ Agregado';
    triggerBtn.classList.add('added');
    setTimeout(() => {
      triggerBtn.textContent = '+ Agregar';
      triggerBtn.classList.remove('added');
    }, 1100);
  }

  renderCart();
}

function renderCart() {
  const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalUsd = cart.reduce((sum, item) => sum + item.precio * item.quantity, 0);

  const badge = document.getElementById('cart-count');
  const drawerTitle = document.getElementById('drawer-title');
  const emptyBox = document.getElementById('cart-empty');
  const contentBox = document.getElementById('cart-content');
  const list = document.getElementById('cart-items-list');
  const totalDisplay = document.getElementById('cart-total-display');

  saveCart();

  if (badge) badge.textContent = String(totalCount);
  if (drawerTitle) drawerTitle.textContent = `Tu Carrito (${totalCount})`;

  if (!emptyBox || !contentBox || !list) return;

  if (cart.length === 0) {
    emptyBox.classList.remove('hidden');
    contentBox.classList.add('hidden');
    list.innerHTML = '';
    return;
  }

  emptyBox.classList.add('hidden');
  contentBox.classList.remove('hidden');

  list.innerHTML = '';
  cart.forEach((item) => {
    const row = document.createElement('div');
    row.className = 'cart-item-row';

    const info = document.createElement('div');
    info.className = 'cart-item-info';

    const title = document.createElement('p');
    title.className = 'cart-item-name';
    title.textContent = item.nombre;

    const variant = document.createElement('p');
    variant.className = 'cart-item-variant';
    variant.textContent = item.variant;

    const controls = document.createElement('div');
    controls.className = 'cart-item-controls';

    const minusBtn = document.createElement('button');
    minusBtn.type = 'button';
    minusBtn.className = 'qty-btn';
    minusBtn.textContent = '−';
    minusBtn.setAttribute('aria-label', 'Disminuir cantidad');
    minusBtn.addEventListener('click', () => {
      item.quantity -= 1;
      if (item.quantity <= 0) {
        cart = cart.filter((c) => !(c.id === item.id && c.variant === item.variant));
      }
      renderCart();
    });

    const qtyVal = document.createElement('span');
    qtyVal.className = 'qty-value';
    qtyVal.textContent = String(item.quantity);

    const plusBtn = document.createElement('button');
    plusBtn.type = 'button';
    plusBtn.className = 'qty-btn';
    plusBtn.textContent = '+';
    plusBtn.setAttribute('aria-label', 'Aumentar cantidad');
    plusBtn.addEventListener('click', () => {
      item.quantity += 1;
      renderCart();
    });

    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'remove-btn';
    removeBtn.textContent = 'Quitar';
    removeBtn.addEventListener('click', () => {
      cart = cart.filter((c) => !(c.id === item.id && c.variant === item.variant));
      renderCart();
    });

    controls.append(minusBtn, qtyVal, plusBtn, removeBtn);
    info.append(title, variant, controls);

    const price = document.createElement('span');
    price.className = 'cart-item-price';
    price.textContent = formatPrice(item.precio * item.quantity);

    row.append(info, price);
    list.append(row);
  });

  if (totalDisplay) {
    totalDisplay.textContent = formatPrice(totalUsd);
  }

  updateWhatsAppPreview();
}

function openProductModal(product, stageElement) {
  activeProduct = product;
  const modal = document.getElementById('product-modal');
  const mediaEl = document.getElementById('modal-media');
  const metaEl = document.getElementById('modal-meta');
  const titleEl = document.getElementById('modal-title');
  const descEl = document.getElementById('modal-desc');
  const priceEl = document.getElementById('modal-price');
  const variantsEl = document.getElementById('modal-variants');

  if (!modal || !mediaEl || !metaEl || !titleEl || !descEl || !priceEl || !variantsEl) {
    return;
  }

  mediaEl.innerHTML = stageElement ? stageElement.innerHTML : '';
  metaEl.textContent = `${product.marca} · ${product.categoriaLabel}`;
  titleEl.textContent = product.nombre;
  descEl.textContent = product.descripcion;
  priceEl.textContent = formatPrice(product.precio);

  const variants =
    Array.isArray(product.variantes) && product.variantes.length > 0
      ? product.variantes
      : [product.varianteDefault || 'Detal'];
  selectedModalVariant = product.varianteDefault || variants[0];
  variantsEl.innerHTML = '';

  variants.forEach((v) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = v === selectedModalVariant ? 'variant-btn active' : 'variant-btn';
    btn.textContent = v;
    btn.addEventListener('click', () => {
      selectedModalVariant = v;
      variantsEl.querySelectorAll('.variant-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
    });
    variantsEl.append(btn);
  });

  modal.classList.remove('hidden');
}

function initStorefront() {
  const params = new URLSearchParams(window.location.search);
  const urlCat = params.get('categoria');
  if (urlCat) {
    currentCategory = urlCat;
    document.querySelectorAll('.cat-tab').forEach((tab) => {
      tab.classList.toggle('active', tab.dataset.category === urlCat);
    });
  }

  renderProductsList();
  renderCart();

  const closePromoBtn = document.getElementById('close-promo');
  if (closePromoBtn) {
    closePromoBtn.addEventListener('click', () => {
      const promo = document.getElementById('promo-bar');
      if (promo) promo.classList.add('hidden');
    });
  }

  document.querySelectorAll('[data-nav-cat]').forEach((link) => {
    link.addEventListener('click', () => {
      const cat = link.dataset.navCat || 'todos';
      currentCategory = cat;
      document.querySelectorAll('.cat-tab').forEach((tab) => {
        tab.classList.toggle('active', tab.dataset.category === cat);
      });
      renderProductsList();
    });
  });

  document.querySelectorAll('.cat-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      currentCategory = tab.dataset.category || 'todos';
      document.querySelectorAll('.cat-tab').forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      renderProductsList();
    });
  });

  const searchInput = document.getElementById('search-input');
  if (searchInput) {
    searchInput.addEventListener('input', () => {
      currentSearch = searchInput.value.trim();
      renderProductsList();
    });
  }

  const resetBtn = document.getElementById('reset-filters-btn');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      currentCategory = 'todos';
      currentSearch = '';
      if (searchInput) searchInput.value = '';
      document.querySelectorAll('.cat-tab').forEach((tab) => {
        tab.classList.toggle('active', tab.dataset.category === 'todos');
      });
      renderProductsList();
    });
  }

  const modal = document.getElementById('product-modal');
  const closeModalBtn = document.getElementById('close-modal-btn');
  if (closeModalBtn) {
    closeModalBtn.addEventListener('click', () => {
      if (modal) modal.classList.add('hidden');
    });
  }
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.classList.add('hidden');
    });
  }

  const modalAddBtn = document.getElementById('modal-add-btn');
  if (modalAddBtn) {
    modalAddBtn.addEventListener('click', () => {
      if (activeProduct) {
        addToCart(activeProduct, selectedModalVariant);
        if (modal) modal.classList.add('hidden');
        const cartBackdropEl = document.getElementById('cart-backdrop');
        if (cartBackdropEl) cartBackdropEl.classList.remove('hidden');
      }
    });
  }

  const cartBackdrop = document.getElementById('cart-backdrop');
  const openCartBtn = document.getElementById('open-cart-btn');
  const closeCartBtn = document.getElementById('close-cart-btn');
  if (openCartBtn) {
    openCartBtn.addEventListener('click', () => {
      if (cartBackdrop) cartBackdrop.classList.remove('hidden');
    });
  }
  if (closeCartBtn) {
    closeCartBtn.addEventListener('click', () => {
      if (cartBackdrop) cartBackdrop.classList.add('hidden');
    });
  }
  if (cartBackdrop) {
    cartBackdrop.addEventListener('click', (e) => {
      if (e.target === cartBackdrop) cartBackdrop.classList.add('hidden');
    });
  }

  ['wa-customer-name', 'wa-order-type', 'wa-delivery-mode', 'wa-customer-city'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener('input', updateWhatsAppPreview);
      el.addEventListener('change', updateWhatsAppPreview);
    }
  });

  const copyBtn = document.getElementById('wa-copy-btn');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const text = buildWhatsAppMessage();
      try {
        await navigator.clipboard.writeText(text);
        copyBtn.textContent = '✓ Mensaje copiado';
        setTimeout(() => {
          copyBtn.textContent = 'Copiar mensaje';
        }, 1500);
      } catch {
        copyBtn.textContent = 'Selecciona el texto de arriba';
      }
    });
  }

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (modal) modal.classList.add('hidden');
      if (cartBackdrop) cartBackdrop.classList.add('hidden');
    }
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initStorefront);
} else {
  initStorefront();
}
