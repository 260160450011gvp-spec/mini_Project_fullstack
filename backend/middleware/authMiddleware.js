const jwt = require("jsonwebtoken");
const Admin = require("../models/Admin");
const asyncHandler = require("../utils/asyncHandler");

// adminOnly: allows the request only if it carries a valid ADMIN token.
// Header format:  Authorization: Bearer <token>
const adminOnly = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    res.status(401);
    throw new Error("Not authorized: admin login required");
  }

  let decoded;
  try {
    decoded = jwt.verify(header.split(" ")[1], process.env.JWT_SECRET);
  } catch (err) {
    res.status(401);
    throw new Error("Not authorized: token invalid or expired");
  }

  const admin = await Admin.findById(decoded.id);
  if (!admin) {
    res.status(403);
    throw new Error("Forbidden: admin access only");
  }

  req.admin = admin;
  next();
});

module.exports = { adminOnly };
