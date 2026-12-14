// ─── Cart state ──────────────────────────────────────────────────────────────

let cart = []; // CartItem[]  { id, name, price, image, quantity }

// ─── Cart store ───────────────────────────────────────────────────────────────

const CART_KEY = 'ecommerce_cart';

const cartStore = {
  /** Load cart from localStorage. Resets to [] on any error. */
  load() {
    try {
      const raw = localStorage.getItem(CART_KEY);
      cart = raw ? JSON.parse(raw) : [];
    } catch (e) {
      cart = [];
    }
  },

  /** Persist current cart to localStorage. */
  save() {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch (e) {
      // localStorage unavailable — cart works in-memory only
    }
  },

  /** Add a product to the cart, or increment its quantity if already present. */
  add(product) {
    const existing = cart.find(item => item.id === product.id);
    if (existing) {
      existing.quantity += 1;
    } else {
      cart.push({
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        quantity: 1,
      });
    }
    this.save();
  },

  /** Remove the item with the given id from the cart. */
  remove(id) {
    cart = cart.filter(item => item.id !== id);
    this.save();
  },

  /** Set quantity for an item. Removes the item if qty <= 0. */
  setQty(id, qty) {
    if (qty <= 0) {
      this.remove(id);
      return;
    }
    const item = cart.find(item => item.id === id);
    if (item) {
      item.quantity = qty;
    }
    this.save();
  },

  /** Empty the cart. */
  clear() {
    cart = [];
    this.save();
  },

  /** Return the total price of all items in the cart. */
  total() {
    return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  },

  /** Return the total number of items (sum of all quantities) in the cart. */
  count() {
    return cart.reduce((sum, item) => sum + item.quantity, 0);
  },
};

function renderProducts(filter) {}

function updateBadge() {
  const badge = document.getElementById('cart-badge');
  if (badge) {
    badge.textContent = cartStore.count();
  }
}

// ─── View navigation ─────────────────────────────────────────────────────────

/**
 * showView(id)
 * Hides every element with class "view", then activates the one matching `id`.
 *
 * @param {string} id  – CSS selector for the target section, e.g. "#view-listing"
 */
function showView(id) {
  document.querySelectorAll('.view').forEach(section => {
    section.classList.remove('active');
  });

  const target = document.querySelector(id);
  if (target) {
    target.classList.add('active');
  }
}

// ─── Entry point ──────────────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
  cartStore.load();
  renderProducts();
  updateBadge();
});
