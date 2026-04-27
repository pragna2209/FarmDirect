let user = JSON.parse(localStorage.getItem("currentUser"));

if (!user || user.role !== "customer") {
  alert("Access denied ❌");
  window.location.href = "login.html";
}

// show name
document.getElementById("userName").innerText = user.name;

// orders count
let orders = JSON.parse(localStorage.getItem("orders")) || [];

let myOrders = orders.filter(o => o.user === user.email);

document.getElementById("orderCount").innerText = myOrders.length;

function goOrders(){
  window.location.href = "orders.html";
}

function logout(){
  localStorage.removeItem("currentUser");
  window.location.href = "login.html";
}