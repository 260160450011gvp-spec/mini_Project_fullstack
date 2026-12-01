const mongoose = require("mongoose");

const contactSchema = new mongoose.Schema({
  name: { type: String, required: [true, "Name is required"], trim: true, minlength: 2, maxlength: 60 },
  email: { type: String, required: [true, "Email is required"], lowercase: true, trim: true, match: [/^\S+@\S+\.\S+$/, "Invalid email address"] },
  message: { type: String, required: [true, "Message is required"], trim: true, minlength: [10, "Message must be at least 10 characters"], maxlength: 1000 },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Contact", contactSchema);
