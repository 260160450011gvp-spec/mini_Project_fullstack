const router = require("express").Router();
const { login, getMe } = require("../controllers/authController");
const { adminOnly } = require("../middleware/authMiddleware");

router.post("/login", login);
router.get("/me", adminOnly, getMe);

module.exports = router;
