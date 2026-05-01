const API = "http://localhost:3000";

// 🔐 SAFETY
let currentUser = JSON.parse(localStorage.getItem("currentUser"));
if (!currentUser) window.location.replace("login.html");
if (currentUser.role !== "farmer") window.location.replace("index.html");

let container = document.getElementById("orders-container");
let emptyEl = document.getElementById("empty");

// 📦 LOAD FARMER ORDERS FROM BACKEND
async function loadFarmerOrders() {
  try {
    const res = await fetch(`${API}/farmer-orders/${currentUser.email}`);
    const farmerOrders = await res.json();

    container.innerHTML = "";

    if (farmerOrders.length === 0) {
      if (emptyEl) emptyEl.style.display = "block";
      return;
    }

    farmerOrders.reverse().forEach(order => {
      let div = document.createElement("div");
      div.className = "order-card p-3 mb-3";

      let itemsHTML = "";
      let total = 0;

      order.items.forEach(item => {
        if (item.farmer === currentUser.email) {
          total += item.price * (item.quantity || 1);
          itemsHTML += `
            <div class="d-flex justify-content-between">
              <span>${item.name} (x${item.quantity || 1})</span>
              <span>₹${item.price * (item.quantity || 1)}</span>
            </div>
          `;
        }
      });

      div.innerHTML = `
        <h5>Order ID: ${order._id}</h5>
        <p>Customer: ${order.user}</p>
        ${itemsHTML}
        <p><b>Total Earned:</b> ₹${total}</p>
        <p><b>Status:</b> ${order.status}</p>

        <div class="mt-2 d-flex gap-2 flex-wrap">
          <button onclick="updateStatus('${order._id}', 'Accepted')" class="btn btn-success btn-sm">Accept</button>
          <button onclick="updateStatus('${order._id}', 'Shipped')" class="btn btn-primary btn-sm">Ship</button>
          <button onclick="updateStatus('${order._id}', 'Delivered')" class="btn btn-dark btn-sm">Deliver</button>
          <button onclick="updateStatus('${order._id}', 'Rejected')" class="btn btn-danger btn-sm">Reject</button>
        </div>
      `;

      container.appendChild(div);
    });

  } catch (err) {
    container.innerHTML = "<p class='text-danger'>Failed to load orders. Is backend running? ❌</p>";
    console.error(err);
  }
}

// 🔄 UPDATE ORDER STATUS → BACKEND
async function updateStatus(id, status) {
  try {
    await fetch(`${API}/order/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status })
    });

    alert(`Order marked as ${status} ✅`);
    loadFarmerOrders(); // Reload without page refresh
  } catch (err) {
    alert("Failed to update order. Is backend running? ❌");
    console.error(err);
  }
}

// 🚀 Init
loadFarmerOrders()