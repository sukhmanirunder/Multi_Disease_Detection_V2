const express = require("express");
const router = express.Router();

// 👇 This now points to the file we just created
const { updateProfile, getProfile } = require("../controllers/userController");
const protect = require("../middleware/authMiddleware");

router.put("/profile", protect, updateProfile);
router.get("/profile", protect, getProfile);

module.exports = router;