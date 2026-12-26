import { auth, db, PUBLISHER_EMAIL } from "../firebase-config.js";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  updateDoc
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const loginPanel = document.getElementById("loginPanel");
const dashboard = document.getElementById("dashboard");
const deniedPanel = document.getElementById("accessDenied");
const loginForm = document.getElementById("loginForm");
const loginEmail = document.getElementById("loginEmail");
const loginPassword = document.getElementById("loginPassword");
const loginMessage = document.getElementById("loginMessage");
const productForm = document.getElementById("productForm");
const productMessage = document.getElementById("productMessage");
const inventoryList = document.getElementById("inventoryList");
const productCount = document.getElementById("productCount");
const formTitle = document.getElementById("formTitle");
const saveButton = document.getElementById("saveProductButton");
const cancelButton = document.getElementById("cancelEditButton");
const year = document.getElementById("year");

if (year) year.textContent = new Date().getFullYear();

let unsubscribeProducts = null;
let currentProducts = [];

const field = id => document.getElementById(id);
const message = (element, text, isError = false) => {
  element.textContent = text;
  element.style.color = isError ? "#d49a8d" : "#e2c58c";
};
function setView(view) {
  loginPanel.hidden = view !== "login";
  dashboard.hidden = view !== "dashboard";
  deniedPanel.hidden = view !== "denied";
}
function cleanForm() {
  productForm.reset();
  field("productId").value = "";
  field("productActive").checked = true;
  formTitle.textContent = "Add a product";
  saveButton.innerHTML = 'Publish product <span>→</span>';
  cancelButton.hidden = true;
  message(productMessage, "");
}
function formatPrice(value) {
  return "Rs. " + new Intl.NumberFormat("en-PK", { maximumFractionDigits: 0 }).format(Number(value) || 0);
}
function safeImageUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : "";
  } catch { return ""; }
}
function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}
function renderInventory() {
  productCount.textContent = String(currentProducts.length);
  if (!currentProducts.length) {
    inventoryList.innerHTML = '<div class="empty-inventory">No products yet. Add your first product using the form.</div>';
    return;
  }
  const ordered = [...currentProducts].sort((a, b) => {
    const aTime = a.createdAt?.toMillis?.() || 0;
    const bTime = b.createdAt?.toMillis?.() || 0;
    return bTime - aTime;
  });
  inventoryList.innerHTML = ordered.map(product => {
    const image = safeImageUrl(product.imageUrl);
    const thumbnail = image
      ? `<img class="inventory-thumb" src="${escapeHtml(image)}" alt="" onerror="this.style.visibility='hidden'">`
      : '<div class="inventory-thumb"></div>';
    return `<article class="inventory-item">
      ${thumbnail}
      <div>
        <h3>${escapeHtml(product.name)}</h3>
        <p class="inventory-meta">${escapeHtml(product.category || "Uncategorised")} · ${formatPrice(product.price)}</p>
        <span class="inventory-status">${product.active === false ? "Hidden from store" : "Visible in store"}${product.featured ? " · Featured" : ""}</span>
      </div>
      <div class="inventory-actions">
        <button class="text-action" type="button" data-edit="${escapeHtml(product.id)}">Edit</button>
        <button class="text-action delete" type="button" data-delete="${escapeHtml(product.id)}">Delete</button>
      </div>
    </article>`;
  }).join("");
}
function startProductFeed() {
  if (unsubscribeProducts) unsubscribeProducts();
  inventoryList.innerHTML = '<div class="empty-inventory">Loading products…</div>';
  unsubscribeProducts = onSnapshot(collection(db, "products"), snapshot => {
    currentProducts = snapshot.docs.map(item => ({ id: item.id, ...item.data() }));
    renderInventory();
  }, error => {
    console.error("ANHRKA publisher Firestore error:", error);
    inventoryList.innerHTML = '<div class="empty-inventory">Products could not load. Check Firestore Rules and connection.</div>';
  });
}
function editProduct(product) {
  field("productId").value = product.id;
  field("productName").value = product.name || "";
  field("productCategory").value = product.category || "";
  field("productPrice").value = product.price ?? "";
  field("productImage").value = product.imageUrl || "";
  field("productDescription").value = product.description || "";
  field("productFeatured").checked = Boolean(product.featured);
  field("productActive").checked = product.active !== false;
  formTitle.textContent = "Edit product";
  saveButton.innerHTML = 'Save changes <span>→</span>';
  cancelButton.hidden = false;
  message(productMessage, "Editing: " + product.name);
  window.scrollTo({ top: 0, behavior: "smooth" });
}

loginForm.addEventListener("submit", async event => {
  event.preventDefault();
  message(loginMessage, "Signing in…");
  try {
    await signInWithEmailAndPassword(auth, loginEmail.value.trim(), loginPassword.value);
    loginPassword.value = "";
    message(loginMessage, "");
  } catch (error) {
    console.error("Publisher sign-in error:", error);
    const friendly = error.code === "auth/invalid-credential"
      ? "Email or password is incorrect."
      : error.code === "auth/too-many-requests"
      ? "Too many attempts. Please try again later."
      : "Sign-in failed. Check your connection and Firebase Authentication settings.";
    message(loginMessage, friendly, true);
  }
});

productForm.addEventListener("submit", async event => {
  event.preventDefault();
  const name = field("productName").value.trim();
  const category = field("productCategory").value.trim();
  const price = Number(field("productPrice").value);
  const rawImage = field("productImage").value.trim();
  const imageUrl = rawImage ? safeImageUrl(rawImage) : "";
  if (!name || !category || !Number.isFinite(price) || price <= 0) {
    message(productMessage, "Enter a product name, category and a valid price.", true);
    return;
  }
  if (rawImage && (!imageUrl || !imageUrl.startsWith("https://"))) {
    message(productMessage, "Image link must be a valid HTTPS URL.", true);
    return;
  }

  const id = field("productId").value;
  const productData = {
    name,
    category,
    price,
    imageUrl,
    description: field("productDescription").value.trim(),
    featured: field("productFeatured").checked,
    active: field("productActive").checked,
    updatedAt: serverTimestamp()
  };
  saveButton.disabled = true;
  message(productMessage, id ? "Saving changes…" : "Publishing product…");
  try {
    if (id) {
      await updateDoc(doc(db, "products", id), productData);
      message(productMessage, "Product updated.");
    } else {
      await addDoc(collection(db, "products"), { ...productData, createdAt: serverTimestamp() });
      message(productMessage, "Product published successfully.");
    }
    cleanForm();
    message(productMessage, id ? "Product updated successfully." : "Product published successfully.");
  } catch (error) {
    console.error("Product save error:", error);
    message(productMessage, "Could not save. Check Firestore Rules and internet connection.", true);
  } finally {
    saveButton.disabled = false;
  }
});

cancelButton.addEventListener("click", cleanForm);
inventoryList.addEventListener("click", async event => {
  const editButton = event.target.closest("[data-edit]");
  const deleteButton = event.target.closest("[data-delete]");
  if (editButton) {
    const product = currentProducts.find(item => item.id === editButton.dataset.edit);
    if (product) editProduct(product);
  }
  if (deleteButton) {
    const product = currentProducts.find(item => item.id === deleteButton.dataset.delete);
    if (!product || !window.confirm(`Delete "${product.name}" from the collection?`)) return;
    try {
      await deleteDoc(doc(db, "products", product.id));
      message(productMessage, "Product deleted.");
    } catch (error) {
      console.error("Product delete error:", error);
      message(productMessage, "Delete failed. Check Firestore Rules.", true);
    }
  }
});

document.getElementById("signOutButton").addEventListener("click", () => signOut(auth));
document.getElementById("deniedSignOut").addEventListener("click", () => signOut(auth));

onAuthStateChanged(auth, user => {
  if (!user) {
    if (unsubscribeProducts) unsubscribeProducts();
    unsubscribeProducts = null;
    currentProducts = [];
    setView("login");
    return;
  }
  if ((user.email || "").toLowerCase() !== PUBLISHER_EMAIL.toLowerCase()) {
    setView("denied");
    signOut(auth).catch(error => console.error("Could not sign out unauthorised user:", error));
    return;
  }
  setView("dashboard");
  startProductFeed();
});
