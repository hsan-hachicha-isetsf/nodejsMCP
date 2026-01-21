// backend/src/models/Order.js
const mongoose = require('mongoose');
const OrderSchema = new mongoose.Schema({
product: String,
quantity: Number,
userEmail: String, // on stocke l'email utilisateur pour simplifier
createdAt: { type: Date, default: Date.now }
});
module.exports = mongoose.model('Order', OrderSchema);