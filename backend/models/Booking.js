const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema({
  bookingId: { type: String, unique: true }, // e.g. BTB-20261201-482139 (auto-generated)
  passengerName: { type: String, required: [true, "Passenger name is required"], trim: true, minlength: 2, maxlength: 60 },
  age: { type: Number, required: [true, "Age is required"], min: [1, "Age must be at least 1"], max: [120, "Age must be 120 or less"] },
  gender: { type: String, required: [true, "Gender is required"], enum: ["Male", "Female", "Other"] },
  email: { type: String, required: [true, "Email is required"], lowercase: true, trim: true, match: [/^\S+@\S+\.\S+$/, "Invalid email address"] },
  mobile: { type: String, required: [true, "Mobile number is required"], match: [/^[6-9]\d{9}$/, "Mobile must be a valid 10-digit number"] },
  busId: { type: mongoose.Schema.Types.ObjectId, ref: "Bus", required: true },
  // Bus details are copied so the ticket stays correct even if the bus is edited/deleted later
  busName: { type: String, required: true },
  operatorName: { type: String },
  busType: { type: String },
  source: { type: String, required: true },
  destination: { type: String, required: true },
  journeyDate: { type: Date, required: true },
  departureTime: { type: String },
  arrivalTime: { type: String },
  selectedSeats: {
    type: [Number],
    validate: { validator: (a) => a.length > 0, message: "Select at least one seat" },
  },
  totalAmount: { type: Number, required: true, min: 0 },
  bookingStatus: { type: String, enum: ["Confirmed", "Cancelled", "Completed"], default: "Confirmed" },
  paymentStatus: { type: String, default: "Demo payment (no real money charged)" },
  createdAt: { type: Date, default: Date.now },
});

// Generate a readable unique booking ID before validation
bookingSchema.pre("validate", function () {
  if (!this.bookingId) {
    const date = new Date().toISOString().slice(0, 10).replace(/-/g, "");
    const rand = Math.floor(100000 + Math.random() * 900000); // 6 random digits
    this.bookingId = `BTB-${date}-${rand}`;
  }
});

module.exports = mongoose.model("Booking", bookingSchema);
