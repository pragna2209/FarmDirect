const API = "http://localhost:3000";

// 🔐 SAFETY
let currentUser = JSON.parse(localStorage.getItem("currentUser"));
if (!currentUser) {
  window.location.replace("login.html");
}

// 👤 Show user info
document.getElementById("name").innerText = currentUser.name;
document.getElementById("email").innerText = currentUser.email;

// 📦 LOAD CUSTOMER STATS FROM BACKEND
async function loadDashboard() {
  try {
    const res = await fetch(`${API}/orders`);
    const allOrders = await res.json();

    // Filter this customer's orders
    let userOrders = allOrders.filter(o => o.user === currentUser.email);

    // 💰 Total spent
    let totalSpent = userOrders.reduce((sum, o) => sum + o.total, 0);

    document.getElementById("orders").innerText = userOrders.length;
    document.getElementById("spent").innerText = totalSpent;

  } catch (err) {
    console.error("Dashboard error:", err);
  }
}

// 🚀 Init
loadDashboard();