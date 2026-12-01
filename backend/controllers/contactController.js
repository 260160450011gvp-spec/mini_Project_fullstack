const Contact = require("../models/Contact");
const asyncHandler = require("../utils/asyncHandler");

// POST /api/contact
const submitContact = asyncHandler(async (req, res) => {
  const { name, email, message } = req.body;
  const saved = await Contact.create({ name, email, message }); // schema validation runs here
  res.status(201).json({ success: true, message: "Thank you! Your message has been received.", data: saved });
});

module.exports = { submitContact };
