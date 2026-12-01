const mongoose = require("mongoose");

const timeRegex = /^([01]\d|2[0-3]):[0-5]\d$/; // 24-hour "HH:MM"

const busSchema = new mongoose.Schema(
  {
    busName: { type: String, required: [true, "Bus name is required"], trim: true },
    operatorName: { type: String, required: [true, "Operator name is required"], trim: true },
    busNumber: { type: String, required: [true, "Bus number is required"], trim: true, uppercase: true },
    busType: {
      type: String,
      required: [true, "Bus type is required"],
      enum: {
        values: ["AC Sleeper", "Non-AC Sleeper", "AC Seater", "Non-AC Seater"],
        message: "Bus type must be AC Sleeper, Non-AC Sleeper, AC Seater or Non-AC Seater",
      },
    },
    source: { type: String, required: [true, "Source city is required"], trim: true },
    destination: {
      type: String,
      required: [true, "Destination city is required"],
      trim: true,
      validate: {
        validator: function (v) {
          return !this.source || v.toLowerCase() !== this.source.toLowerCase();
        },
        message: "Source and destination cannot be the same",
      },
    },
    departureTime: { type: String, required: [true, "Departure time is required"], match: [timeRegex, "Departure time must be HH:MM"] },
    arrivalTime: { type: String, required: [true, "Arrival time is required"], match: [timeRegex, "Arrival time must be HH:MM"] },
    journeyDate: { type: Date, required: [true, "Journey date is required"] },
    price: { type: Number, required: [true, "Price is required"], min: [1, "Price must be at least 1"] },
    totalSeats: { type: Number, required: [true, "Total seats is required"], min: [1, "Minimum 1 seat"], max: [60, "Maximum 60 seats"] },
    bookedSeats: { type: [Number], default: [] },
    availableSeats: { type: Number, min: 0 },
    amenities: { type: [String], default: [] },
  },
  { timestamps: true }
);

// The same bus number cannot run twice on the same date
busSchema.index({ busNumber: 1, journeyDate: 1 }, { unique: true });

// For a new bus, availableSeats starts as totalSeats - bookedSeats
busSchema.pre("validate", function () {
  if (this.isNew && this.availableSeats === undefined) {
    this.availableSeats = this.totalSeats - this.bookedSeats.length;
  }
});

module.exports = mongoose.model("Bus", busSchema);
