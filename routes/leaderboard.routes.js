// routes/leaderboard.routes.js
const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/auth.middleware");
const { getLeaderboard } = require("../controllers/leaderboard.controller");

router.get("/", protect, getLeaderboard);

module.exports = router;
