// 🔐 Redirect farmer away from customer page
let currentUser = JSON.parse(localStorage.getItem("currentUser"));
if (currentUser && currentUser.role === "farmer") {
  window.location.href = "farmer.html";
}
const API = "http://localhost:3000";

// 🧠 Quantity storage
let quantities = {};

// 📦 Load products FROM BACKEND
async function loadProducts() {
  let container = document.getElementById("product-list");
  if (!container) return;

  container.innerHTML = "<p>Loading products...</p>";

  try {
    const res = await fetch(`${API}/products`);
    const products = await res.json();

    container.innerHTML = "";

    if (products.length === 0) {
      container.innerHTML = "<p>No products available</p>";
      return;
    }

    products.forEach((p, index) => {
      container.innerHTML += `
        <div class="col-md-3">
          <div class="card p-3 text-center">

            <img src="${p.image || 'https://via.placeholder.com/200'}" 
                 style="height:150px; object-fit:cover; border-radius:10px; margin-bottom:10px;">

            <h5>${p.name}</h5>
            <p class="text-success fw-bold">₹${p.price}</p>

            <div class="d-flex justify-content-center align-items-center mb-2">
              <button class="btn btn-outline-danger btn-sm" onclick="changeQty(${index}, -1)">-</button>
              <span id="qty-${index}" class="mx-2">1</span>
              <button class="btn btn-outline-success btn-sm" onclick="changeQty(${index}, 1)">+</button>
            </div>

            <button class="btn btn-success w-100"
              onclick="addToCart('${p.name}', ${p.price}, '${p.farmer}', ${index})">
              Add to Cart 🛒
            </button>

          </div>
        </div>
      `;
    });

  } catch (err) {
    container.innerHTML = "<p class='text-danger'>Failed to load products. Is the backend running?</p>";
    console.error(err);
  }
}

// ➕➖ Change quantity
function changeQty(index, change) {
  if (!quantities[index]) quantities[index] = 1;
  quantities[index] += change;
  if (quantities[index] < 1) quantities[index] = 1;

  let el = document.getElementById(`qty-${index}`);
  if (el) el.innerText = quantities[index];
}

// 🛒 Add to cart (cart stays in localStorage)
function addToCart(name, price, farmer, index) {
  let cart = JSON.parse(localStorage.getItem("cart")) || [];
  let qty = quantities[index] || 1;

  let existing = cart.find(item => item.name === name && item.farmer === farmer);

  if (existing) {
    existing.quantity = (existing.quantity || 1) + qty;
  } else {
    cart.push({ name, price: Number(price), farmer, quantity: qty });
  }

  localStorage.setItem("cart", JSON.stringify(cart));
  updateCartCount();
  alert("Added to cart ✅");
}

// 🔍 Search products FROM BACKEND
async function searchProducts() {
  let input = document.querySelector("input[type='search']");
  if (!input) return;

  let value = input.value.toLowerCase();

  try {
    const res = await fetch(`${API}/products`);
    const products = await res.json();

    let filtered = products.filter(p =>
      p.name.toLowerCase().includes(value)
    );

    let container = document.getElementById("product-list");
    if (!container) return;

    container.innerHTML = "";

    filtered.forEach((p, index) => {
      container.innerHTML += `
        <div class="col-md-3">
          <div class="card p-3 text-center">

            <img src="${p.image || 'https://via.placeholder.com/200'}" 
                 style="height:150px; object-fit:cover; border-radius:10px; margin-bottom:10px;">

            <h5>${p.name}</h5>
            <p class="text-success fw-bold">₹${p.price}</p>

            <div class="d-flex justify-content-center align-items-center mb-2">
              <button onclick="changeQty(${index}, -1)" class="btn btn-outline-danger btn-sm">-</button>
              <span id="qty-${index}" class="mx-2">1</span>
              <button onclick="changeQty(${index}, 1)" class="btn btn-outline-success btn-sm">+</button>
            </div>

            <button class="btn btn-success w-100"
              onclick="addToCart('${p.name}', ${p.price}, '${p.farmer}', ${index})">
              Add to Cart 🛒
            </button>

          </div>
        </div>
      `;
    });

  } catch (err) {
    console.error("Search error:", err);
  }
}

// 🔢 Cart count
function updateCartCount() {
  let cart = JSON.parse(localStorage.getItem("cart")) || [];
  let countEl = document.getElementById("cart-count");
  if (countEl) {
    countEl.innerText = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);
  }
}

// 🚀 Init
loadProducts();
updateCartCount()
// 🔍 Filter by category
async function filterCategory(category) {
  try {
    const res = await fetch(`${API}/products`);
    const products = await res.json();

    let filtered = products.filter(p =>
      p.name.toLowerCase().includes(category.toLowerCase()) ||
      (p.category && p.category.toLowerCase() === category.toLowerCase())
    );

    let container = document.getElementById("product-list");
    container.innerHTML = "";

    if (filtered.length === 0) {
      container.innerHTML = `<p class='text-muted text-center'>No ${category} products found</p>`;
      // Show all products if nothing found
      loadProducts();
      return;
    }

    filtered.forEach((p, index) => {
      container.innerHTML += `
        <div class="col-md-3">
          <div class="card p-3 text-center">
            <img src="${p.image || 'https://via.placeholder.com/200'}" 
                 style="height:150px; object-fit:cover; border-radius:10px; margin-bottom:10px;">
            <h5>${p.name}</h5>
            <p class="text-success fw-bold">₹${p.price}</p>
            <button class="btn btn-success w-100"
              onclick="addToCart('${p.name}', ${p.price}, '${p.farmer}', ${index})">
              Add to Cart 🛒
            </button>
          </div>
        </div>
      `;
    });

    // Scroll to products
    document.getElementById("product-list").scrollIntoView({behavior: "smooth"});

  } catch (err) {
    console.error("Filter error:", err);
  }
}