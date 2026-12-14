# Design Document

## Overview

The simple e-commerce app is a single HTML file (`index.html`) supported by a separate stylesheet (`style.css`) and a JavaScript module (`app.js`). There is no build step, no framework, and no server. All product data lives in a JS array inside `data.js`. The app simulates page navigation by showing and hiding `<section>` elements, keeping the browser URL stable.

**Key decisions:**

- One HTML file with multiple `<section>` views toggled via a `data-view` attribute and CSS `display` rules, avoiding a router library.
- Cart state is a plain JS array serialized to `localStorage` on every mutation.
- Product images use free placeholder URLs (`https://picsum.photos`) so the app works out of the box without local assets.
- No external CSS framework — custom CSS variables drive the entire design system.

---

## Architecture

```mermaid
graph TD
    A[index.html] --> B[style.css]
    A --> C[data.js]
    A --> D[app.js]
    D --> E[cartStore]
    D --> F[renderProducts]
    D --> G[renderCart]
    D --> H[renderDetail]
    D --> I[renderCheckout]
    E --> J[localStorage]
```

The user interacts only with `index.html`. `app.js` handles all events and calls render functions that rewrite the relevant section's innerHTML. `cartStore` is the single source of truth for cart state.

---

## File Structure

```
revocodingcamp/
├── index.html      ← markup skeleton + section wrappers
├── style.css       ← design system, layout, components, animations
├── data.js         ← product array (8 products)
└── app.js          ← state, event handling, render functions
```

---

## Components and Interfaces

### Views (HTML sections)

| Section ID | Visible when | Contents |
|---|---|---|
| `#view-listing` | default / back from detail | header, search bar, product grid |
| `#view-detail` | product card clicked | large image, full description, Add to Cart |
| `#view-cart` | cart icon clicked | cart line items, summary, Checkout button |
| `#view-checkout` | Checkout clicked | shipping + payment form |
| `#view-confirmation` | form submitted successfully | order success message |

Navigation is managed by a single `showView(id)` function that adds `active` to the target section and removes it from all others.

### Product Data Shape (`data.js`)

```js
const PRODUCTS = [
  {
    id: 1,
    name: "Product Name",
    price: 29.99,          // number, USD
    description: "Short description shown on the card.",
    detail: "Longer description shown on the detail view.",
    image: "https://picsum.photos/seed/prod1/400/300"
  },
  // … 7 more
];
```

### Cart Store (`app.js`)

```js
// State
let cart = [];   // CartItem[]

// CartItem shape
// { id: number, name: string, price: number, image: string, quantity: number }

// Public API
cartStore.add(product)       // adds or increments quantity
cartStore.remove(id)         // removes line
cartStore.setQty(id, qty)    // sets quantity; removes if qty <= 0
cartStore.clear()            // empties cart
cartStore.total()            // returns sum of price * quantity
cartStore.count()            // returns sum of all quantities (for badge)
cartStore.load()             // reads from localStorage on startup
cartStore.save()             // writes to localStorage (called after every mutation)
```

### Render Functions

| Function | Writes to | Called when |
|---|---|---|
| `renderProducts(filter)` | `#view-listing` grid | page load, search input, back from detail |
| `renderDetail(productId)` | `#view-detail` | card clicked |
| `renderCart()` | `#view-cart` | cart icon clicked, any cart mutation |
| `renderCheckout()` | `#view-checkout` | Checkout button clicked |
| `renderConfirmation()` | `#view-confirmation` | form submitted successfully |
| `updateBadge()` | `#cart-badge` span | every cart mutation |

---

## Data Models

### Product (read-only, from `data.js`)

| Field | Type | Notes |
|---|---|---|
| `id` | `number` | unique, used as key |
| `name` | `string` | displayed on card and detail |
| `price` | `number` | USD float, formatted with `toLocaleString('en-US', {style:'currency', currency:'USD'})` |
| `description` | `string` | shown on Product Card |
| `detail` | `string` | shown only on detail view |
| `image` | `string` | URL |

### CartItem (mutable, in `localStorage`)

| Field | Type | Notes |
|---|---|---|
| `id` | `number` | matches Product id |
| `name` | `string` | copied from Product at add time |
| `price` | `number` | copied from Product at add time |
| `image` | `string` | copied from Product at add time |
| `quantity` | `number` | >= 1 |

---

## Layout and Styling

### Design Tokens (CSS variables on `:root`)

```css
--color-primary: #2563eb;
--color-primary-dark: #1d4ed8;
--color-accent: #f59e0b;
--color-bg: #f8fafc;
--color-surface: #ffffff;
--color-text: #1e293b;
--color-text-muted: #64748b;
--color-danger: #ef4444;
--color-border: #e2e8f0;
--radius: 0.75rem;
--shadow: 0 2px 8px rgba(0,0,0,0.08);
--transition: 0.2s ease;
```

### Responsive Breakpoints

| Breakpoint | Grid columns |
|---|---|
| < 600 px (mobile) | 1 |
| 600 – 899 px (tablet) | 2 |
| ≥ 900 px (desktop) | 3 |
| ≥ 1200 px (large desktop) | 4 |

Implemented with CSS Grid and `@media` queries; no JS involvement.

### Animations

- Product cards: `@keyframes fadeInUp` — opacity 0→1 and translateY 20px→0, duration 0.4 s, staggered with `animation-delay` calculated inline (`index * 0.05s`).
- Cart panel slide: cart view transitions in with a subtle `fadeIn`.
- Button hover: `transform: translateY(-1px)` + `box-shadow` deepens on hover.

---

## Event Handling

All events are delegated to `document` or the nearest stable container to avoid re-binding after innerHTML rewrites.

| Event | Target selector | Handler |
|---|---|---|
| `click` | `.product-card` | `handleCardClick(e)` → `renderDetail` |
| `click` | `#btn-back` | `showView('#view-listing')` + `renderProducts` |
| `click` | `.btn-add-to-cart` | `handleAddToCart(e)` → `cartStore.add` + `updateBadge` |
| `click` | `#cart-icon` | `renderCart()` + `showView('#view-cart')` |
| `click` | `.btn-remove` | `handleRemove(e)` → `cartStore.remove` + `renderCart` |
| `input` | `.qty-input` | `handleQtyChange(e)` → `cartStore.setQty` + `renderCart` |
| `click` | `#btn-checkout` | `renderCheckout()` + `showView('#view-checkout')` |
| `submit` | `#checkout-form` | `handleCheckoutSubmit(e)` |
| `input` | `#search-input` | `handleSearch(e)` → `renderProducts(query)` |

---

## Form Validation

`handleCheckoutSubmit` runs synchronous client-side validation before proceeding:

1. Collect all `[required]` inputs inside `#checkout-form`.
2. For each empty input, add class `input-error` and insert a sibling `<span class="error-msg">` with the field's `data-label` value.
3. If any errors exist, focus the first invalid field and return early.
4. On success: call `cartStore.clear()`, `updateBadge()`, `renderConfirmation()`, `showView('#view-confirmation')`.

---

## Error Handling

| Scenario | Behavior |
|---|---|
| `localStorage` unavailable | `cartStore.load` / `cartStore.save` wrapped in try/catch; app works with in-memory cart only |
| Invalid `localStorage` JSON | Caught; cart resets to `[]` |
| Product id not found in `PRODUCTS` | `renderDetail` shows a "Product not found" message |
| Empty search result | `renderProducts` renders a `<p class="no-results">No products found.</p>` |

---

## Testing Strategy

This is a purely browser-rendered UI with no server logic. Property-based testing does not fit the behavior (all logic is rendering, event handling, and simple array mutations). The appropriate test strategies are:

- **Manual smoke tests**: open `index.html` in a browser and verify each view renders correctly.
- **Example-based unit tests** (optional, using plain `<script>` test helpers or Vitest if a build step is added later): test `cartStore.add`, `cartStore.remove`, `cartStore.setQty`, `cartStore.total`, and `cartStore.count` with known inputs and expected outputs.
- **Accessibility check**: run axe DevTools or Lighthouse in Chrome DevTools against the loaded page.
- **Responsive check**: use Chrome DevTools device toolbar to verify 1/2/3/4-column layout at the defined breakpoints.
