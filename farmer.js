let products = JSON.parse(localStorage.getItem("products")) || [];


function updateOrdersCount(){
  let orders = JSON.parse(localStorage.getItem("orders")) || [];
  let user = JSON.parse(localStorage.getItem("currentUser"));

  let count = orders.filter(o =>
    o.items.some(i => i.farmer === user.email)
  ).length;

  document.getElementById("totalOrders").innerText = count;
}

setTimeout(updateOrdersCount,200);
products.forEach((p, index) => {
  container.innerHTML += `
    <div class="col-md-3">
      <div class="card p-3 text-center">

        <img src="${p.image}" 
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
          Add to Cart
        </button>

      </div>
    </div>
  `;
});

function displayProducts() {
  let currentUser = JSON.parse(localStorage.getItem("currentUser"));
  let products = JSON.parse(localStorage.getItem("products")) || [];

  let myProducts = products.filter(p => p.farmer === currentUser.email);

  let container = document.getElementById("farmer-products");
  container.innerHTML = "";

  if (myProducts.length === 0) {
    document.getElementById("empty-msg").style.display = "block";
    return;
  } else {
    document.getElementById("empty-msg").style.display = "none";
  }

  myProducts.forEach(p => {
    container.innerHTML += `
      <div class="product-card">
        <div>
          <h6>${p.name}</h6>
          <p>₹${p.price}</p>
        </div>
        <div>
          <button onclick="editProduct(${p.id})" class="btn btn-warning btn-sm">Edit</button>
          <button onclick="deleteProduct(${p.id})" class="delete-btn">Delete</button>
        </div>
      </div>
    `;
  });
}

function deleteProduct(id) {
  let products = JSON.parse(localStorage.getItem("products")) || [];

  products = products.filter(p => p.id !== id);

  localStorage.setItem("products", JSON.stringify(products));

  displayProducts();
  showToast("Product deleted ❌");
}

let editId = null;

function editProduct(id) {
  let products = JSON.parse(localStorage.getItem("products")) || [];
  let product = products.find(p => p.id === id);

  document.getElementById("editName").value = product.name;
  document.getElementById("editPrice").value = product.price;

  editId = id;

  let modal = new bootstrap.Modal(document.getElementById("editModal"));
  modal.show();
}

function saveEdit() {
  let products = JSON.parse(localStorage.getItem("products")) || [];

  products = products.map(p => {
    if (p.id === editId) {
      p.name = document.getElementById("editName").value;
      p.price = document.getElementById("editPrice").value;
    }
    return p;
  });

  localStorage.setItem("products", JSON.stringify(products));

  displayProducts();
  showToast("Product updated ✏️");

  let modal = bootstrap.Modal.getInstance(document.getElementById("editModal"));
  modal.hide();
}

// protect page
let user = JSON.parse(localStorage.getItem("currentUser"));
if (!user || user.role !== "farmer") {
  window.location.href = "login.html";
}

displayProducts();