const router = require("express").Router();
const { getBuses, getBusById, createBus, updateBus, deleteBus } = require("../controllers/busController");
const { adminOnly } = require("../middleware/authMiddleware");

router.get("/", getBuses);          // public
router.get("/:id", getBusById);     // public
router.post("/", adminOnly, createBus);
router.put("/:id", adminOnly, updateBus);
router.delete("/:id", adminOnly, deleteBus);

module.exports = router;
