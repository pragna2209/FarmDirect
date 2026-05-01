const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const { User, Product, Order, Notification } = require("./models");

const app = express();
app.use(cors());
app.use(express.json());

// DB
mongoose.connect("mongodb://pragna:pragna000@ac-4jiowkz-shard-00-00.tg0alwe.mongodb.net:27017,ac-4jiowkz-shard-00-01.tg0alwe.mongodb.net:27017,ac-4jiowkz-shard-00-02.tg0alwe.mongodb.net:27017/farmDB?ssl=true&replicaSet=atlas-15k2re-shard-0&authSource=admin&appName=Cluster0")
.then(() => console.log("DB Connected ✅"))
.catch(err => console.log("Error:", err.message));

// ================== AUTH ==================

// Signup
app.post("/signup", async (req, res) => {
  const { name, email, password, role } = req.body;

  const exists = await User.findOne({ email });
  if (exists) return res.send("User already exists ❌");

  const user = new User({ name, email, password, role });
  await user.save();

  res.send("Signup successful ✅");
});

// Login
app.post("/login", async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email, password });

  if (!user) return res.send("Invalid credentials ❌");

  res.json(user);
});


// ================== PRODUCTS ==================

// Add product
app.post("/add-product", async (req, res) => {
  const product = new Product(req.body);
  await product.save();
  res.send("Product added");
});

// Get all products
app.get("/products", async (req, res) => {
  const data = await Product.find();
  res.json(data);
});

// Farmer products
app.get("/my-products/:email", async (req, res) => {
  const data = await Product.find({ farmer: req.params.email });
  res.json(data);
});

// Delete product
app.delete("/product/:id", async (req, res) => {
  await Product.findByIdAndDelete(req.params.id);
  res.send("Deleted");
});

// Update product
app.put("/product/:id", async (req, res) => {
  await Product.findByIdAndUpdate(req.params.id, req.body);
  res.send("Updated");
});


// ================== ORDERS ==================

// Place order
app.post("/place-order", async (req, res) => {
  const order = new Order(req.body);
  await order.save();

  // 🔔 notify farmers
  order.items.forEach(async item => {
    await new Notification({
      user: item.farmer,
      message: `New order for ${item.name}`
    }).save();
  });

  res.send("Order placed");
});

// Get all orders
app.get("/orders", async (req, res) => {
  const data = await Order.find();
  res.json(data);
});

// Farmer orders
app.get("/farmer-orders/:email", async (req, res) => {
  const orders = await Order.find();

  const filtered = orders.filter(o =>
    o.items.some(i => i.farmer === req.params.email)
  );

  res.json(filtered);
});

// Update order status
app.put("/order/:id", async (req, res) => {
  await Order.findByIdAndUpdate(req.params.id, {
    status: req.body.status
  });
  res.send("Updated");
});


// ================== STATS ==================

app.get("/farmer-stats/:email", async (req, res) => {
  const orders = await Order.find();

  let farmerOrders = orders.filter(order =>
    order.items.some(item => item.farmer === req.params.email)
  );

  let totalOrders = farmerOrders.length;
  let accepted = 0;
  let rejected = 0;
  let earnings = 0;

  farmerOrders.forEach(order => {
    if (order.status === "Accepted") accepted++;
    if (order.status === "Rejected") rejected++;

    if (order.status === "Accepted") {
      order.items.forEach(item => {
        if (item.farmer === req.params.email) {
          earnings += item.price * (item.quantity || 1);
        }
      });
    }
  });

  res.json({ totalOrders, accepted, rejected, earnings });
});


// ================== NOTIFICATIONS ==================

app.get("/notifications/:email", async (req, res) => {
  const data = await Notification.find({ user: req.params.email });
  res.json(data);
});

app.put("/notification/:id", async (req, res) => {
  await Notification.findByIdAndUpdate(req.params.id, { seen: true });
  res.send("Seen");
});


// ================== SERVER ==================

app.listen(process.env.PORT || 3000, () => {
  console.log("Server running!");
});