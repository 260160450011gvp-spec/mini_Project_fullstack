const Admin = require("../models/Admin");
const asyncHandler = require("../utils/asyncHandler");
const generateToken = require("../utils/generateToken");

// POST /api/auth/login  (admin login)
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    res.status(400);
    throw new Error("Email and password are required");
  }

  const admin = await Admin.findOne({ email: String(email).toLowerCase() }).select("+password");
  if (!admin || !(await admin.matchPassword(password))) {
    res.status(401);
    throw new Error("Invalid email or password");
  }

  res.status(200).json({
    success: true,
    message: "Login successful",
    data: { _id: admin._id, name: admin.name, email: admin.email, token: generateToken(admin._id) },
  });
});

// GET /api/auth/me  (verify token, return admin profile)
const getMe = asyncHandler(async (req, res) => {
  const { _id, name, email } = req.admin;
  res.status(200).json({ success: true, data: { _id, name, email } });
});

module.exports = { login, getMe };
