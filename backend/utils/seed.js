// Seed script: node utils/seed.js   (or: npm run seed)
// WARNING: deletes ALL buses and bookings, then inserts fresh sample buses
// for the next 7 days, and creates the admin account from .env if missing.
require("dotenv").config({ path: require("path").join(__dirname, "../.env") });
const mongoose = require("mongoose");
const Bus = require("../models/Bus");
const Booking = require("../models/Booking");
const Admin = require("../models/Admin");

// One template = one bus running one route every day (14 templates, all Indian routes)
const templates = [
  { busName: "Neeta Express", operatorName: "Neeta Travels", busNumber: "GJ01AB1001", busType: "AC Sleeper", source: "Ahmedabad", destination: "Mumbai", departureTime: "21:00", arrivalTime: "05:30", price: 1250, totalSeats: 36, amenities: ["WiFi", "Charging Point", "Blanket", "Water Bottle"] },
  { busName: "Royal Cruiser", operatorName: "Patel Tours", busNumber: "GJ01CD2002", busType: "AC Seater", source: "Ahmedabad", destination: "Mumbai", departureTime: "07:30", arrivalTime: "15:00", price: 850, totalSeats: 40, amenities: ["Charging Point", "Water Bottle", "Reading Light"] },
  { busName: "Gujarat Star", operatorName: "GSRTC", busNumber: "GJ18Z3003", busType: "Non-AC Seater", source: "Ahmedabad", destination: "Surat", departureTime: "06:00", arrivalTime: "10:30", price: 280, totalSeats: 44, amenities: ["Pushback Seats"] },
  { busName: "Sun Shuttle", operatorName: "Shree Travels", busNumber: "GJ05EF4004", busType: "AC Seater", source: "Ahmedabad", destination: "Surat", departureTime: "16:30", arrivalTime: "21:00", price: 450, totalSeats: 40, amenities: ["Charging Point", "WiFi"] },
  { busName: "Vadodara Link", operatorName: "Kesar Travels", busNumber: "GJ06GH5005", busType: "AC Seater", source: "Ahmedabad", destination: "Vadodara", departureTime: "09:00", arrivalTime: "11:30", price: 320, totalSeats: 40, amenities: ["Charging Point", "Water Bottle"] },
  { busName: "Heritage Rider", operatorName: "Mewar Travels", busNumber: "RJ27JK6006", busType: "AC Sleeper", source: "Ahmedabad", destination: "Udaipur", departureTime: "22:30", arrivalTime: "05:00", price: 780, totalSeats: 30, amenities: ["Blanket", "Charging Point", "Reading Light"] },
  { busName: "Pink City Express", operatorName: "Rajdhani Travels", busNumber: "RJ14LM7007", busType: "Non-AC Sleeper", source: "Ahmedabad", destination: "Jaipur", departureTime: "19:00", arrivalTime: "05:30", price: 900, totalSeats: 32, amenities: ["Blanket", "Charging Point"] },
  { busName: "Konkan Queen", operatorName: "Orange Travels", busNumber: "MH12NP8008", busType: "AC Sleeper", source: "Surat", destination: "Pune", departureTime: "20:00", arrivalTime: "04:00", price: 1100, totalSeats: 36, amenities: ["WiFi", "Blanket", "Charging Point", "Water Bottle"] },
  { busName: "Saurashtra Mail", operatorName: "Jay Somnath Travels", busNumber: "GJ03QR9009", busType: "Non-AC Seater", source: "Rajkot", destination: "Ahmedabad", departureTime: "07:00", arrivalTime: "11:00", price: 260, totalSeats: 44, amenities: ["Pushback Seats"] },
  { busName: "Rajkot Rapid", operatorName: "Hans Travels", busNumber: "GJ03ST1010", busType: "AC Seater", source: "Rajkot", destination: "Ahmedabad", departureTime: "17:30", arrivalTime: "21:30", price: 420, totalSeats: 40, amenities: ["Charging Point", "WiFi", "Water Bottle"] },
  { busName: "Capital Connect", operatorName: "Raj National Express", busNumber: "RJ14UV1111", busType: "AC Sleeper", source: "Jaipur", destination: "Delhi", departureTime: "23:00", arrivalTime: "05:00", price: 700, totalSeats: 30, amenities: ["Blanket", "Charging Point", "WiFi"] },
  { busName: "Marathon Express", operatorName: "VRL Travels", busNumber: "MH12WX1212", busType: "AC Seater", source: "Mumbai", destination: "Pune", departureTime: "08:00", arrivalTime: "11:30", price: 380, totalSeats: 40, amenities: ["Charging Point", "Water Bottle"] },
  { busName: "Silk Route", operatorName: "SRS Travels", busNumber: "KA01YZ1313", busType: "AC Sleeper", source: "Pune", destination: "Ahmedabad", departureTime: "18:30", arrivalTime: "05:30", price: 1350, totalSeats: 36, amenities: ["WiFi", "Blanket", "Charging Point", "Snacks"] },
  { busName: "Desert Dart", operatorName: "Mewar Travels", busNumber: "RJ27AA1414", busType: "Non-AC Seater", source: "Udaipur", destination: "Ahmedabad", departureTime: "05:30", arrivalTime: "11:30", price: 340, totalSeats: 44, amenities: ["Pushback Seats", "Charging Point"] },
];

// Pick n random distinct seat numbers so each bus shows some booked seats
const randomSeats = (total, n) => {
  const set = new Set();
  while (set.size < n) set.add(1 + Math.floor(Math.random() * total));
  return [...set].sort((a, b) => a - b);
};

const run = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("Connected to MongoDB");

  await Bus.deleteMany({});
  await Booking.deleteMany({});

  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  const buses = [];
  for (let day = 0; day < 7; day++) {
    const journeyDate = new Date(today.getTime() + day * 24 * 60 * 60 * 1000);
    templates.forEach((t) => {
      const booked = randomSeats(t.totalSeats, 3 + Math.floor(Math.random() * 10));
      buses.push({ ...t, journeyDate, bookedSeats: booked, availableSeats: t.totalSeats - booked.length });
    });
  }
  await Bus.insertMany(buses);
  console.log(`Inserted ${buses.length} buses (${templates.length} routes x 7 days)`);

  const email = (process.env.ADMIN_EMAIL || "admin@busbooking.com").toLowerCase();
  const exists = await Admin.findOne({ email });
  if (!exists) {
    await Admin.create({ name: process.env.ADMIN_NAME || "Admin", email, password: process.env.ADMIN_PASSWORD || "Admin@12345" });
    console.log(`Admin created: ${email}`);
  } else {
    console.log(`Admin already exists: ${email}`);
  }

  await mongoose.disconnect();
  console.log("Seeding complete");
};

run().catch((err) => {
  console.error("Seeding failed:", err.message);
  process.exit(1);
});
