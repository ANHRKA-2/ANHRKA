import { db } from "../firebase-config.js";
import {
  collection,
  onSnapshot
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const grid = document.getElementById("productGrid");
const categoryList = document.getElementById("categoryList");
const searchInput = document.getElementById("productSearch");
const year = document.getElementById("year");
const menuToggle = document.getElementById("menuToggle");
const mainNav = document.querySelector(".main-nav");

if (year) year.textContent = new Date().getFullYear();

let products = [];
let selectedCategory = "all";

menuToggle?.addEventListener("click", () => {
  const isOpen = mainNav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});
mainNav?.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
  mainNav.classList.remove("open");
  menuToggle?.setAttribute("aria-expanded", "false");
}));

function money(value) {
  return "Rs. " + new Intl.NumberFormat("en-PK", { maximumFractionDigits: 0 }).format(Number(value) || 0);
}
function safeImageUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : "";
  } catch {
    return "";
  }
}
function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}
function whatsappLink(product) {
  const message = `Assalam-o-alaikum, I am interested in ${product.name} (${money(product.price)}). Please share details.`;
  return `https://wa.me/923323778295?text=${encodeURIComponent(message)}`;
}
function renderCategories() {
  const categories = [...new Set(products.map(p => String(p.category || "").trim()).filter(Boolean))].sort();
  categoryList.innerHTML = "";
  const all = document.createElement("button");
  all.className = `category-chip${selectedCategory === "all" ? " active" : ""}`;
  all.dataset.category = "all";
  all.textContent = "All pieces";
  categoryList.appendChild(all);
  categories.forEach(category => {
    const button = document.createElement("button");
    button.className = `category-chip${selectedCategory === category ? " active" : ""}`;
    button.dataset.category = category;
    button.textContent = category;
    categoryList.appendChild(button);
  });
}
function renderProducts() {
  const term = (searchInput?.value || "").trim().toLowerCase();
  const shown = products.filter(product => {
    const categoryMatch = selectedCategory === "all" || product.category === selectedCategory;
    const searchMatch = !term || `${product.name} ${product.category} ${product.description || ""}`.toLowerCase().includes(term);
    return categoryMatch && searchMatch;
  });

  if (!shown.length) {
    const hasProducts = products.length > 0;
    grid.innerHTML = `<div class="empty-state"><strong>${hasProducts ? "No matching pieces" : "The collection is being prepared."}</strong><p>${hasProducts ? "Try another search or category." : "Please check back soon, or contact us on WhatsApp for assistance."}</p></div>`;
    return;
  }

  shown.sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
  grid.innerHTML = shown.map((product, index) => {
    const image = safeImageUrl(product.imageUrl);
    const imageMarkup = image
      ? `<img src="${escapeHtml(image)}" alt="${escapeHtml(product.name)}" loading="lazy" onerror="this.remove()">`
      : `<div class="image-placeholder" aria-hidden="true">A.</div>`;
    return `
      <article class="product-card" style="animation-delay:${Math.min(index * 70, 350)}ms">
        <div class="product-image-wrap">
          ${imageMarkup}
          ${product.featured ? '<span class="product-badge">Selected</span>' : ""}
        </div>
        <div class="product-info">
          <div>
            <p class="product-category">${escapeHtml(product.category || "ANHRKA")}</p>
            <h3 class="product-name">${escapeHtml(product.name)}</h3>
          </div>
          <span class="product-price">${money(product.price)}</span>
        </div>
        ${product.description ? `<p class="product-description">${escapeHtml(product.description)}</p>` : ""}
        <a class="product-order" href="${whatsappLink(product)}" target="_blank" rel="noopener">ENQUIRE ON WHATSAPP ↗</a>
      </article>`;
  }).join("");
}
categoryList?.addEventListener("click", event => {
  const button = event.target.closest("button[data-category]");
  if (!button) return;
  selectedCategory = button.dataset.category;
  renderCategories();
  renderProducts();
});
searchInput?.addEventListener("input", renderProducts);

grid.innerHTML = '<div class="loading-state"><span class="loader"></span><p>Curating the collection…</p></div>';
onSnapshot(collection(db, "products"), snapshot => {
  products = snapshot.docs
    .map(doc => ({ id: doc.id, ...doc.data() }))
    .filter(product => product.active !== false && product.name)
    .sort((a, b) => {
      const aTime = a.createdAt?.toMillis?.() || 0;
      const bTime = b.createdAt?.toMillis?.() || 0;
      return bTime - aTime;
    });
  if (selectedCategory !== "all" && !products.some(p => p.category === selectedCategory)) selectedCategory = "all";
  renderCategories();
  renderProducts();
}, error => {
  console.error("ANHRKA storefront Firestore error:", error);
  grid.innerHTML = '<div class="empty-state"><strong>Collection could not load.</strong><p>Please refresh later or contact ANHRKA on WhatsApp.</p></div>';
});
