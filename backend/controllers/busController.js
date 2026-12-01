const Bus = require("../models/Bus");
const Booking = require("../models/Booking");
const asyncHandler = require("../utils/asyncHandler");

// Only these fields may be set from the request body (blocks mass-assignment of bookedSeats etc.)
const EDITABLE = [
  "busName", "operatorName", "busNumber", "busType", "source", "destination",
  "departureTime", "arrivalTime", "journeyDate", "price", "totalSeats", "amenities",
];

const pick = (body) => {
  const data = {};
  EDITABLE.forEach((key) => body[key] !== undefined && (data[key] = body[key]));
  if (typeof data.amenities === "string") {
    data.amenities = data.amenities.split(",").map((a) => a.trim()).filter(Boolean);
  }
  return data;
};

// Case-insensitive exact match helper for city names
const cityRegex = (city) => new RegExp(`^${String(city).trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i");

// GET /api/buses?source=&destination=&date=YYYY-MM-DD&busType=&minPrice=&maxPrice=&limit=
const getBuses = asyncHandler(async (req, res) => {
  const { source, destination, date, busType, minPrice, maxPrice, limit } = req.query;
  const filter = {};

  if (source) filter.source = cityRegex(source);
  if (destination) filter.destination = cityRegex(destination);
  if (busType) filter.busType = busType;
  if (date) {
    const start = new Date(date);
    if (isNaN(start.getTime())) {
      res.status(400);
      throw new Error("Invalid date. Use YYYY-MM-DD");
    }
    start.setUTCHours(0, 0, 0, 0);
    filter.journeyDate = { $gte: start, $lt: new Date(start.getTime() + 24 * 60 * 60 * 1000) };
  }
  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }

  let query = Bus.find(filter).sort({ journeyDate: 1, departureTime: 1 });
  if (limit) query = query.limit(Number(limit));
  const buses = await query;

  res.status(200).json({ success: true, count: buses.length, data: buses });
});

// GET /api/buses/:id
const getBusById = asyncHandler(async (req, res) => {
  const bus = await Bus.findById(req.params.id);
  if (!bus) {
    res.status(404);
    throw new Error("Bus not found");
  }
  res.status(200).json({ success: true, data: bus });
});

// POST /api/buses  (admin)
const createBus = asyncHandler(async (req, res) => {
  const bus = await Bus.create(pick(req.body)); // schema validation runs here
  res.status(201).json({ success: true, message: "Bus added successfully", data: bus });
});

// PUT /api/buses/:id  (admin)
const updateBus = asyncHandler(async (req, res) => {
  const bus = await Bus.findById(req.params.id);
  if (!bus) {
    res.status(404);
    throw new Error("Bus not found");
  }

  Object.assign(bus, pick(req.body));

  // Keep availableSeats in sync if totalSeats changed
  const highestBooked = bus.bookedSeats.length ? Math.max(...bus.bookedSeats) : 0;
  if (bus.totalSeats < highestBooked) {
    res.status(400);
    throw new Error(`Cannot reduce seats below ${highestBooked}: seat ${highestBooked} is already booked`);
  }
  bus.availableSeats = bus.totalSeats - bus.bookedSeats.length;

  const updated = await bus.save();
  res.status(200).json({ success: true, message: "Bus updated successfully", data: updated });
});

// DELETE /api/buses/:id  (admin)
const deleteBus = asyncHandler(async (req, res) => {
  const bus = await Bus.findById(req.params.id);
  if (!bus) {
    res.status(404);
    throw new Error("Bus not found");
  }

  // Do not delete a bus that still has confirmed bookings
  const active = await Booking.countDocuments({ busId: bus._id, bookingStatus: "Confirmed" });
  if (active > 0) {
    res.status(400);
    throw new Error(`Cannot delete: this bus has ${active} confirmed booking(s). Cancel them first.`);
  }

  await bus.deleteOne();
  res.status(200).json({ success: true, message: "Bus deleted successfully" });
});

module.exports = { getBuses, getBusById, createBus, updateBus, deleteBus };
