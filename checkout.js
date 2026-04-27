const API = "http://localhost:3000";

// 🛒 Load cart on page load
document.addEventListener("DOMContentLoaded", function () {
  console.log("Checkout loaded ✅");

  let container = document.getElementById("cart-items");
  let totalEl = document.getElementById("total");

  if (!container || !totalEl) {
    console.error("Missing cart elements ❌");
    return;
  }

  let cart = [];
  try {
    cart = JSON.parse(localStorage.getItem("cart")) || [];
  } catch (e) {
    cart = [];
  }

  container.innerHTML = "";
  let total = 0;

  if (!cart.length) {
    container.innerHTML = "<p>Your cart is empty ❌</p>";
    totalEl.innerText = 0;
    return;
  }

  cart.forEach(item => {
    let qty = item.quantity || 1;
    let price = Number(item.price) * qty;
    total += price;

    let div = document.createElement("div");
    div.className = "cart-item d-flex justify-content-between p-2 border-bottom";
    div.innerHTML = `
      <span>${item.name} x${qty}</span>
      <span>₹${price}</span>
    `;
    container.appendChild(div);
  });

  totalEl.innerText = total;
});

// 🚀 PLACE ORDER → BACKEND
async function placeOrder() {
  let cart = JSON.parse(localStorage.getItem("cart")) || [];

  if (cart.length === 0) {
    alert("Cart is empty ❌");
    return;
  }

  let name = document.getElementById("name")?.value.trim();
  let address = document.getElementById("address")?.value.trim();
  let phone = document.getElementById("phone")?.value.trim();

  if (!name || !address || !phone) {
    alert("Please fill all details ❌");
    return;
  }

  let currentUser = JSON.parse(localStorage.getItem("currentUser"));
  if (!currentUser) {
    alert("Please login first ❌");
    window.location.href = "login.html";
    return;
  }

  let total = cart.reduce((sum, item) => sum + item.price * (item.quantity || 1), 0);

  let orderData = {
    user: currentUser.email,
    items: cart,
    total: total,
    status: "Pending",
    date: new Date().toLocaleString(),
    deliveryName: name,
    deliveryAddress: address,
    deliveryPhone: phone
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