// routes/checkin.routes.js
const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/auth.middleware");
const { createCheckin, getHistory, getTodayCheckin } = require("../controllers/checkin.controller");

router.post("/", protect, createCheckin);
router.get("/today", protect, getTodayCheckin);
router.get("/history", protect, getHistory);

module.exports = router;
