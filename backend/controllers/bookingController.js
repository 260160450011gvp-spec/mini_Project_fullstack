const mongoose = require("mongoose");
const Bus = require("../models/Bus");
const Booking = require("../models/Booking");
const asyncHandler = require("../utils/asyncHandler");

// Find a booking by Mongo _id OR by the readable bookingId (e.g. BTB-20261201-482139)
const findBooking = (idOrCode) =>
  mongoose.isValidObjectId(idOrCode)
    ? Booking.findById(idOrCode)
    : Booking.findOne({ bookingId: String(idOrCode).toUpperCase() });

// Cancel a booking safely.
// Step 1: flip Confirmed -> Cancelled ONLY if it is still Confirmed (atomic).
// Step 2: only if step 1 succeeded, give the seats back to the bus.
// This guarantees seats are never released twice.
const cancelAndReleaseSeats = async (booking) => {
  const cancelled = await Booking.findOneAndUpdate(
    { _id: booking._id, bookingStatus: "Confirmed" },
    { bookingStatus: "Cancelled" },
    { new: true }
  );
  if (!cancelled) return null;

  await Bus.updateOne(
    { _id: cancelled.busId },
    { $pull: { bookedSeats: { $in: cancelled.selectedSeats } }, $inc: { availableSeats: cancelled.selectedSeats.length } }
  );
  return cancelled;
};

// POST /api/bookings  (public: passengers do not need accounts)
const createBooking = asyncHandler(async (req, res) => {
  const { busId, selectedSeats, passengerName, age, gender, email, mobile } = req.body;

  // ---- 1. Validate seats ----
  if (!mongoose.isValidObjectId(busId)) {
    res.status(400);
    throw new Error("A valid busId is required");
  }
  if (!Array.isArray(selectedSeats) || selectedSeats.length === 0) {
    res.status(400);
    throw new Error("Select at least one seat");
  }
  const seats = [...new Set(selectedSeats.map(Number))];
  if (seats.length > 6) {
    res.status(400);
    throw new Error("You can book a maximum of 6 seats at a time");
  }

  const bus = await Bus.findById(busId);
  if (!bus) {
    res.status(404);
    throw new Error("Bus not found");
  }
  if (seats.some((s) => !Number.isInteger(s) || s < 1 || s > bus.totalSeats)) {
    res.status(400);
    throw new Error(`Seat numbers must be between 1 and ${bus.totalSeats}`);
  }

  // Validate passenger data BEFORE touching the seats, so a bad form never blocks seats
  const booking = new Booking({
    passengerName, age, gender, email, mobile,
    busId: bus._id, busName: bus.busName, operatorName: bus.operatorName, busType: bus.busType,
    source: bus.source, destination: bus.destination, journeyDate: bus.journeyDate,
    departureTime: bus.departureTime, arrivalTime: bus.arrivalTime,
    selectedSeats: seats,
    totalAmount: bus.price * seats.length, // calculated on the server, never trusted from the client
  });
  await booking.validate();

  // ---- 2. ATOMIC seat reservation (prevents double booking) ----
  // The filter AND the update happen in one database operation.
  // If any requested seat is already booked, the filter fails and null is returned.
  const reserved = await Bus.findOneAndUpdate(
    { _id: bus._id, bookedSeats: { $nin: seats }, availableSeats: { $gte: seats.length } },
    { $push: { bookedSeats: { $each: seats } }, $inc: { availableSeats: -seats.length } },
    { new: true }
  );
  if (!reserved) {
    res.status(409);
    throw new Error("One or more selected seats were just booked by someone else. Please choose different seats.");
  }

  // ---- 3. Save booking; if saving fails, give the seats back ----
  try {
    await booking.save();
  } catch (err) {
    await Bus.updateOne({ _id: bus._id }, { $pull: { bookedSeats: { $in: seats } }, $inc: { availableSeats: seats.length } });
    throw err;
  }

  res.status(201).json({ success: true, message: "Booking confirmed (demo payment)", data: booking });
});

// GET /api/bookings
//   - with ?ids=BTB-1,BTB-2  -> public: returns only those bookings (used by "My Bookings")
//   - without ids            -> admin only: returns ALL bookings (route applies adminOnly)
const getBookings = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.ids) {
    const ids = String(req.query.ids).split(",").map((i) => i.trim().toUpperCase()).filter(Boolean).slice(0, 50);
    filter.bookingId = { $in: ids };
  }
  const bookings = await Booking.find(filter).sort({ createdAt: -1 });
  res.status(200).json({ success: true, count: bookings.length, data: bookings });
});

// GET /api/bookings/:id
const getBookingById = asyncHandler(async (req, res) => {
  const booking = await findBooking(req.params.id);
  if (!booking) {
    res.status(404);
    throw new Error("Booking not found");
  }
  res.status(200).json({ success: true, data: booking });
});

// PUT /api/bookings/:id  (admin) - update booking status
const updateBooking = asyncHandler(async (req, res) => {
  const { bookingStatus } = req.body;
  if (!["Confirmed", "Cancelled", "Completed"].includes(bookingStatus)) {
    res.status(400);
    throw new Error("bookingStatus must be Confirmed, Cancelled or Completed");
  }

  const booking = await findBooking(req.params.id);
  if (!booking) {
    res.status(404);
    throw new Error("Booking not found");
  }
  if (booking.bookingStatus === bookingStatus) {
    res.status(400);
    throw new Error(`Booking is already ${bookingStatus}`);
  }
  if (booking.bookingStatus === "Cancelled") {
    res.status(400);
    throw new Error("A cancelled booking cannot be reactivated. Please create a new booking.");
  }

  if (bookingStatus === "Cancelled") {
    const cancelled = await cancelAndReleaseSeats(booking);
    if (!cancelled) {
      res.status(400);
      throw new Error("Booking could not be cancelled (it was already changed)");
    }
    return res.status(200).json({ success: true, message: "Booking cancelled and seats released", data: cancelled });
  }

  booking.bookingStatus = bookingStatus; // Confirmed -> Completed
  await booking.save();
  res.status(200).json({ success: true, message: `Booking marked as ${bookingStatus}`, data: booking });
});

// DELETE /api/bookings/:id - cancels the booking and releases its seats
// (the record is kept with status "Cancelled" so history and revenue reports stay correct)
const deleteBooking = asyncHandler(async (req, res) => {
  const booking = await findBooking(req.params.id);
  if (!booking) {
    res.status(404);
    throw new Error("Booking not found");
  }
  if (booking.bookingStatus !== "Confirmed") {
    res.status(400);
    throw new Error(`Only confirmed bookings can be cancelled (this one is ${booking.bookingStatus})`);
  }

  const cancelled = await cancelAndReleaseSeats(booking);
  if (!cancelled) {
    res.status(400);
    throw new Error("Booking could not be cancelled (it was already changed)");
  }
  res.status(200).json({ success: true, message: "Booking cancelled. Seats are available again.", data: cancelled });
});

module.exports = { createBooking, getBookings, getBookingById, updateBooking, deleteBooking };
