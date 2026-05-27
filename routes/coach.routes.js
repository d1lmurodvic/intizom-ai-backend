// routes/coach.routes.js
const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/auth.middleware");
const { chat } = require("../controllers/coach.controller");

router.post("/chat", protect, chat);

module.exports = router;
