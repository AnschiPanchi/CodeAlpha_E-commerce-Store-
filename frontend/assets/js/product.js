/* ══════════════════════════════════════
   CONSTANTS
   ══════════════════════════════════════ */
const CATEGORY_EMOJI = {
  Electronics: '🎧', Home: '🏠', Footwear: '👟', Accessories: '🎒',
  Wearables: '⌚', Fashion: '👕', Sports: '🏋️', Mobiles: '📱',
};

const getCategoryEmoji = (cat) => CATEGORY_EMOJI[cat] || '📦';
const getSwatchClass = (cat) => 'swatch-' + (cat || '').toLowerCase();

/* ══════════════════════════════════════
   DOM REFS
   ══════════════════════════════════════ */
const $ = (id) => document.getElementById(id);

const el = {
  productDetails: $('productDetails'),
  cartBadge: $('cartBadge'),
  cartItems: $('cartItems'),
  cartTotal: $('cartTotal'),
  cartDrawer: $('cartDrawer'),
  cartFooter: $('cartFooter'),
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
  toastContainer: $('toastContainer'),
};

const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
let cart = [];
let user = null;
let selectedQty = 1;

/* ══════════════════════════════════════
   HELPERS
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

function openCart() {
  el.cartDrawer.classList.add('open');
  el.drawerOverlay.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeCart() {
  el.cartDrawer.classList.remove('open');
  el.drawerOverlay.classList.remove('open');
  document.body.style.overflow = '';
}

function openAuth() {
  el.authOverlay.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeAuth() {
  el.authOverlay.classList.remove('open');
  document.body.style.overflow = '';
}

/* ══════════════════════════════════════
   RENDER: CART
   ══════════════════════════════════════ */
function renderCart() {
  const totalItems = cart.reduce((s, i) => s + i.quantity, 0);
  const totalAmount = cart.reduce((s, i) => s + i.quantity * i.price, 0);

  if (el.cartBadge) { el.cartBadge.textContent = totalItems; el.cartBadge.dataset.count = totalItems; }
  if (el.cartTotal) el.cartTotal.textContent = money.format(totalAmount);

  if (cart.length === 0) {
    el.cartItems.innerHTML = `<div class="cart-empty"><div class="cart-empty-icon">🛒</div><p>Your cart is empty</p></div>`;
    if (el.cartFooter) el.cartFooter.classList.add('hidden');
    return;
  }
  if (el.cartFooter) el.cartFooter.classList.remove('hidden');

  el.cartItems.innerHTML = cart.map((item) => `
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

function renderAuth() {
  if (!el.navAuthLabel) return;
  if (user) {
    el.navAuthLabel.innerHTML = `<span class="nav-user-name">${user.name}</span>`;
    if (el.navLogoutBtn) el.navLogoutBtn.classList.remove('hidden');
  } else {
    el.navAuthLabel.textContent = 'Login';
    if (el.navLogoutBtn) el.navLogoutBtn.classList.add('hidden');
  }
}

/* ══════════════════════════════════════
   RENDER: PRODUCT DETAIL
   ══════════════════════════════════════ */
function renderProduct(product) {
  selectedQty = 1;
  const stockLow = product.stock <= 10;

  el.productDetails.innerHTML = `
    <div class="product-detail animate-in">
      <div class="product-detail-swatch">
        <img src="${product.image}" alt="${product.name}" class="product-detail-img" />
      </div>
      <div class="product-detail-info">
        <div class="product-detail-category">${getCategoryEmoji(product.category)} ${product.category}</div>
        <h1 class="product-detail-name">${product.name}</h1>
        <p class="product-detail-desc">${product.description}</p>
        <div class="product-detail-price">${money.format(product.price)}</div>
        <div class="product-detail-stock">
          <span class="stock-badge ${stockLow ? 'low' : ''}">${stockLow ? '⚠ Only' : '●'} ${product.stock} in stock</span>
        </div>
        <div class="product-detail-actions">
          <div class="quantity-selector">
            <button type="button" id="qtyDecrease">−</button>
            <span class="qty-value" id="qtyValue">1</span>
            <button type="button" id="qtyIncrease">+</button>
          </div>
          <button class="btn btn-primary" id="addToCartBtn">🛒 Add to Cart</button>
          <button class="btn btn-warning" id="buyNowBtn">⚡ Buy Now</button>
        </div>
      </div>
    </div>
  `;

  $('qtyDecrease').addEventListener('click', () => {
    if (selectedQty > 1) { selectedQty--; $('qtyValue').textContent = selectedQty; }
  });
  $('qtyIncrease').addEventListener('click', () => {
    if (selectedQty < product.stock) { selectedQty++; $('qtyValue').textContent = selectedQty; }
  });

  $('addToCartBtn').addEventListener('click', async () => {
    const btn = $('addToCartBtn');
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner"></span>';
    try {
      const data = await api('/api/cart/add', {
        method: 'POST',
        body: JSON.stringify({ productId: product.id, quantity: selectedQty }),
      });
      cart = data.items;
      renderCart();
      btn.textContent = '✓ Added!';
      showToast(`${product.name} added to cart`);
      setTimeout(() => { btn.textContent = '🛒 Add to Cart'; btn.disabled = false; }, 1500);
    } catch (err) {
      showToast(err.message, 'error');
      btn.textContent = '🛒 Add to Cart';
      btn.disabled = false;
    }
  });

  $('buyNowBtn').addEventListener('click', async () => {
    const btn = $('buyNowBtn');
    btn.disabled = true;
    try {
      await api('/api/cart/add', {
        method: 'POST',
        body: JSON.stringify({ productId: product.id, quantity: selectedQty }),
      });
      const data = await api('/api/cart');
      cart = data.items;
      renderCart();
      openCart();
    } catch (err) {
      showToast(err.message, 'error');
    }
    btn.disabled = false;
  });
}

/* ══════════════════════════════════════
   EVENT LISTENERS
   ══════════════════════════════════════ */
if (el.navCartBtn) el.navCartBtn.addEventListener('click', openCart);
if (el.closeCartBtn) el.closeCartBtn.addEventListener('click', closeCart);
if (el.drawerOverlay) el.drawerOverlay.addEventListener('click', closeCart);

if (el.navAuthBtn) el.navAuthBtn.addEventListener('click', () => { if (!user) openAuth(); });
if (el.closeAuthBtn) el.closeAuthBtn.addEventListener('click', closeAuth);
if (el.authOverlay) el.authOverlay.addEventListener('click', (e) => { if (e.target === el.authOverlay) closeAuth(); });

if (el.navLogoutBtn) el.navLogoutBtn.addEventListener('click', async () => {
  await api('/api/auth/logout', { method: 'POST' });
  user = null; renderAuth(); showToast('Logged out');
});

document.querySelectorAll('.auth-tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.auth-tab').forEach((t) => t.classList.remove('active'));
    document.querySelectorAll('.auth-form-panel').forEach((p) => p.classList.remove('active'));
    tab.classList.add('active');
    (tab.dataset.tab === 'login' ? el.loginPanel : el.registerPanel)?.classList.add('active');
  });
});

if (el.loginForm) {
  el.loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(el.loginForm);
    try {
      const data = await api('/api/auth/login', { method: 'POST', body: JSON.stringify({ email: fd.get('email'), password: fd.get('password') }) });
      user = data.user; renderAuth(); closeAuth(); el.loginForm.reset();
      showToast(`Welcome back, ${data.user.name}!`);
    } catch (err) { showToast(err.message, 'error'); }
  });
}

if (el.registerForm) {
  el.registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(el.registerForm);
    try {
      const data = await api('/api/auth/register', { method: 'POST', body: JSON.stringify({ name: fd.get('name'), email: fd.get('email'), password: fd.get('password') }) });
      user = data.user; renderAuth(); closeAuth(); el.registerForm.reset();
      showToast(`Welcome, ${data.user.name}!`);
    } catch (err) { showToast(err.message, 'error'); }
  });
}

// Cart item actions
if (el.cartItems) {
  el.cartItems.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const productId = btn.dataset.productId;
    const item = cart.find((i) => i.productId === productId);
    if (!item) return;
    try {
      if (btn.dataset.action === 'increase') {
        const data = await api(`/api/cart/items/${productId}`, { method: 'PATCH', body: JSON.stringify({ quantity: item.quantity + 1 }) });
        cart = data.items; renderCart();
      } else if (btn.dataset.action === 'decrease') {
        if (item.quantity === 1) { const data = await api(`/api/cart/items/${productId}`, { method: 'DELETE' }); cart = data.items; renderCart(); }
        else { const data = await api(`/api/cart/items/${productId}`, { method: 'PATCH', body: JSON.stringify({ quantity: item.quantity - 1 }) }); cart = data.items; renderCart(); }
      } else if (btn.dataset.action === 'remove') {
        const data = await api(`/api/cart/items/${productId}`, { method: 'DELETE' });
        cart = data.items; renderCart(); showToast('Item removed');
      }
    } catch (err) { showToast(err.message, 'error'); }
  });
}

/* ══════════════════════════════════════
   INITIALIZE
   ══════════════════════════════════════ */
function getProductId() {
  return new URLSearchParams(window.location.search).get('id');
}

window.addEventListener('DOMContentLoaded', async () => {
  try {
    const [cartData, userData] = await Promise.all([api('/api/cart'), api('/api/auth/me')]);
    cart = cartData.items; user = userData.user;
    renderCart(); renderAuth();
  } catch (err) { console.error(err); }

  const productId = getProductId();
  if (!productId) {
    el.productDetails.innerHTML = `<p style="color:var(--text-muted); padding:40px; text-align:center;">No product selected. <a href="/" style="color:var(--primary);">Browse catalog</a></p>`;
    return;
  }

  try {
    const product = await api(`/api/products/${productId}`);
    renderProduct(product);
    document.title = `${product.name} | CodeAlpha Store`;
  } catch (err) {
    el.productDetails.innerHTML = `<p style="color:var(--error); padding:40px; text-align:center;">${err.message}</p>`;
  }
});