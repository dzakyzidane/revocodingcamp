# Implementation Plan: Simple E-Commerce

## Overview

Build a fully browser-side e-commerce app across four files: `index.html`, `style.css`, `data.js`, and `app.js`. Work proceeds in four waves: scaffold → cart store → all feature views in parallel → accessibility polish.

## Tasks

- [x] 1. Set up project file structure
  - [x] 1.1. Create `index.html` with the HTML skeleton: `<head>`, `<body>`, five `<section>` view wrappers (`#view-listing`, `#view-detail`, `#view-cart`, `#view-checkout`, `#view-confirmation`), and `<script>` tags for `data.js` and `app.js`
    _Requirements: 1.1_
  - [x] 1.2. Create `style.css` and link it in `<head>`; define all CSS custom properties (design tokens) on `:root`
    _Requirements: 6.1_
  - [x] 1.3. Create `data.js` with a `const PRODUCTS` array of 8 product objects (id, name, price, description, detail, image using picsum.photos seed URLs)
    _Requirements: 1.2, 1.3_
  - [x] 1.4. Create `app.js` with a `showView(id)` function and `DOMContentLoaded` entry point that calls `cartStore.load()` and `renderProducts()`
    _Requirements: 1.1_

- [ ] 2. Implement cart store
  - [-] 2.1. Implement `cartStore` object in `app.js` with `add(product)`, `remove(id)`, `setQty(id, qty)`, `clear()`, `total()`, `count()`, `load()`, and `save()` methods
    _Requirements: 3.1, 3.2, 3.5, 3.6_
  - [-] 2.2. Wrap `localStorage` reads and writes in try/catch so the app degrades gracefully when storage is unavailable
    _Requirements: 3.6_
  - [-] 2.3. Implement `updateBadge()` that reads `cartStore.count()` and sets the text content of `#cart-badge`
    _Requirements: 1.1, 3.1_

- [ ] 3. Build the product listing view
  - [~] 3.1. Implement `renderProducts(filter)` to generate Product Card HTML for each product and inject it into the listing grid; apply staggered `animation-delay` inline styles for the fade-in effect
    _Requirements: 1.2, 1.3, 6.4_
  - [~] 3.2. Style the product grid with CSS Grid and `@media` breakpoints for 1 / 2 / 3 / 4 columns at the defined viewport widths
    _Requirements: 1.4_
  - [~] 3.3. Style the Product Card (image, name, price, description, button) using CSS variables; add hover `transform` and `box-shadow` transitions
    _Requirements: 1.3, 6.1, 6.2_
  - [~] 3.4. Define the `@keyframes fadeInUp` animation and apply it to `.product-card` elements
    _Requirements: 6.4_

- [ ] 4. Build the product detail view
  - [~] 4.1. Implement `renderDetail(productId)` to find the product in `PRODUCTS` and write the detail view HTML (large image, name, price, full description, Add to Cart button); show "Product not found" if id is missing
    _Requirements: 2.1_
  - [~] 4.2. Wire the card click event (delegated on `#view-listing`) to call `renderDetail` and `showView('#view-detail')`
    _Requirements: 2.1_
  - [~] 4.3. Wire the Back button click to call `showView('#view-listing')` and `renderProducts()`
    _Requirements: 2.2_
  - [~] 4.4. Style the detail view layout (two-column on desktop, stacked on mobile)
    _Requirements: 2.1, 1.4_

- [ ] 5. Build the cart view
  - [~] 5.1. Implement `renderCart()` to generate cart line HTML (image thumbnail, name, unit price, quantity input, line total, Remove button) and inject into `#view-cart`; show empty-cart message and disable Checkout when cart is empty
    _Requirements: 3.3, 3.4, 4.4_
  - [~] 5.2. Wire the Add to Cart button (delegated, covers both listing and detail views) to call `cartStore.add`, `updateBadge`, and re-render the current view's button state
    _Requirements: 3.1, 3.2_
  - [~] 5.3. Wire the Remove button (delegated on `#view-cart`) to call `cartStore.remove` then `renderCart` and `updateBadge`
    _Requirements: 3.5_
  - [~] 5.4. Wire the quantity input `change` event to call `cartStore.setQty`; if new value is 0 or less call `cartStore.remove`; then `renderCart` and `updateBadge`
    _Requirements: 3.5_
  - [~] 5.5. Wire the cart icon click to call `renderCart` and `showView('#view-cart')`
    _Requirements: 3.3_
  - [~] 5.6. Style the cart view: line item rows, quantity input, totals summary, and Checkout button
    _Requirements: 6.1, 6.2_

- [ ] 6. Build the checkout view
  - [~] 6.1. Implement `renderCheckout()` to inject the Checkout Form HTML into `#view-checkout`: fields for full name, email, shipping address (street, city, zip), card number, expiry, and CVV; each field must have `required` and a `data-label` attribute
    _Requirements: 4.1_
  - [~] 6.2. Implement `handleCheckoutSubmit(e)` with client-side validation: collect all `[required]` fields, mark empties with `.input-error` and an inline `<span class="error-msg">`, focus the first error, and return early
    _Requirements: 4.2_
  - [~] 6.3. On successful validation call `cartStore.clear()`, `updateBadge()`, `renderConfirmation()`, and `showView('#view-confirmation')`
    _Requirements: 4.3_
  - [~] 6.4. Style the checkout form: two-column grid for payment fields on desktop, full-width on mobile; error state styles for `.input-error` and `.error-msg`
    _Requirements: 4.1, 4.2, 6.1_

- [ ] 7. Build the order confirmation view
  - [~] 7.1. Implement `renderConfirmation()` to write a success message with a checkmark icon, order summary text, and a "Continue Shopping" button that calls `showView('#view-listing')` and `renderProducts()`
    _Requirements: 4.3_
  - [~] 7.2. Style the confirmation view (centered, prominent success color, icon)
    _Requirements: 6.1_

- [ ] 8. Implement search
  - [~] 8.1. Add a `<input id="search-input">` element in the header markup inside `index.html`
    _Requirements: 5.1_
  - [~] 8.2. Wire the `input` event on `#search-input` to call `renderProducts(query)` where `query` is the current input value
    _Requirements: 5.2_
  - [~] 8.3. Update `renderProducts(filter)` to compare `filter.toLowerCase()` against each product's name and description; render a no-results message when the filtered list is empty
    _Requirements: 5.2, 5.3_
  - [~] 8.4. Style the search input in the header with focus ring and placeholder
    _Requirements: 6.1, 6.2_

- [ ] 9. Accessibility and polish
  - [~] 9.1. Add `aria-label` to the cart icon button, `aria-live="polite"` to `#cart-badge`, and `role="status"` to the confirmation section
    _Requirements: 6.3_
  - [~] 9.2. Ensure all interactive elements have visible `:focus-visible` outlines using the `--color-primary` token
    _Requirements: 6.3_
  - [~] 9.3. Add a `<noscript>` message in `index.html` telling the visitor that JavaScript is required
    _Requirements: 6.1_
  - [~] 9.4. Verify responsive layout at 375 px, 768 px, 1024 px, and 1440 px using browser DevTools
    _Requirements: 1.4_

## Notes

- Run the app by opening `index.html` directly in a browser — no build step needed.
- Product images load from `https://picsum.photos`; an internet connection is required during development.
- `localStorage` key: `"ecommerce_cart"`.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "1.2", "1.3", "1.4"] },
    { "id": 1, "tasks": ["2.1", "2.2", "2.3"] },
    { "id": 2, "tasks": ["3.1", "3.2", "3.3", "3.4", "4.1", "4.2", "4.3", "4.4", "5.1", "5.2", "5.3", "5.4", "5.5", "5.6", "6.1", "6.2", "6.3", "6.4", "7.1", "7.2", "8.1", "8.2", "8.3", "8.4"] },
    { "id": 3, "tasks": ["9.1", "9.2", "9.3", "9.4"] }
  ]
}
```
