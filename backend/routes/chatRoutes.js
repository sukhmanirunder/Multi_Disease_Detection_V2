const express = require("express");
const router = express.Router();
const { handleChat, handleFormSubmit } = require("../controllers/chatController");
const protect = require("../middleware/authMiddleware");

router.post("/", protect, handleChat);
router.post("/predict", protect, handleFormSubmit); // 👈 NEW ROUTE

module.exports = router;