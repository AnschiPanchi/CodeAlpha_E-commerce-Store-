/* ══════════════════════════════════════
   STATE & CONSTANTS
   ══════════════════════════════════════ */
const state = {
  products: [],
  cart: [],
  user: null,
  activeCategory: 'all',
};

const CATEGORY_EMOJI = {
  Electronics: '🎧',
  Home: '🏠',
  Footwear: '👟',
  Accessories: '🎒',
  Wearables: '⌚',
  Fashion: '👕',
  Sports: '🏋️',
  Mobiles: '📱',
};

const getCategoryEmoji = (cat) => CATEGORY_EMOJI[cat] || '📦';
const getSwatchClass = (cat) => 'swatch-' + (cat || '').toLowerCase();

/* ══════════════════════════════════════
   DOM REFS
   ══════════════════════════════════════ */
const $ = (id) => document.getElementById(id);

const el = {
  productGrid: $('productGrid'),
  productsStatus: $('productsStatus'),
  categoryFilter: $('categoryFilter'),
  categoryBarInner: $('categoryBarInner'),
  searchInput: $('searchInput'),
  heroCards: $('heroCards'),
  heroProductCount: $('heroProductCount'),
  topPicksScroll: $('topPicksScroll'),
  dealsScroll: $('dealsScroll'),
  cartBadge: $('cartBadge'),
  cartItems: $('cartItems'),
  cartTotal: $('cartTotal'),
  cartDrawer: $('cartDrawer'),
  drawerOverlay: $('drawerOverlay'),
  closeCartBtn: $('closeCartBtn'),
  navCartBtn: $('navCartBtn'),
  navAuthBtn: $('navAuthBtn'),
  navAuthLabel: $('navAuthLabel'),
  navLogoutBtn: $('navLogoutBtn'),
  authOverlay: $('authOverlay'),
  closeAuthBtn: $('closeAuthBtn'),
  loginForm: $('loginForm'),
  registerForm: $('registerForm'),
  loginPanel: $('loginPanel'),
  registerPanel: $('registerPanel'),
  checkoutForm: $('checkoutForm'),
  checkoutToggleBtn: $('checkoutToggleBtn'),
  cartFooter: $('cartFooter'),
  toastContainer: $('toastContainer'),
};

const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

/* ══════════════════════════════════════
   API HELPER
   ══════════════════════════════════════ */
async function api(path, options = {}) {
  const res = await fetch(path, {
    headers: { 'Content-Type': 'application/json' },
    credentials: 'same-origin',
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Request failed.');
  return data;
}

/* ══════════════════════════════════════
   TOAST SYSTEM
   ══════════════════════════════════════ */
function showToast(message, type = 'success') {
  const icons = { success: '✓', error: '✕', info: 'ℹ' };
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span class="toast-icon">${icons[type] || icons.info}</span><span>${message}</span>`;
  el.toastContainer.appendChild(toast);
  setTimeout(() => {
    toast.classList.add('removing');
    toast.addEventListener('animationend', () => toast.remove());
  }, 3000);
}

/* ══════════════════════════════════════
   CART DRAWER
   ══════════════════════════════════════ */
function openCart() {
  el.cartDrawer.classList.add('open');
  el.drawerOverlay.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeCart() {
  el.cartDrawer.classList.remove('open');
  el.drawerOverlay.classList.remove('open');
  document.body.style.overflow = '';
  if (el.checkoutForm) el.checkoutForm.classList.add('hidden');
  if (el.checkoutToggleBtn) el.checkoutToggleBtn.classList.remove('hidden');
}

/* ══════════════════════════════════════
   AUTH MODAL
   ══════════════════════════════════════ */
function openAuth() {
  el.authOverlay.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeAuth() {
  el.authOverlay.classList.remove('open');
  document.body.style.overflow = '';
}

/* ══════════════════════════════════════
   RENDER: CATEGORY BAR
   ══════════════════════════════════════ */
function renderCategoryBar() {
  if (!el.categoryBarInner) return;
  const categories = [...new Set(state.products.map((p) => p.category))].sort();

  const allBtn = document.createElement('button');
  allBtn.className = `cat-btn ${state.activeCategory === 'all' ? 'active' : ''}`;
  allBtn.dataset.category = 'all';
  allBtn.innerHTML = `<span class="cat-icon">🏪</span><span>For You</span>`;

  el.categoryBarInner.innerHTML = '';
  el.categoryBarInner.appendChild(allBtn);

  categories.forEach((cat) => {
    const btn = document.createElement('button');
    btn.className = `cat-btn ${state.activeCategory === cat ? 'active' : ''}`;
    btn.dataset.category = cat;
    btn.innerHTML = `<span class="cat-icon">${getCategoryEmoji(cat)}</span><span>${cat}</span>`;
    el.categoryBarInner.appendChild(btn);
  });
}

/* ══════════════════════════════════════
   RENDER: HERO CARDS
   ══════════════════════════════════════ */
function renderHeroCards() {
  if (!el.heroCards) return;
  // Pick 4 random products to display in hero
  const shuffled = [...state.products].sort(() => Math.random() - 0.5).slice(0, 4);
  el.heroCards.innerHTML = shuffled.map((p) => `
    <a href="/product?id=${p.id}" class="hero-product-card">
      <img src="${p.image}" alt="${p.name}" class="hpc-img" />
      <div class="hpc-cat">${p.category}</div>
      <div class="hpc-name">${p.name}</div>
      <div class="hpc-price">${money.format(p.price)}</div>
    </a>
  `).join('');

  if (el.heroProductCount) {
    el.heroProductCount.textContent = state.products.length + '+';
  }
}

/* ══════════════════════════════════════
   RENDER: SCROLL SECTIONS
   ══════════════════════════════════════ */
function renderScrollSection(container, products) {
  if (!container) return;
  container.innerHTML = products.map((p) => `
    <a href="/product?id=${p.id}" class="scroll-product-card">
      <img src="${p.image}" alt="${p.name}" class="spc-img" />
      <div class="spc-name">${p.name}</div>
      <div class="spc-price">${money.format(p.price)}</div>
      <div class="spc-category">${p.category}</div>
    </a>
  `).join('');
}

/* ══════════════════════════════════════
   RENDER: CATEGORY FILTER BUTTONS
   ══════════════════════════════════════ */
function renderCategoryFilters() {
  if (!el.categoryFilter) return;
  const categories = [...new Set(state.products.map((p) => p.category))].sort();
  el.categoryFilter.innerHTML = `<button class="filter-btn ${state.activeCategory === 'all' ? 'active' : ''}" data-category="all">All</button>`;
  categories.forEach((cat) => {
    const btn = document.createElement('button');
    btn.className = `filter-btn ${state.activeCategory === cat ? 'active' : ''}`;
    btn.dataset.category = cat;
    btn.textContent = `${getCategoryEmoji(cat)} ${cat}`;
    el.categoryFilter.appendChild(btn);
  });
}

/* ══════════════════════════════════════
   RENDER: PRODUCT GRID
   ══════════════════════════════════════ */
function renderProducts() {
  if (!el.productGrid) return;

  let filtered = state.activeCategory === 'all'
    ? state.products
    : state.products.filter((p) => p.category === state.activeCategory);

  // Search filter
  const query = (el.searchInput?.value || '').trim().toLowerCase();
  if (query) {
    filtered = filtered.filter((p) =>
      p.name.toLowerCase().includes(query) ||
      p.description.toLowerCase().includes(query) ||
      p.category.toLowerCase().includes(query)
    );
  }

  el.productGrid.innerHTML = '';

  if (filtered.length === 0) {
    el.productGrid.innerHTML = `<p style="color:var(--text-muted); grid-column:1/-1; text-align:center; padding:40px 0;">No products found.</p>`;
    el.productsStatus.textContent = '0 products found';
    return;
  }

  filtered.forEach((product, i) => {
    const card = document.createElement('article');
    card.className = 'product-card animate-in';
    card.style.animationDelay = `${Math.min(i * 0.03, 0.5)}s`;

    card.innerHTML = `
      <a href="/product?id=${product.id}" class="product-card-swatch">
        <img src="${product.image}" alt="${product.name}" class="product-card-img" />
      </a>
      <div class="product-card-body">
        <div class="product-card-category">${getCategoryEmoji(product.category)} ${product.category}</div>
        <a href="/product?id=${product.id}" class="product-card-name">${product.name}</a>
        <p class="product-card-desc">${product.description}</p>
        <div class="product-card-footer">
          <span class="product-card-price">${money.format(product.price)}</span>
          <div class="product-card-actions">
            <button class="btn btn-sm btn-primary add-to-cart-btn" data-product-id="${product.id}">Add to Cart</button>
          </div>
        </div>
      </div>
    `;
    el.productGrid.appendChild(card);
  });

  el.productsStatus.textContent = `Showing ${filtered.length} of ${state.products.length} products`;
}

/* ══════════════════════════════════════
   RENDER: CART
   ══════════════════════════════════════ */
function renderCart() {
  if (!el.cartItems) return;

  const totalItems = state.cart.reduce((s, i) => s + i.quantity, 0);
  const totalAmount = state.cart.reduce((s, i) => s + i.quantity * i.price, 0);

  if (el.cartBadge) {
    el.cartBadge.textContent = totalItems;
    el.cartBadge.dataset.count = totalItems;
    el.cartBadge.classList.add('bump');
    setTimeout(() => el.cartBadge.classList.remove('bump'), 400);
  }

  if (el.cartTotal) el.cartTotal.textContent = money.format(totalAmount);

  if (state.cart.length === 0) {
    el.cartItems.innerHTML = `<div class="cart-empty"><div class="cart-empty-icon">🛒</div><p>Your cart is empty</p></div>`;
    if (el.cartFooter) el.cartFooter.classList.add('hidden');
    return;
  }

  if (el.cartFooter) el.cartFooter.classList.remove('hidden');

  el.cartItems.innerHTML = state.cart.map((item) => `
    <div class="cart-item">
      <img src="${item.image || ''}" alt="${item.name}" class="cart-item-img" />
      <div class="cart-item-info">
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-price">${money.format(item.price)} each</div>
        <div class="cart-item-controls">
          <button class="qty-btn" data-action="decrease" data-product-id="${item.productId}">−</button>
          <span class="cart-item-qty">${item.quantity}</span>
          <button class="qty-btn" data-action="increase" data-product-id="${item.productId}">+</button>
          <button class="cart-item-remove" data-action="remove" data-product-id="${item.productId}">Remove</button>
        </div>
      </div>
      <div class="cart-item-total">${money.format(item.price * item.quantity)}</div>
    </div>
  `).join('');
}

/* ══════════════════════════════════════
   RENDER: AUTH STATE
   ══════════════════════════════════════ */
function renderAuth() {
  if (!el.navAuthLabel) return;
  if (state.user) {
    el.navAuthLabel.innerHTML = `<span class="nav-user-name">${state.user.name}</span>`;
    if (el.navLogoutBtn) el.navLogoutBtn.classList.remove('hidden');
  } else {
    el.navAuthLabel.textContent = 'Login';
    if (el.navLogoutBtn) el.navLogoutBtn.classList.add('hidden');
  }
}

/* ══════════════════════════════════════
   API: DATA LOADING
   ══════════════════════════════════════ */
async function loadProducts() {
  const data = await api('/api/products');
  state.products = data;

  renderCategoryBar();
  renderCategoryFilters();
  renderProducts();
  renderHeroCards();

  // Top picks = first 8 sorted by newest
  renderScrollSection(el.topPicksScroll, state.products.slice(0, 8));
  // Deals = cheapest 8
  const cheapest = [...state.products].sort((a, b) => a.price - b.price).slice(0, 8);
  renderScrollSection(el.dealsScroll, cheapest);
}

async function loadCart() {
  const data = await api('/api/cart');
  state.cart = data.items;
  renderCart();
}

async function loadUser() {
  const data = await api('/api/auth/me');
  state.user = data.user;
  renderAuth();
}

/* ══════════════════════════════════════
   API: CART ACTIONS
   ══════════════════════════════════════ */
async function addToCart(productId) {
  const data = await api('/api/cart/add', {
    method: 'POST',
    body: JSON.stringify({ productId, quantity: 1 }),
  });
  state.cart = data.items;
  renderCart();
  showToast('Added to cart!');
}

async function updateCartItem(productId, quantity) {
  const data = await api(`/api/cart/items/${productId}`, {
    method: 'PATCH',
    body: JSON.stringify({ quantity }),
  });
  state.cart = data.items;
  renderCart();
}

async function removeCartItem(productId) {
  const data = await api(`/api/cart/items/${productId}`, { method: 'DELETE' });
  state.cart = data.items;
  renderCart();
  showToast('Item removed');
}

/* ══════════════════════════════════════
   EVENT LISTENERS
   ══════════════════════════════════════ */

// Cart drawer
if (el.navCartBtn) el.navCartBtn.addEventListener('click', openCart);
if (el.closeCartBtn) el.closeCartBtn.addEventListener('click', closeCart);
if (el.drawerOverlay) el.drawerOverlay.addEventListener('click', closeCart);

// Auth
if (el.navAuthBtn) el.navAuthBtn.addEventListener('click', () => { if (!state.user) openAuth(); });
if (el.closeAuthBtn) el.closeAuthBtn.addEventListener('click', closeAuth);
if (el.authOverlay) el.authOverlay.addEventListener('click', (e) => { if (e.target === el.authOverlay) closeAuth(); });

// Logout
if (el.navLogoutBtn) el.navLogoutBtn.addEventListener('click', async () => {
  await api('/api/auth/logout', { method: 'POST' });
  state.user = null;
  renderAuth();
  showToast('Logged out');
});

// Auth tabs
document.querySelectorAll('.auth-tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.auth-tab').forEach((t) => t.classList.remove('active'));
    document.querySelectorAll('.auth-form-panel').forEach((p) => p.classList.remove('active'));
    tab.classList.add('active');
    (tab.dataset.tab === 'login' ? el.loginPanel : el.registerPanel)?.classList.add('active');
  });
});

// Login
if (el.loginForm) {
  el.loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(el.loginForm);
    try {
      const data = await api('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: fd.get('email'), password: fd.get('password') }),
      });
      state.user = data.user;
      renderAuth();
      closeAuth();
      el.loginForm.reset();
      showToast(`Welcome back, ${data.user.name}!`);
    } catch (err) {
      showToast(err.message, 'error');
    }
  });
}

// Register
if (el.registerForm) {
  el.registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(el.registerForm);
    try {
      const data = await api('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name: fd.get('name'), email: fd.get('email'), password: fd.get('password') }),
      });
      state.user = data.user;
      renderAuth();
      closeAuth();
      el.registerForm.reset();
      showToast(`Account created! Welcome, ${data.user.name}!`);
    } catch (err) {
      showToast(err.message, 'error');
    }
  });
}

// Category bar clicks
if (el.categoryBarInner) {
  el.categoryBarInner.addEventListener('click', (e) => {
    const btn = e.target.closest('.cat-btn');
    if (!btn) return;
    state.activeCategory = btn.dataset.category;
    renderCategoryBar();
    renderCategoryFilters();
    renderProducts();
    document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
  });
}

// Category filter clicks
if (el.categoryFilter) {
  el.categoryFilter.addEventListener('click', (e) => {
    const btn = e.target.closest('.filter-btn');
    if (!btn) return;
    state.activeCategory = btn.dataset.category;
    renderCategoryBar();
    renderCategoryFilters();
    renderProducts();
  });
}

// Search
if (el.searchInput) {
  let searchTimeout;
  el.searchInput.addEventListener('input', () => {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => renderProducts(), 250);
  });
}

// Product grid: Add to cart
if (el.productGrid) {
  el.productGrid.addEventListener('click', async (e) => {
    const btn = e.target.closest('.add-to-cart-btn');
    if (!btn) return;
    e.preventDefault();
    const productId = btn.dataset.productId;
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner"></span>';
    try {
      await addToCart(productId);
      btn.textContent = '✓ Added';
      setTimeout(() => { btn.textContent = 'Add to Cart'; btn.disabled = false; }, 1200);
    } catch (err) {
      showToast(err.message, 'error');
      btn.textContent = 'Add to Cart';
      btn.disabled = false;
    }
  });
}

// Cart item actions
if (el.cartItems) {
  el.cartItems.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const productId = btn.dataset.productId;
    const item = state.cart.find((i) => i.productId === productId);
    if (!item) return;
    try {
      if (btn.dataset.action === 'increase') await updateCartItem(productId, item.quantity + 1);
      else if (btn.dataset.action === 'decrease') {
        if (item.quantity === 1) await removeCartItem(productId);
        else await updateCartItem(productId, item.quantity - 1);
      }
      else if (btn.dataset.action === 'remove') await removeCartItem(productId);
    } catch (err) {
      showToast(err.message, 'error');
    }
  });
}

// Checkout toggle
if (el.checkoutToggleBtn) {
  el.checkoutToggleBtn.addEventListener('click', () => {
    if (!state.user) {
      showToast('Please sign in before checkout', 'error');
      openAuth();
      return;
    }
    el.checkoutForm.classList.remove('hidden');
    el.checkoutToggleBtn.classList.add('hidden');
  });
}

// Checkout
if (el.checkoutForm) {
  el.checkoutForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!state.user) { showToast('Please sign in first', 'error'); openAuth(); return; }
    const fd = new FormData(el.checkoutForm);
    try {
      const data = await api('/api/orders', {
        method: 'POST',
        body: JSON.stringify({
          shippingName: fd.get('shippingName'),
          shippingEmail: fd.get('shippingEmail'),
          shippingAddress: fd.get('shippingAddress'),
        }),
      });
      showToast(`Order ${data.orderNumber} placed! 🎉`);
      el.checkoutForm.reset();
      el.checkoutForm.classList.add('hidden');
      el.checkoutToggleBtn.classList.remove('hidden');
      await loadCart();
    } catch (err) {
      showToast(err.message, 'error');
    }
  });
}

/* ══════════════════════════════════════
   INITIALIZE
   ══════════════════════════════════════ */
window.addEventListener('DOMContentLoaded', async () => {
  try {
    await Promise.all([loadProducts(), loadCart(), loadUser()]);
  } catch (err) {
    console.error(err);
    if (el.productsStatus) el.productsStatus.textContent = 'Unable to load store data.';
  }
});