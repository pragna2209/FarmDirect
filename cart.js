const API = "http://localhost:3000";

let cart = JSON.parse(localStorage.getItem("cart")) || [];

let container = document.getElementById("cart-items");
let totalEl = document.getElementById("total");
let emptyEl = document.getElementById("empty-cart");

let total = 0;

// ❌ Empty cart
if (cart.length === 0) {
  if (emptyEl) emptyEl.style.display = "block";
}

// 📦 Load items
cart.forEach((item, index) => {
  let qty = item.quantity || 1;
  let itemTotal = item.price * qty;
  total += itemTotal;

  let div = document.createElement("div");
  div.className = "card cart-card p-3 mb-3";

  div.innerHTML = `
    <div class="d-flex justify-content-between align-items-center">
      <div>
        <h5>${item.name} (x${qty})</h5>
        <p class="text-success fw-bold">₹${itemTotal}</p>
        <div class="mt-2">
          <button onclick="updateQty(${index}, -1)" class="btn btn-outline-danger btn-sm">-</button>
          <button onclick="updateQty(${index}, 1)" class="btn btn-outline-success btn-sm">+</button>
        </div>
      </div>
      <button onclick="removeItem(${index})" class="btn btn-danger btn-sm">Remove</button>
    </div>
  `;

  if (container) container.appendChild(div);
});

// 💰 Total
if (totalEl) totalEl.innerText = total;

// ➕➖ Update quantity
function updateQty(index, change) {
  let cart = JSON.parse(localStorage.getItem("cart")) || [];
  cart[index].quantity = (cart[index].quantity || 1) + change;

  if (cart[index].quantity <= 0) {
    cart.splice(index, 1);
  }

  localStorage.setItem("cart", JSON.stringify(cart));
  location.reload();
}

// ❌ Remove item
function removeItem(index) {
  let cart = JSON.parse(localStorage.getItem("cart")) || [];
  cart.splice(index, 1);
  localStorage.setItem("cart", JSON.stringify(cart));
  location.reload();
}

// 🧾 Checkout → BACKEND
async function checkout() {
  let currentUser = JSON.parse(localStorage.getItem("currentUser"));

  if (!currentUser) {
    alert("Please login first ❌");
    window.location.href = "login.html";
    return;
  }

  if (cart.length === 0) {
    alert("Cart is empty ❌");
    return;
  }

  let orderData = {
    user: currentUser.email,
    items: cart,
    total: cart.reduce((sum, item) => sum + (item.price * (item.quantity || 1)), 0),
    date: new Date().toLocaleString(),
    status: "Pending"
  };

  try {
    // ✅ Send order to backend (saves in MongoDB)
    const res = await fetch(`${API}/place-order`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(orderData)
    });

    const msg = await res.text();

    // Clear cart
    localStorage.removeItem("cart");

    alert("Order placed successfully 🎉");
    window.location.href = "orders.html";

  } catch (err) {
    alert("Failed to place order. Is backend running? ❌");
    console.error(err);
  }
}

// ➡️ Go to checkout page
function goCheckout() {
  window.location.href = "checkout.html";
}