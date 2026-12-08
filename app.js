const products = [
  {
    id: "collier-solaire",
    name: "Collier Solaire",
    category: "Colliers",
    material: "Acier inoxydable doré",
    price: 59,
    badge: "Notre essentiel",
    image: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=900&q=82",
    description: "Une chaîne délicate et lumineuse, facile à porter seule ou à superposer. La petite pièce qui trouve naturellement sa place dans votre quotidien."
  },
  {
    id: "creoles-aube",
    name: "Créoles Aube",
    category: "Boucles",
    material: "Laiton doré à l’or fin",
    price: 45,
    badge: "Best-seller",
    image: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=900&q=82",
    description: "Des créoles tout en douceur, juste assez présentes pour illuminer le visage. Légères et agréables, du premier café au dernier verre."
  },
  {
    id: "bague-ondine",
    name: "Bague Ondine",
    category: "Bagues",
    material: "Acier inoxydable doré",
    price: 49,
    badge: "En édition limitée",
    image: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=900&q=82",
    description: "Une ligne organique inspirée par le mouvement de l’eau. Sculpturale sans en faire trop, elle se porte comme une petite signature."
  },
  {
    id: "bracelet-iris",
    name: "Bracelet Iris",
    category: "Bracelets",
    material: "Laiton plaqué or",
    price: 52,
    badge: "",
    image: "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=900&q=82",
    description: "Une maille souple et des reflets dorés qui accompagnent chaque geste. À porter seul ou à associer à vos bracelets préférés."
  },
  {
    id: "collier-lien",
    name: "Collier Lien",
    category: "Colliers",
    material: "Acier inoxydable doré",
    price: 68,
    badge: "",
    image: "https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=900&q=82",
    description: "Un joli lien, un détail qu’on remarque sans savoir pourquoi. Une pièce délicate qui se glisse aussi bien sur un col ouvert qu’un pull léger."
  },
  {
    id: "puces-lueur",
    name: "Puces Lueur",
    category: "Boucles",
    material: "Laiton doré à l’or fin",
    price: 36,
    badge: "À offrir",
    image: "https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=900&q=82",
    description: "Deux petites touches de lumière, discrètes et pleines de charme. Une jolie première paire ou un cadeau qui fait toujours plaisir."
  },
  {
    id: "bague-augustine",
    name: "Bague Augustine",
    category: "Bagues",
    material: "Acier inoxydable doré",
    price: 55,
    badge: "",
    image: "https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=900&q=82",
    description: "Un anneau doux aux proportions équilibrées. À collectionner, à offrir, ou simplement à garder tout près de soi."
  },
  {
    id: "bracelet-eden",
    name: "Bracelet Eden",
    category: "Bracelets",
    material: "Laiton plaqué or",
    price: 62,
    badge: "",
    image: "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=900&q=82",
    description: "Une silhouette épurée, ponctuée de petits détails dorés. Son fermoir ajustable le rend aussi simple à offrir qu’à porter."
  }
];

const currency = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
const productGrid = document.querySelector("#product-grid");
const cartDrawer = document.querySelector("#cart-drawer");
const overlay = document.querySelector("#overlay");
const productModal = document.querySelector("#product-modal");
const checkoutModal = document.querySelector("#checkout-modal");
const searchInput = document.querySelector("#search-input");
const favorites = new Set();
let activeCategory = "Tout";
let favoritesOnly = false;
let toastTimeout;

function readCart() {
  try {
    const stored = JSON.parse(localStorage.getItem("maison-eclat-cart") || "[]");
    if (!Array.isArray(stored)) return [];
    return stored.filter((item) =>
      products.some((product) => product.id === item.id) &&
      Number.isInteger(item.quantity) &&
      item.quantity > 0
    );
  } catch (error) {
    console.warn("Le panier enregistré n’a pas pu être lu.", error);
    return [];
  }
}

let cart = readCart();

function saveCart() {
  try {
    localStorage.setItem("maison-eclat-cart", JSON.stringify(cart));
  } catch (error) {
    console.error("Le panier n’a pas pu être enregistré dans ce navigateur.", error);
    showToast("Le panier ne peut pas être enregistré sur cet appareil.");
  }
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

function visibleProducts() {
  const search = searchInput.value.trim().toLocaleLowerCase("fr");
  return products.filter((product) => {
    const matchesCategory = activeCategory === "Tout" || product.category === activeCategory;
    const matchesSearch = !search || `${product.name} ${product.category} ${product.material}`.toLocaleLowerCase("fr").includes(search);
    const matchesFavorite = !favoritesOnly || favorites.has(product.id);
    return matchesCategory && matchesSearch && matchesFavorite;
  });
}

function renderProducts() {
  const visible = visibleProducts();
  productGrid.innerHTML = visible.map((product) => `
    <article class="product-card">
      <div class="product-image-wrap">
        <button class="product-image-trigger" data-quick-view="${product.id}" aria-label="Voir ${escapeHTML(product.name)}">
          <img class="product-image" src="${product.image}" alt="${escapeHTML(product.name)} — ${escapeHTML(product.material)}" loading="lazy" />
        </button>
        ${product.badge ? `<span class="product-badge">${escapeHTML(product.badge)}</span>` : ""}
        <button class="favorite-button${favorites.has(product.id) ? " is-favorite" : ""}" data-favorite="${product.id}" aria-label="${favorites.has(product.id) ? "Retirer des" : "Ajouter aux"} favoris : ${escapeHTML(product.name)}" aria-pressed="${favorites.has(product.id)}">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 8.8c0 5.2-8.8 10.1-8.8 10.1S3.2 14 3.2 8.8a4.6 4.6 0 0 1 8.8-1.9 4.6 4.6 0 0 1 8.8 1.9Z" /></svg>
        </button>
        <button class="quick-add" data-add="${product.id}">Ajouter au panier — ${currency.format(product.price)}</button>
      </div>
      <div class="product-meta">
        <div><h3 class="product-name">${escapeHTML(product.name)}</h3><span class="product-material">${escapeHTML(product.material)}</span></div>
        <p class="product-price">${currency.format(product.price)}</p>
      </div>
    </article>
  `).join("");
  document.querySelector("#product-total").textContent = `${visible.length} pièce${visible.length === 1 ? "" : "s"}`;
  document.querySelector("#empty-results").hidden = visible.length > 0;
}

function cartQuantity() {
  return cart.reduce((total, item) => total + item.quantity, 0);
}

function renderCart() {
  const quantity = cartQuantity();
  const subtotal = cart.reduce((total, item) => {
    const product = products.find((entry) => entry.id === item.id);
    return total + product.price * item.quantity;
  }, 0);
  document.querySelector("#bag-count").textContent = quantity;
  document.querySelector("#bag-button").setAttribute("aria-label", `Ouvrir le panier, ${quantity} article${quantity === 1 ? "" : "s"}`);
  document.querySelector("#drawer-count").textContent = `(${quantity})`;
  document.querySelector("#cart-subtotal").textContent = currency.format(subtotal);
  document.querySelector("#shipping-note").textContent = subtotal >= 100
    ? "Bonne nouvelle, la livraison est offerte !"
    : `Plus que ${currency.format(100 - subtotal)} pour profiter de la livraison offerte.`;
  document.querySelector("#cart-summary").hidden = quantity === 0;
  document.querySelector("#cart-items").innerHTML = quantity === 0
    ? `<div class="cart-empty"><strong>Il est encore vide.</strong>Et si vous trouviez votre prochain bijou préféré ?</div>`
    : cart.map((item) => {
      const product = products.find((entry) => entry.id === item.id);
      return `
        <article class="cart-item">
          <img src="${product.image}" alt="" />
          <div>
            <h3 class="cart-item-name">${escapeHTML(product.name)}</h3>
            <p class="cart-item-material">${escapeHTML(product.material)}</p>
            <div class="quantity-control" aria-label="Quantité de ${escapeHTML(product.name)}">
              <button data-quantity="${product.id}" data-change="-1" aria-label="Retirer un ${escapeHTML(product.name)}">−</button>
              <span>${item.quantity}</span>
              <button data-quantity="${product.id}" data-change="1" aria-label="Ajouter un ${escapeHTML(product.name)}">+</button>
            </div>
          </div>
          <div><p class="cart-item-price">${currency.format(product.price * item.quantity)}</p><button class="remove-item" data-remove="${product.id}">Supprimer</button></div>
        </article>`;
    }).join("");
}

function showToast(message) {
  const toast = document.querySelector("#toast");
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(toastTimeout);
  toastTimeout = window.setTimeout(() => toast.classList.remove("is-visible"), 2600);
}

function addToCart(id) {
  const item = cart.find((entry) => entry.id === id);
  if (item) item.quantity += 1;
  else cart.push({ id, quantity: 1 });
  saveCart();
  renderCart();
  showToast(`${products.find((product) => product.id === id).name} ajouté au panier`);
}

function setOverlay(open) {
  overlay.hidden = !open;
  document.body.classList.toggle("is-locked", open);
}

function openCart() {
  closePanels();
  cartDrawer.classList.add("is-open");
  cartDrawer.setAttribute("aria-hidden", "false");
  setOverlay(true);
  document.querySelector("#close-drawer").focus();
}

function closePanels() {
  cartDrawer.classList.remove("is-open");
  cartDrawer.setAttribute("aria-hidden", "true");
  productModal.classList.remove("is-open");
  productModal.setAttribute("aria-hidden", "true");
  checkoutModal.classList.remove("is-open");
  checkoutModal.setAttribute("aria-hidden", "true");
  setOverlay(false);
}

function openProduct(id) {
  const product = products.find((item) => item.id === id);
  if (!product) return;
  closePanels();
  document.querySelector("#product-modal-content").innerHTML = `
    <div class="quick-view">
      <img src="${product.image}" alt="${escapeHTML(product.name)} — ${escapeHTML(product.material)}" />
      <div class="quick-view-copy">
        <span class="eyebrow">${escapeHTML(product.category.toLocaleUpperCase("fr"))}</span>
        <h2 id="modal-title">${escapeHTML(product.name)}</h2>
        <p class="quick-view-price">${currency.format(product.price)}</p>
        <p class="product-material">${escapeHTML(product.material)}</p>
        <p class="quick-view-description">${escapeHTML(product.description)}</p>
        <button class="button button-dark" data-add="${product.id}">Ajouter au panier <span>${currency.format(product.price)}</span></button>
      </div>
    </div>`;
  productModal.setAttribute("aria-hidden", "false");
  productModal.classList.add("is-open");
  setOverlay(true);
  productModal.querySelector("[data-add]").focus();
}

function openCheckout() {
  const subtotal = cart.reduce((total, item) => {
    const product = products.find((entry) => entry.id === item.id);
    return total + product.price * item.quantity;
  }, 0);
  document.querySelector("#checkout-summary").textContent =
    `${cartQuantity()} article${cartQuantity() === 1 ? "" : "s"} · ${currency.format(subtotal)}`;
  cartDrawer.classList.remove("is-open");
  cartDrawer.setAttribute("aria-hidden", "true");
  checkoutModal.setAttribute("aria-hidden", "false");
  checkoutModal.classList.add("is-open");
  setOverlay(true);
  checkoutModal.querySelector("input").focus();
}

productGrid.addEventListener("click", (event) => {
  const addButton = event.target.closest("[data-add]");
  const favoriteButton = event.target.closest("[data-favorite]");
  const quickView = event.target.closest("[data-quick-view]");
  if (addButton) {
    event.stopPropagation();
    addToCart(addButton.dataset.add);
  } else if (favoriteButton) {
    event.stopPropagation();
    const id = favoriteButton.dataset.favorite;
    if (favorites.has(id)) favorites.delete(id);
    else favorites.add(id);
    renderProducts();
  } else if (quickView) openProduct(quickView.dataset.quickView);
});

productModal.addEventListener("click", (event) => {
  const addButton = event.target.closest("[data-add]");
  if (!addButton) return;
  addToCart(addButton.dataset.add);
  openCart();
});

document.querySelector("#cart-items").addEventListener("click", (event) => {
  const quantityButton = event.target.closest("[data-quantity]");
  const removeButton = event.target.closest("[data-remove]");
  if (quantityButton) {
    const item = cart.find((entry) => entry.id === quantityButton.dataset.quantity);
    item.quantity += Number(quantityButton.dataset.change);
    cart = cart.filter((entry) => entry.quantity > 0);
    saveCart();
    renderCart();
  } else if (removeButton) {
    cart = cart.filter((entry) => entry.id !== removeButton.dataset.remove);
    saveCart();
    renderCart();
  }
});

document.querySelectorAll(".category-chip").forEach((button) => {
  button.addEventListener("click", () => {
    activeCategory = button.dataset.category;
    document.querySelectorAll(".category-chip").forEach((chip) => {
      const selected = chip === button;
      chip.classList.toggle("is-active", selected);
      chip.setAttribute("aria-pressed", String(selected));
    });
    favoritesOnly = false;
    document.querySelector("#wishlist-toggle").setAttribute("aria-pressed", "false");
    renderProducts();
  });
});

document.querySelectorAll("[data-nav-category]").forEach((link) => {
  link.addEventListener("click", () => {
    activeCategory = link.dataset.navCategory;
    document.querySelectorAll(".category-chip").forEach((chip) => {
      const selected = chip.dataset.category === activeCategory;
      chip.classList.toggle("is-active", selected);
      chip.setAttribute("aria-pressed", String(selected));
    });
    favoritesOnly = false;
    renderProducts();
  });
});

searchInput.addEventListener("input", renderProducts);
document.querySelector("#clear-search").addEventListener("click", () => {
  searchInput.value = "";
  renderProducts();
  searchInput.focus();
});
document.querySelector("#search-toggle").addEventListener("click", (event) => {
  const panel = document.querySelector("#search-panel");
  const opening = panel.hidden;
  panel.hidden = !opening;
  event.currentTarget.setAttribute("aria-expanded", String(opening));
  if (opening) searchInput.focus();
});
document.querySelector("#wishlist-toggle").addEventListener("click", (event) => {
  favoritesOnly = !favoritesOnly;
  event.currentTarget.setAttribute("aria-pressed", String(favoritesOnly));
  renderProducts();
  document.querySelector("#collection").scrollIntoView({ behavior: "smooth" });
});
document.querySelector("#bag-button").addEventListener("click", openCart);
document.querySelector("#close-drawer").addEventListener("click", closePanels);
document.querySelector("#continue-shopping").addEventListener("click", closePanels);
document.querySelector("#checkout-button").addEventListener("click", openCheckout);
overlay.addEventListener("click", closePanels);
document.querySelectorAll("[data-close-modal]").forEach((button) => button.addEventListener("click", closePanels));
document.querySelector("#menu-button").addEventListener("click", (event) => {
  const nav = document.querySelector("#main-nav");
  const opening = !nav.classList.contains("is-open");
  nav.classList.toggle("is-open", opening);
  event.currentTarget.setAttribute("aria-expanded", String(opening));
});
document.querySelector("#main-nav").addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    document.querySelector("#main-nav").classList.remove("is-open");
    document.querySelector("#menu-button").setAttribute("aria-expanded", "false");
  }
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closePanels();
    document.querySelector("#search-panel").hidden = true;
    document.querySelector("#search-toggle").setAttribute("aria-expanded", "false");
    document.querySelector("#main-nav").classList.remove("is-open");
    document.querySelector("#menu-button").setAttribute("aria-expanded", "false");
  }
});

document.querySelector("#newsletter-form").addEventListener("submit", (event) => {
  event.preventDefault();
  document.querySelector("#newsletter-feedback").textContent = "Merci ! Cette démonstration n’enregistre pas votre adresse e-mail.";
  event.currentTarget.reset();
});

document.querySelector("#checkout-form").addEventListener("submit", (event) => {
  event.preventDefault();
  if (!event.currentTarget.reportValidity()) return;
  const itemCount = cartQuantity();
  cart = [];
  saveCart();
  renderCart();
  document.querySelector("#checkout-content").innerHTML = `
    <div class="order-success">
      <span class="eyebrow">MERCI POUR VOTRE CONFIANCE</span>
      <h2 id="checkout-title">Votre commande est prête.</h2>
      <p>Vous avez sélectionné ${itemCount} article${itemCount === 1 ? "" : "s"}. Ceci est une démonstration : aucun paiement n’a été réalisé et aucune commande réelle n’a été transmise.</p>
      <button class="button button-dark" id="finish-checkout">Continuer mes découvertes <span aria-hidden="true">→</span></button>
    </div>`;
  document.querySelector("#finish-checkout").addEventListener("click", closePanels);
});

document.querySelector("#current-year").textContent = new Date().getFullYear();
renderProducts();
renderCart();
