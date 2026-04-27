const mongoose = require("mongoose");

// 🧑 User
const userSchema = new mongoose.Schema({
  name: String,
  email: String,
  password: String,
  role: String // "farmer" or "customer"
});

// 🥦 Product
const productSchema = new mongoose.Schema({
  name: String,
  price: Number,
  image: String,
  farmer: String // email
});

// 🧾 Order
const orderSchema = new mongoose.Schema({
  user: String,
  items: Array,
  total: Number,
  status: { type: String, default: "Pending" },
  date: String
});

// 🔔 Notification
const notificationSchema = new mongoose.Schema({
  user: String,
  message: String,
  seen: { type: Boolean, default: false }
});

module.exports = {
  User: mongoose.model("User", userSchema),
  Product: mongoose.model("Product", productSchema),
  Order: mongoose.model("Order", orderSchema),
  Notification: mongoose.model("Notification", notificationSchema)
};