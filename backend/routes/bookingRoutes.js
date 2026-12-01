const router = require("express").Router();
const { createBooking, getBookings, getBookingById, updateBooking, deleteBooking } = require("../controllers/bookingController");
const { adminOnly } = require("../middleware/authMiddleware");

// "My Bookings" sends ?ids=... (public). Listing everything requires the admin token.
const listGuard = (req, res, next) => (req.query.ids ? next() : adminOnly(req, res, next));

router.post("/", createBooking);
router.get("/", listGuard, getBookings);
router.get("/:id", getBookingById);
router.put("/:id", adminOnly, updateBooking);
router.delete("/:id", deleteBooking);

module.exports = router;
