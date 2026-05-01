const API3 = "http://localhost:3000";

// 🔐 Protect page
let currentUser = JSON.parse(localStorage.getItem("currentUser"));
if (!currentUser || currentUser.role !== "farmer") {
  window.location.href = "login.html";
}

// ================= ADD PRODUCT → BACKEND =================
async function addProduct() {
  let name = document.getElementById("pname").value;
  let price = document.getElementById("pprice").value;
  let image = document.getElementById("pimage").value;

  if (!name || !price) {
    alert("Please enter product name and price ❌");
    return;
  }

  try {
    const res = await fetch(`${API3}/add-product`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        price: Number(price),
        image: image || "https://via.placeholder.com/200",
        farmer: currentUser.email
      })
    });

    const msg = await res.text();
    alert("Product added successfully ✅");

    // Clear inputs
    document.getElementById("pname").value = "";
    document.getElementById("pprice").value = "";
    document.getElementById("pimage").value = "";

    // Reload products list
    displayProducts();

  } catch (err) {
    alert("Failed to add product. Is backend running? ❌");
    console.error(err);
  }
}

// ================= DISPLAY MY PRODUCTS → BACKEND =================
async function displayProducts() {
  let container = document.getElementById("farmer-products");
  if (!container) return;

  container.innerHTML = "<p>Loading...</p>";

  try {
    const res = await fetch(`${API3}/my-products/${currentUser.email}`);
    const products = await res.json();

    container.innerHTML = "";

    let emptyMsg = document.getElementById("empty-msg");

    if (products.length === 0) {
      if (emptyMsg) emptyMsg.style.display = "block";
      return;
    } else {
      if (emptyMsg) emptyMsg.style.display = "none";
    }

    products.forEach(p => {
      container.innerHTML += `
        <div class="product-card d-flex justify-content-between align-items-center p-3 mb-2 bg-white rounded shadow-sm">
          <div>
            <h6>${p.name}</h6>
            <p class="text-success mb-0">₹${p.price}</p>
          </div>
          <div>
            <button onclick="editProduct('${p._id}')" class="btn btn-warning btn-sm me-1">Edit</button>
            <button onclick="deleteProduct('${p._id}')" class="btn btn-danger btn-sm">Delete</button>
          </div>
        </div>
      `;
    });

  } catch (err) {
    container.innerHTML = "<p class='text-danger'>Failed to load products ❌</p>";
    console.error(err);
  }
}

// ================= DELETE PRODUCT → BACKEND =================
async function deleteProduct(id) {
  if (!confirm("Are you sure you want to delete this product?")) return;

  try {
    await fetch(`${API3}/product/${id}`, { method: "DELETE" });
    alert("Product deleted ❌");
    displayProducts();
  } catch (err) {
    alert("Failed to delete. Is backend running? ❌");
    console.error(err);
  }
}

// ================= EDIT PRODUCT → BACKEND =================
let editId = null;

async function editProduct(id) {
  editId = id;

  // Get current product details
  try {
    const res = await fetch(`${API3}/my-products/${currentUser.email}`);
    const products = await res.json();
    const product = products.find(p => p._id === id);

    if (!product) return;

    document.getElementById("editName").value = product.name;
    document.getElementById("editPrice").value = product.price;
    document.getElementById("editImage").value = product.image || "";

    let modal = new bootstrap.Modal(document.getElementById("editModal"));
    modal.show();

  } catch (err) {
    console.error(err);
  }
}

async function saveEdit() {
  let name = document.getElementById("editName").value;
  let price = document.getElementById("editPrice").value;
  let image = document.getElementById("editImage").value;

  try {
    await fetch(`${API3}/product/${editId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, price: Number(price),image })
    });

    alert("Product updated ✏️");
    displayProducts();

    let modal = bootstrap.Modal.getInstance(document.getElementById("editModal"));
    modal.hide();

  } catch (err) {
    alert("Failed to update. Is backend running? ❌");
    console.error(err);
  }
}

// ================= LOAD STATS → BACKEND =================
async function loadStats() {
  try {
    const res = await fetch(`${API3}/farmer-stats/${currentUser.email}`);
    const stats = await res.json();

    let earningsEl = document.getElementById("earnings");
    let totalOrdersEl = document.getElementById("totalOrders");
    let acceptedEl = document.getElementById("accepted");
    let rejectedEl = document.getElementById("rejected");

    if (earningsEl) earningsEl.innerText = stats.earnings;
    if (totalOrdersEl) totalOrdersEl.innerText = stats.totalOrders;
    if (acceptedEl) acceptedEl.innerText = stats.accepted;
    if (rejectedEl) rejectedEl.innerText = stats.rejected;

  } catch (err) {
    console.error("Stats error:", err);
  }
}

// ================= INIT =================
displayProducts();
loadStats();