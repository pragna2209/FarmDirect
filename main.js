const API = "http://localhost:3000";

// 🚀 SAFE INIT
window.onload = function () {

  let path = window.location.pathname;

  // ❗ Skip auth check for login/signup pages
  if (path.includes("login.html") || path.includes("signup.html")) {
    return;
  }

  let currentUser = null;
  try {
    currentUser = JSON.parse(localStorage.getItem("currentUser"));
  } catch {}

  // 🔐 Protect pages
  if (!currentUser) {
    window.location.href = "login.html";
    return;
  }

  updateCartCount();
  handleRoleUI();

  let btn = document.getElementById("logoutBtn");
  if (btn) {
    btn.addEventListener("click", logout);
  }

  loadNotifications();
};

// 🔢 Cart count
function updateCartCount() {
  let cart = JSON.parse(localStorage.getItem("cart")) || [];
  let countEl = document.getElementById("cart-count");
  if (countEl) {
    countEl.innerText = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);
  }
}

// 🚪 Logout
function logout() {
  localStorage.removeItem("currentUser");
  window.location.href = "login.html";
}

// 🎭 Role-based UI
function handleRoleUI() {
  let user = JSON.parse(localStorage.getItem("currentUser"));
  if (!user) return;

  let ordersLink = document.getElementById("orders-link");
  let farmerLink = document.getElementById("farmer-link");

  if (user.role === "farmer") {
    if (ordersLink) ordersLink.style.display = "none";
  } else {
    if (farmerLink) farmerLink.style.display = "none";
  }
}

// 🔔 Load notifications FROM BACKEND
async function loadNotifications() {
  let currentUser = JSON.parse(localStorage.getItem("currentUser"));
  if (!currentUser) return;

  let box = document.getElementById("notif-box");
  let count = document.getElementById("notif-count");
  if (!box || !count) return;

  try {
    const res = await fetch(`${API}/notifications/${currentUser.email}`);
    const notifications = await res.json();

    // Count unread
    let unread = notifications.filter(n => !n.seen).length;
    count.innerText = unread;

    box.innerHTML = "";

    if (notifications.length === 0) {
      box.innerHTML = "<p class='p-3'>No notifications</p>";
      return;
    }

    notifications.reverse().forEach(n => {
      let div = document.createElement("div");
      div.style.padding = "10px";
      div.style.borderBottom = "1px solid #eee";
      div.style.background = n.seen ? "white" : "#e8f5e9";
      div.innerHTML = `<small>${n.message}</small>`;

      // ✅ Mark as read via backend
      div.onclick = async function () {
        await fetch(`${API}/notification/${n._id}`, { method: "PUT" });
        loadNotifications();
      };

      box.appendChild(div);
    });

  } catch (err) {
    console.error("Notification error:", err);
  }
}

// 🔄 Toggle dropdown
function toggleNotifications() {
  let box = document.getElementById("notif-box");
  if (!box) return;

  if (box.style.display === "none") {
    box.style.display = "block";
    loadNotifications();
  } else {
    box.style.display = "none";
  }
}
// 🚪 Global logout - works on all pages
window.logout = function() {
  localStorage.removeItem("currentUser");
  localStorage.removeItem("cart");
  window.location.href = "login.html";
}