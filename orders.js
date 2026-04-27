const API = "http://localhost:3000";

// 🔐 SAFETY
let currentUser = JSON.parse(localStorage.getItem("currentUser"));
if (!currentUser) {
  window.location.replace("login.html");
}

let container = document.getElementById("orders-container");
let emptyEl = document.getElementById("empty");

// 🎨 STATUS BADGE
function getStatusUI(status) {
  let color = "secondary";
  if (status === "Pending") color = "warning";
  if (status === "Accepted") color = "success";
  if (status === "Shipped") color = "primary";
  if (status === "Delivered") color = "dark";
  if (status === "Rejected") color = "danger";
  return `<span class="badge bg-${color}">${status}</span>`;
}

// 📊 PROGRESS BAR
function getProgress(status) {
  let steps = ["Pending", "Accepted", "Shipped", "Delivered"];
  let current = steps.indexOf(status);

  let html = "<div class='d-flex justify-content-between mt-3'>";
  steps.forEach((step, i) => {
    html += `
      <div style="text-align:center;">
        <div style="
          width:18px; height:18px; border-radius:50%;
          background:${i <= current ? '#2e7d32' : '#ccc'};
          margin:auto;">
        </div>
        <small>${step}</small>
      </div>
    `;
  });
  html += "</div>";
  return html;
}

// 📦 LOAD ORDERS FROM BACKEND
async function loadOrders() {
  try {
    const res = await fetch(`${API}/orders`);
    const allOrders = await res.json();

    // Filter only this customer's orders
    let userOrders = allOrders.filter(o => o.user === currentUser.email);

    container.innerHTML = "";

    if (userOrders.length === 0) {
      if (emptyEl) emptyEl.style.display = "block";
      return;
    }

    userOrders.reverse().forEach(order => {
      let div = document.createElement("div");
      div.className = "order-card p-3 mb-3";

      let itemsHTML = "";
      order.items.forEach(item => {
        itemsHTML += `
          <div class="d-flex justify-content-between">
            <span>${item.name} (x${item.quantity || 1})</span>
            <span>₹${item.price * (item.quantity || 1)}</span>
          </div>
        `;
      });

      div.innerHTML = `
        <h5>Order ID: ${order._id}</h5>
        <p>Date: ${order.date}</p>
        ${itemsHTML}
        <p class="mt-2"><b>Total:</b> ₹${order.total}</p>
        <p><b>Status:</b> ${getStatusUI(order.status)}</p>
        ${order.status !== "Rejected" ? getProgress(order.status) : ""}
      `;

      container.appendChild(div);
    });

  } catch (err) {
    container.innerHTML = "<p class='text-danger'>Failed to load orders. Is backend running? ❌</p>";
    console.error(err);
  }
}

// 🚀 Init
loadOrders();