const jwt = require("jsonwebtoken");

// Creates a signed JWT that only contains the admin's id
module.exports = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || "7d" });
